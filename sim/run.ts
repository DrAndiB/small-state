// Plays thousands of rounds without a screen and reports what happened.
//   npm run sim                      1,000 rounds per player and difficulty, 12 years
//   npm run sim -- --rounds 300 --years 8 --only normal --bots skilled,random --tricks --write
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import * as balance from '../config/balance.ts';
import { BOTS, TRICKS } from '../src/bots/bots.ts';
import { BUILDINGS, CHARTERS, enemyOf, newRound, RULERS, step } from '../src/engine/index.ts';
import type { CharterId, Difficulty as AnyDifficulty, Lamps, Outcome, RulerId } from '../src/engine/index.ts';
type Difficulty = Exclude<AnyDifficulty, 'custom'>;

const { DIFFICULTY } = balance;
/** Try other balance values without touching the file: --set "ACTION.gift.cost=18,DRIFT.escalation=0.08" */
function override(list: string): void {
  for (const item of list.split(',').filter(Boolean)) {
    const [path, value] = item.split('=') as [string, string];
    const keys = path.split('.');
    const last = keys.pop()!;
    const home = keys.reduce((o, k) => o[k] as Record<string, unknown>, balance as unknown as Record<string, unknown>);
    if (!(last in home)) throw new Error(`unknown balance value ${path}`);
    home[last] = Number(value);
  }
}

interface Job { bot: string; difficulty: Difficulty; years: number; from: number; to: number }
export interface Result {
  bot: string; difficulty: Difficulty; outcome: Outcome; year: number; cast: RulerId[];
  by: RulerId | null; lastLamp: string | null; actions: Record<string, number>; buildings: string[];
  sieges: number; wars: number; answers: Record<string, number>; sameAsLastYear: number; moves: number; unused: number; savedLoser: boolean; charters: CharterId[]; endGold: number;
}

const ALL = [...BOTS, ...TRICKS];

export function playRound(botName: string, difficulty: Difficulty, years: number, seed: number): Result {
  const bot = ALL.find((b) => b.name === botName)!;
  const s = newRound(seed, { ...DIFFICULTY[difficulty], years });
  const own = { rng: (seed * 7919 + 13) >>> 0 };
  const buildings = new Set<string>();
  const cast = s.empires.map((e) => e.ruler);
  let wars = 0, savedLoser = false;
  for (let guard = 0; s.phase !== 'over'; guard++) {
    if (guard > 2000) throw new Error('round does not end');
    const c = bot.choose(s, own);
    if (c.t === 'act' && c.action.a === 'lend') {
      const foe = enemyOf(s, c.action.e);
      if (foe !== null && s.empires[c.action.e]!.strength < s.empires[foe]!.strength) savedLoser = true;
    }
    step(s, c);
    if (s.phase === 'news') wars += s.notes.filter((n) => n.key === 'war.starts').length ? 1 : 0;
    if (s.phase === 'news') step(s, { t: 'next' });
    for (const b of s.plots) if (b) buildings.add(b);
  }
  const actions: Record<string, number> = {}, answers: Record<string, number> = {};
  let same = 0, moves = 0, unused = 0, last = '';
  for (const y of s.history) {
    for (const a of y.actions) actions[a.a] = (actions[a.a] ?? 0) + 1;
    for (const a of y.answers) answers[a.answer] = (answers[a.answer] ?? 0) + 1;
    const now = y.actions.map((a) => a.a).sort().join('+');
    unused += 2 - y.actions.length;
    moves += 1; if (now === last) same += 1; last = now;
  }
  const end = s.history[s.history.length - 1]!, prior = s.history[s.history.length - 2];
  const by = s.annexedBy;
  const names: Record<keyof Lamps, string> = { wants: 'Wants you', free: 'Free hands', unstopped: 'Nobody would stop it' };
  const lastLamp = by === null ? null
    : (Object.keys(names) as (keyof Lamps)[]).filter((k) => end.lamps[by]![k] && !prior?.lamps[by]![k]).map((k) => names[k]).join(' + ') || 'all three were already lit';
  return {
    bot: botName, difficulty, outcome: s.outcome!, year: s.year, cast, by: by === null ? null : s.empires[by]!.ruler, lastLamp,
    actions, answers, buildings: [...buildings], sieges: s.history.filter((y) => y.events.includes('invasion.siege')).length, wars, sameAsLastYear: same, moves, unused, savedLoser, charters: s.charters, endGold: s.gold,
  };
}

