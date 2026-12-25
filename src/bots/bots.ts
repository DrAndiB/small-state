// Computer players. They see the round only through `known`, which hides what a human would not see.
import { FORTRESS } from '../../config/balance.ts';
import {
  allLit, answerBlocked, atWar, blocked, chartersOffered, clone, congressScore, EMPIRES, envoyBreaks, friendlyDebt, isOffer, lampsOf, legalActions, pairIx, step, viewOf,
} from '../engine/index.ts';
import { pick, rand } from '../engine/rng.ts';
import type { Action, Answer, Choice, EmpireIx, State } from '../engine/index.ts';

export interface Bot { name: string; choose(s: State, own: { rng: number }): Choice }

/** The round as this player understands it: blurred numbers, unknown agendas left out, its own luck. */
export function known(s: State, own: { rng: number }): State {
  const t = clone(s);
  const view = viewOf(s);
  t.rng = Math.floor(rand(own) * 4294967296);
  t.history = [];
  t.empires.forEach((emp, e) => {
    const v = view[e]!;
    const war = atWar(s, e as EmpireIx);
    emp.appetite = v.appetite ?? (v.lamps.wants ? 66 : v.tell && v.ruler !== 'isaura' ? 55 : v.flicker ? 53 : 38);
    if (v.lamps.wants && emp.appetite < 60) emp.appetite = 60;
    if (!v.lamps.wants && emp.appetite >= 60) emp.appetite = 59;
    emp.strength = v.strength ?? (war ? 45 : v.lamps.free ? 60 : 32);
    if (!war && v.lamps.free && emp.strength < 40) emp.strength = 40;
    if (!war && !v.lamps.free && emp.strength >= 40) emp.strength = 39;
    if (!v.agenda) { emp.agenda = 'rival'; emp.agendaTarget = e as EmpireIx; } // a rivalry with itself never triggers
  });
  return t;
}

const envoyChoice = (s: State, prefer: (i: number) => Answer[]): Choice => {
  const i = s.envoys.findIndex((v) => !v.answer);
  const answer = prefer(i).find((a) => !answerBlocked(s, s.envoys[i]!, a)) ?? 'refuse';
  return { t: 'envoy', i, answer };
};
/** charters are drawn by lot, so the simulation shows which one is worth more */
const anyCharter = (s: State, own: { rng: number }): Choice => ({ t: 'charter', c: pick(own, chartersOffered(s)!) });
const act = (s: State, wishes: (Action | null | false | undefined)[]): Choice => {
  for (const w of wishes) if (w && !blocked(s, w)) return { t: 'act', action: w };
  return { t: 'pass' };
};
const appetiteOf = (s: State, e: EmpireIx): number => s.empires[e]!.appetite;
const hungriest = (s: State): EmpireIx[] => [...EMPIRES].sort((a, b) => appetiteOf(s, b) - appetiteOf(s, a));
const inDanger = (s: State): EmpireIx | undefined => hungriest(s).find((e) => allLit(lampsOf(s, e)));

const simple = (name: string, envoys: (s: State, i: number, own: { rng: number }) => Answer[], move: (s: State, own: { rng: number }) => Choice): Bot => ({
  name,
  choose(real, own) {
    if (real.phase === 'charter') return anyCharter(real, own);
    if (real.phase !== 'envoys' && real.phase !== 'move') return { t: 'next' };
    const s = known(real, own);
    return s.phase === 'envoys' ? envoyChoice(s, (i) => envoys(s, i, own)) : move(s, own);
  },
});

const random = simple('random',
  (_s, _i, own) => [pick(own, ['accept', 'refuse', 'stall'] as const), pick(own, ['accept', 'refuse', 'stall'] as const)],
  (s, own) => ({ t: 'act', action: pick(own, legalActions(s)) }));

const cautious = simple('cautious',
  () => ['accept', 'stall', 'refuse'],
  (s) => {
    const [h] = hungriest(s) as [EmpireIx];
    return act(s, [
      appetiteOf(s, h) >= 45 && { a: 'gift', e: h },
      { a: 'build', b: 'fortress' }, { a: 'build', b: 'opera' }, { a: 'marriage', e: h },
      { a: 'build', b: 'warehouse' }, { a: 'gift', e: h },
    ]);
  });

const greedy = simple('greedy',
  (s, i) => (isOffer(s.envoys[i]!.kind) ? ['accept'] : ['refuse']),
  (s) => {
    const d = inDanger(s);
    const card = s.secrets[0];
    return act(s, [
      d !== undefined && { a: 'gift', e: d },
      { a: 'build', b: 'toll' }, { a: 'tolls', level: 2 },
      card && { a: 'sell', secret: card.id, to: EMPIRES.find((e) => e !== card.about)! },
      { a: 'build', b: 'warehouse' }, { a: 'build', b: 'inn' }, { a: 'gather', e: hungriest(s)[2]! },
    ]);
  });

const liar = simple('liar',
  () => ['accept', 'stall', 'refuse'],
  (s, own) => {
    const card = s.secrets[0];
    const [h, second] = hungriest(s) as [EmpireIx, EmpireIx];
    return act(s, [
      s.plots.includes(null) && { a: 'build', b: 'chancery' },
      card && { a: 'blackmail', secret: card.id },
      !s.war && { a: 'forge', from: h, to: second },
      inDanger(s) !== undefined && { a: 'rebels', e: h },
      { a: 'gather', e: h }, { a: 'tolls', level: rand(own) < 0.5 ? 2 : 1 }, { a: 'forge', from: h, to: second },
    ]);
  });

