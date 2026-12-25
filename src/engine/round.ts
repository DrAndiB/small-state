import { CONGRESS, FORTRESS, INCOME, START, TRUST } from '../../config/balance.ts';
import { perform, blocked } from './actions.ts';
import { allLit, appetite, friendlyDebt, gold, has, holdsGuarantee, lampsOf, note, strength, trust } from './core.ts';
import { answerBlocked, answerEnvoy, drawEnvoys } from './envoys.ts';
import { settlePromises } from './promises.ts';
import { between, chance, pick, rand } from './rng.ts';
import type { CharterId, Choice, EmpireIx, RulerId, Rules, State } from './types.ts';
import { EMPIRES } from './types.ts';
import { newEmpire, RULERS } from './rulers.ts';
import { worldMove } from './world.ts';

/** Raise this when a change of rules makes older saves meaningless. */
export const RULES_VERSION = 2;

/** The two rights on offer when the county becomes a duchy, and the duchy a principality. */
export const CHARTERS: readonly (readonly [CharterId, CharterId])[] = [['fair', 'post'], ['university', 'neutrality']];
/** The last year of each standing: after one third and two thirds of the round. */
export const risesAfter = (years: number): [number, number] => [Math.round(years / 3), Math.round((2 * years) / 3)];
/** The charters to choose from this year, or null. */
export const chartersOffered = (s: State): readonly [CharterId, CharterId] | null =>
  s.standing !== 2 && s.year > risesAfter(s.rules.years)[s.standing] ? CHARTERS[s.standing]! : null;

export function newRound(seed: number, rules: Rules, rulers?: RulerId[]): State {
  const s: State = {
    v: RULES_VERSION, seed: seed >>> 0, rng: seed >>> 0, rules, year: 1, phase: 'news',
    gold: rules.startGold, trust: START.trust, tolls: START.tolls,
    empires: [], tension: [0, 0, 0], war: null, secrets: [], nextSecret: 1, pledges: [],
    plots: [null, null, null, null], fortress: 0, standing: 0, charters: [], fairIn: 0, neutralIn: 0, innYear: 0, lied: false, successionDone: false,
    envoys: [], actionsLeft: 2, notes: [], changes: [], seen: {}, history: [], signatures: [], outcome: null, annexedBy: null,
  };
  const cast = rulers ?? shuffle(s, RULERS).slice(0, 3);
  s.empires = EMPIRES.map((e) => newEmpire(s, e, cast[e]!));
  s.tension = [0, 0, 0].map(() => between(s, START.tension[0]!, START.tension[1]!)) as State['tension'];
  for (let i = 0; i < rules.revealed; i++) pick(s, s.empires).agendaKnown = true;
  note(s, 'round.begins');
  s.envoys = drawEnvoys(s);
  return s;
}

function shuffle<T>(s: State, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!]; }
  return out;
}

export const clone = (s: State): State => JSON.parse(JSON.stringify(s)) as State;

export function isLegal(s: State, c: Choice): boolean {
  switch (c.t) {
    case 'next': return s.phase === 'news' || s.phase === 'reckoning' || s.phase === 'congress';
    case 'envoy': { const v = s.envoys[c.i]; return s.phase === 'envoys' && !!v && !v.answer && !answerBlocked(s, v, c.answer); }
    case 'act': return s.phase === 'move' && s.actionsLeft > 0 && !blocked(s, c.action);
    case 'pass': return s.phase === 'move';
    case 'charter': return s.phase === 'charter' && !!chartersOffered(s)?.includes(c.c);
  }
}

/** The only way a round moves forward. The state passed in is left untouched. */
export function apply(before: State, c: Choice): State {
  if (!isLegal(before, c)) throw new Error(`Illegal choice in phase ${before.phase}: ${JSON.stringify(c)}`);
  const s = clone(before);
  step(s, c);
  return s;
}

/** Like apply, but changes the state in place. For the simulation and the previews. */
export function step(s: State, c: Choice): void {
  switch (c.t) {
    case 'next':
      if (s.phase === 'news') { s.phase = chartersOffered(s) ? 'charter' : 'envoys'; s.notes = []; }
      else if (s.phase === 'congress') s.phase = 'over';
      else if (s.outcome) s.phase = 'over';
      else if (s.year >= s.rules.years) congress(s);
      else {
        s.year += 1; s.notes = []; s.changes = []; s.lied = false;
        worldMove(s);
        s.phase = 'news';
      }
      break;
    case 'envoy':
      answerEnvoy(s, s.envoys[c.i]!, c.answer);
      if (s.envoys.every((v) => v.answer)) { s.phase = 'move'; s.actionsLeft = 2; }
      break;
    case 'act':
      record(s).actions.push(c.action);
      perform(s, c.action, s.actionsLeft === 1);
      s.actionsLeft -= 1;
      if (s.actionsLeft === 0) reckon(s);
      break;
    case 'pass': reckon(s); break;
    case 'charter':
      s.standing = (s.standing + 1) as 1 | 2;
      s.charters.push(c.c);
      record(s).charter = c.c;
      s.phase = 'envoys';
      break;
  }
}