if (!isMainThread) {
  override((workerData as { set: string }).set);
  for (const j of (workerData as { jobs: Job[] }).jobs) {
    const out: Result[] = [];
    for (let seed = j.from; seed < j.to; seed++) out.push(playRound(j.bot, j.difficulty, j.years, seed));
    parentPort!.postMessage(out);
  }
}

async function main(): Promise<void> {
  const arg = (name: string, d: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? d : process.argv[i + 1]!; };
  const flag = (name: string): boolean => process.argv.includes(`--${name}`);
  const rounds = Number(arg('rounds', '1000')), years = Number(arg('years', '12'));
  const difficulties = arg('only', 'easy,normal,hard').split(',') as Difficulty[];
  const names = arg('bots', BOTS.map((b) => b.name).join(',')).split(',');
  if (flag('tricks')) names.push(...TRICKS.map((b) => b.name));
  const t0 = Date.now();
  const results = await runAll(names, difficulties, years, rounds, arg('set', ''));
  const text = report(results, names, difficulties, years, rounds);
  console.log(flag('short') ? text.split('\n## What ended')[0] : text);
  console.log(`\n${results.length} rounds in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (flag('write')) writeFileSync('docs/simulation.md', text + '\n');
}

export async function runAll(names: string[], difficulties: Difficulty[], years: number, rounds: number, set = ''): Promise<Result[]> {
  const jobs: Job[] = [];
  const chunk = 50;
  for (const difficulty of difficulties) for (const bot of names)
    for (let from = 1; from <= rounds; from += chunk) jobs.push({ bot, difficulty, years, from, to: Math.min(rounds + 1, from + chunk) });
  const n = Math.min(jobs.length, Math.max(1, availableParallelism() - 2));
  const hands: Job[][] = Array.from({ length: n }, () => []);
  jobs.forEach((j, i) => hands[i % n]!.push(j));
  const parts = await Promise.all(hands.map((hand) => new Promise<Result[]>((ok, fail) => {
    const got: Result[] = [];
    const w = new Worker(new URL('./worker.mjs', import.meta.url), { workerData: { jobs: hand, set } });
    w.on('message', (m: Result[]) => got.push(...m)); w.on('error', fail); w.on('exit', () => ok(got));
  })));
  return parts.flat();
}

const pct = (a: number, b: number): string => (b ? `${((100 * a) / b).toFixed(a / b < 0.1 ? 1 : 0)}%` : '-');
const row = (cells: (string | number)[]): string => `| ${cells.join(' | ')} |`;
const table = (head: string[], rows: (string | number)[][]): string => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
const median = (list: number[]): number => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0;
const count = (list: string[]): [string, number][] => {
  const m = new Map<string, number>();
  for (const x of list) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
};

function report(all: Result[], names: string[], difficulties: Difficulty[], years: number, rounds: number): string {
  const out: string[] = [`# Simulation report`, '', `${rounds} rounds per player and difficulty, ${years} years. Written by \`npm run sim\`.`];
  const won = (r: Result): boolean => r.outcome === 'independent';
  const of = (bot: string, d: Difficulty): Result[] => all.filter((r) => r.bot === bot && r.difficulty === d);

  out.push('', '## Results', '', 'Independent / protectorate / annexed', '',
    table(['Player', ...difficulties], names.map((b) => [b, ...difficulties.map((d) => {
      const r = of(b, d);
      return `**${pct(r.filter(won).length, r.length)}** / ${pct(r.filter((x) => x.outcome === 'protectorate').length, r.length)} / ${pct(r.filter((x) => x.outcome === 'annexed').length, r.length)}`;
    })])));

  for (const d of difficulties) {
    const here = all.filter((r) => r.difficulty === d);
    const lost = here.filter((r) => r.by);
    out.push('', `## What ended the rounds: ${d}`, '',
      table(['Annexed by', 'Share', 'per round it was in'], count(lost.map((r) => r.by!)).map(([k, n]) => [k, pct(n, lost.length), pct(n, here.filter((r) => r.cast.includes(k as RulerId)).length)])), '',
      table(['Lamp that lit last', 'Share'], count(lost.map((r) => r.lastLamp!)).map(([k, n]) => [k, pct(n, lost.length)])));
    const best = names.includes('skilled') ? of('skilled', d) : here;
    const base = best.filter(won).length / best.length;
    out.push('', `### Skilled player: ${d}`, '',
      `Average year of annexation: ${(best.filter((r) => r.by).reduce((a, r) => a + r.year, 0) / Math.max(1, best.filter((r) => r.by).length)).toFixed(1)}. Wars per round: ${(best.reduce((a, r) => a + r.wars, 0) / best.length).toFixed(1)}. Sieges survived: ${best.reduce((a, r) => a + r.sieges, 0)}. Same pair of actions as the year before: ${pct(best.reduce((a, r) => a + r.sameAsLastYear, 0), best.reduce((a, r) => a + r.moves, 0))}. Actions left unused: ${pct(best.reduce((a, r) => a + r.unused, 0), 2 * best.reduce((a, r) => a + r.moves, 0))}. Secretly paid the losing side of a war: in ${pct(best.filter((r) => r.savedLoser).length, best.length)} of rounds.`, '');
    const kinds = ['gift', 'guarantee', 'marriage', 'lend', 'gather', 'sell', 'blackmail', 'forge', 'rebels', 'tolls', 'build', 'fair', 'post', 'doctorate', 'neutrality'];
    const total = best.reduce((a, r) => a + kinds.reduce((x, k) => x + (r.actions[k] ?? 0), 0), 0);
    out.push(table(['Action', 'Share of actions', 'Used in rounds', 'Wins when used', 'Wins when not'], kinds.map((k) => {
      const used = best.filter((r) => r.actions[k]), not = best.filter((r) => !r.actions[k]);
      return [k, pct(best.reduce((a, r) => a + (r.actions[k] ?? 0), 0), total), pct(used.length, best.length), pct(used.filter(won).length, used.length), pct(not.filter(won).length, not.length)];
    })), '', table(['Building', 'Built in rounds', 'Wins with', 'Wins without'], BUILDINGS.map((b) => {
      const y = best.filter((r) => r.buildings.includes(b)), n = best.filter((r) => !r.buildings.includes(b));
      return [b, pct(y.length, best.length), pct(y.filter(won).length, y.length), pct(n.filter(won).length, n.length)];
    })), '', table(['Charter', 'Wins of those who came that far'], CHARTERS.flat().map((k) => { const r = best.filter((x) => x.charters.includes(k)); return [k, pct(r.filter(won).length, r.length)]; })), '',
      table(['Ruler', 'Wins with', 'Wins without', 'Annexed the player, per round it was in (all players)'], RULERS.map((k) => {
      const y = best.filter((x) => x.cast.includes(k)), n = best.filter((x) => !x.cast.includes(k)), h = here.filter((x) => x.cast.includes(k));
      return [k, pct(y.filter(won).length, y.length), pct(n.filter(won).length, n.length), pct(h.filter((x) => x.by === k).length, h.length)];
    })), '', `All rounds of this player: ${(base * 100).toFixed(0)}% won. Gold left at the end of a won round: ${median(best.filter(won).map((r) => r.endGold))} (median).`);
    const answers = best.reduce((a, r) => { for (const k of Object.keys(r.answers)) a[k] = (a[k] ?? 0) + r.answers[k]!; return a; }, {} as Record<string, number>);
    const sum = Object.values(answers).reduce((a, b) => a + b, 0);
    out.push('', `Answers to envoys: ${Object.entries(answers).map(([k, n]) => `${k} ${pct(n, sum)}`).join(', ')}.`);
  }
  return out.join('\n');
}

if (isMainThread && process.argv[1]?.replaceAll('\\', '/').endsWith('sim/run.ts')) await main();