/** Players that repeat one trick. If one of these wins often, the rules have a hole. */
const trick = (name: string, wishes: (s: State) => Action[]): Bot =>
  simple(`trick:${name}`, (s, i) => (isOffer(s.envoys[i]!.kind) ? ['accept'] : ['stall', 'accept', 'refuse']), (s) => act(s, wishes(s)));
const others = (e: EmpireIx) => EMPIRES.filter((x) => x !== e);
export const TRICKS: Bot[] = [
  trick('guarantees', (s) => [...hungriest(s)].reverse().map((e) => ({ a: 'guarantee', e }))),
  trick('gifts', (s) => hungriest(s).map((e) => ({ a: 'gift', e }))),
  trick('forgery', (s) => [{ a: 'build', b: 'chancery' }, { a: 'forge', from: hungriest(s)[0]!, to: hungriest(s)[1]! }, { a: 'forge', from: hungriest(s)[0]!, to: hungriest(s)[2]! }]),
  trick('rebels', (s) => hungriest(s).map((e) => ({ a: 'rebels', e }))),
  trick('walls', (s) => [s.fortress < FORTRESS.max && { a: 'build', b: 'fortress' }, ...hungriest(s).map((e) => ({ a: 'gift', e }))].filter(Boolean) as Action[]),
  trick('blackmail', (s) => [...s.secrets.map((c) => ({ a: 'blackmail', secret: c.id }) as Action), { a: 'build', b: 'inn' }, ...hungriest(s).map((e) => ({ a: 'gather', e }) as Action)]),
  trick('fairs', (s) => [{ a: 'fair' }, { a: 'post' }, { a: 'neutrality' }, ...hungriest(s).map((e) => ({ a: 'doctorate', e }) as Action), ...hungriest(s).map((e) => ({ a: 'gift', e }) as Action)]),
  trick('loans', (s) => [...EMPIRES.filter((e) => s.empires[e]!.debt === 0), ...others(hungriest(s)[0]!)].map((e) => ({ a: 'lend', e }))),
];

/** How good the round looks after a year has been played out. */
function worth(s: State): number {
  if (s.outcome === 'annexed') return -400;
  if (s.outcome === 'independent') return 300;
  if (s.outcome === 'protectorate') return -120;
  const left = s.rules.years - s.year;
  let v = Math.min(s.gold, 70) * 0.5 + s.trust * 0.5 + Math.min(2, s.secrets.length) * 6;
  for (const b of s.plots) v += b === null ? 0 : b === 'fortress' ? 18 * s.fortress : b === 'toll' ? left * 1.0 : left * 2.2;
  for (const e of EMPIRES) {
    const l = lampsOf(s, e);
    const emp = s.empires[e]!;
    const lit = Number(l.wants) + Number(l.free) + Number(l.unstopped);
    v -= lit === 3 ? 90 : lit === 2 && l.wants ? 22 : 0;
    v -= Math.max(0, emp.appetite - 35) * 0.9 + emp.appetite * 0.35 + emp.grievance * 9;
    if (emp.ruler === 'casimir' && friendlyDebt(emp.debt)) v += 6;
    const score = congressScore(s, e);
    if (l.wants || emp.appetite > 50) for (const o of others(e)) v += Math.min(65, s.tension[pairIx(e, o)]) * 0.12;
    v += (Math.max(-30, Math.min(20, score)) * 1.6) / Math.max(1, left);
  }
  return v - s.pledges.length * 3;
}

/** Plays the rest of a year in which nothing more is done, up to the next news. */
function idle(s: State): void {
  let i: number;
  if (s.phase === 'news') step(s, { t: 'next' });
  if (s.phase === 'charter') step(s, { t: 'charter', c: chartersOffered(s)![0] });
  while (s.phase === 'envoys' && (i = s.envoys.findIndex((v) => !v.answer)) >= 0) step(s, { t: 'envoy', i, answer: 'refuse' });
  if (s.phase === 'move') step(s, { t: 'pass' });
  if (s.phase === 'reckoning') step(s, { t: 'next' }); // the empires move, or the congress meets
}

const LUCK = 3;
const skilled: Bot = {
  name: 'skilled',
  choose(real, own) {
    if (real.phase === 'charter') return anyCharter(real, own);
    if (real.phase !== 'envoys' && real.phase !== 'move') return { t: 'next' };
    const i = real.envoys.findIndex((v) => !v.answer);
    const options: Choice[] = real.phase === 'envoys'
      ? (['accept', 'refuse', 'stall'] as Answer[]).filter((a) => !answerBlocked(real, real.envoys[i]!, a) && !(a === 'accept' && envoyBreaks(real, real.envoys[i]!).length))
        .map((answer) => ({ t: 'envoy', i, answer }))
      : [...legalActions(real).map((action): Choice => ({ t: 'act', action })), { t: 'pass' }];
    const starts = Array.from({ length: LUCK }, () => known(real, own));
    let best = options[0]!, bestWorth = -Infinity;
    for (const c of options) {
      let sum = 0;
      for (const start of starts) {
        const s = clone(start);
        step(s, c);
        idle(s);
        sum += worth(s);
        if (!s.outcome) idle(s); // a second quiet year, to see where this is heading
        sum += 0.5 * worth(s);
      }
      if (sum > bestWorth) { bestWorth = sum; best = c; }
    }
    return best;
  },
};

export const BOTS: Bot[] = [random, cautious, greedy, liar, skilled];