function record(s: State) {
  let r = s.history[s.history.length - 1];
  if (!r || r.year !== s.year) {
    r = { year: s.year, lamps: [], gold: 0, trust: 0, answers: [], actions: [], events: [] };
    s.history.push(r);
  }
  return r;
}

export function income(s: State): { why: string; d: number }[] {
  const list = [{ why: 'base', d: INCOME.base }, { why: 'tolls', d: INCOME.tolls[s.tolls]! }];
  const open = s.empires.filter((e) => e.road).length;
  list.push({ why: 'roads', d: open * (INCOME.road + (has(s, 'warehouse') ? INCOME.warehouse : 0)) });
  if (has(s, 'toll')) list.push({ why: 'tollHouse', d: INCOME.tollHouse });
  if (has(s, 'opera')) list.push({ why: 'opera', d: -INCOME.operaCost });
  return list;
}

function reckon(s: State): void {
  s.phase = 'reckoning';
  s.actionsLeft = 0;
  for (const x of income(s)) gold(s, x.d, x.why);
  settlePromises(s);
  if (!s.lied && s.trust < TRUST.recoveryTo) {
    trust(s, Math.min(TRUST.recoveryTo - s.trust, Math.max(0, TRUST.recovery - (has(s, 'chancery') ? TRUST.chanceryPenalty : 0))), 'recovery');
  }
  if (has(s, 'opera')) trust(s, TRUST.opera, 'opera');
  invasions(s);
  const r = record(s);
  r.lamps = EMPIRES.map((e) => lampsOf(s, e));
  r.gold = s.gold; r.trust = s.trust;
  if (s.war) r.war = [s.war.a, s.war.b];
  r.answers = s.envoys.map((v) => ({ from: v.from, kind: v.kind, answer: v.answer! }));
  r.events = s.notes.map((n) => n.key);
  r.why = EMPIRES.map((e) => {
    const sum: Record<string, number> = {};
    for (const c of s.changes) if (c.who === e && c.what === 'appetite') sum[c.why] = (sum[c.why] ?? 0) + c.d;
    return sum;
  });
}

function invasions(s: State): void {
  const ready: EmpireIx[] = [];
  for (const e of EMPIRES) {
    const emp = s.empires[e]!;
    if (!allLit(lampsOf(s, e))) {
      if (emp.armed) { emp.armed = 0; note(s, 'invasion.off', { e }); }
    } else if (emp.armed || !(emp.ruler === 'halvard' || s.rules.warning >= 1 || chance(s, s.rules.warning))) ready.push(e);
    else { emp.armed = s.year; note(s, emp.ruler === 'halvard' ? 'invasion.appointment' : 'invasion.announced', { e }); }
  }
  ready.sort((x, y) => s.empires[y]!.appetite - s.empires[x]!.appetite);
  const e = ready[0];
  if (e === undefined) return;
  s.empires[e]!.armed = 0;
  if (s.fortress > 0) {
    s.fortress -= 1;
    if (s.fortress === 0) s.plots[s.plots.indexOf('fortress')] = null;
    gold(s, -FORTRESS.siegeGold, 'siege');
    strength(s, e, FORTRESS.invaderStrength, 'siege');
    appetite(s, e, s.empires[e]!.ruler === 'radomir' ? FORTRESS.radomirAppetite : FORTRESS.invaderAppetite, 'siege');
    note(s, 'invasion.siege', { e, n: s.fortress });
  } else {
    s.outcome = 'annexed';
    s.annexedBy = e;
    note(s, 'invasion.annexed', { e });
  }
}

/** What a court weighs before it signs. It signs from CONGRESS.sign points. */
export function congressPoints(s: State, e: EmpireIx): { what: string; d: number }[] {
  const emp = s.empires[e]!;
  return [
    { what: 'trust', d: s.trust },
    { what: 'appetite', d: -emp.appetite },
    { what: 'guarantee', d: holdsGuarantee(s, e) ? CONGRESS.guarantee : 0 },
    { what: 'married', d: emp.married ? CONGRESS.married : 0 },
    { what: 'doctor', d: emp.doctor ? CONGRESS.doctor : 0 },
    { what: 'debt', d: emp.ruler === 'casimir' && friendlyDebt(emp.debt) ? CONGRESS.friendlyDebt : 0 },
    { what: 'grievance', d: -emp.grievance * CONGRESS.grievance },
    { what: 'armed', d: emp.armed ? -CONGRESS.armed : 0 },
  ].filter((x) => x.d || x.what === 'trust' || x.what === 'appetite');
}
/** Zero or more means this court would sign today. */
export const congressScore = (s: State, e: EmpireIx): number => congressPoints(s, e).reduce((a, x) => a + x.d, -CONGRESS.sign);

function congress(s: State): void {
  s.phase = 'congress';
  s.notes = [];
  s.signatures = EMPIRES.map((e) => congressScore(s, e) >= 0);
  const yes = s.signatures.filter(Boolean).length;
  s.outcome = yes >= 2 ? 'independent' : 'protectorate';
  for (const e of EMPIRES) note(s, s.signatures[e] ? 'congress.signs' : 'congress.declines', { e });
}
