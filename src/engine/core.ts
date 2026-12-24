import { AGENDA, CHANCERY, LAMP, SPECIAL } from '../../config/balance.ts';
import { chance, rand } from './rng.ts';
import type { BuildingId, EmpireIx, Lamps, Note, State } from './types.ts';
import { EMPIRES } from './types.ts';

export const pairIx = (a: EmpireIx, b: EmpireIx): 0 | 1 | 2 => (a + b - 1) as 0 | 1 | 2;
export const PAIRS: readonly [EmpireIx, EmpireIx][] = [[0, 1], [0, 2], [1, 2]];
export const others = (e: EmpireIx): EmpireIx[] => EMPIRES.filter((x) => x !== e);
export const thirdOf = (a: EmpireIx, b: EmpireIx): EmpireIx => (3 - a - b) as EmpireIx;

export const atWar = (s: State, e: EmpireIx): boolean => !!s.war && (s.war.a === e || s.war.b === e);
export const enemyOf = (s: State, e: EmpireIx): EmpireIx | null =>
  !s.war ? null : s.war.a === e ? s.war.b : s.war.b === e ? s.war.a : null;
export const has = (s: State, b: BuildingId): boolean => s.plots.includes(b);
export const holdsGuarantee = (s: State, e: EmpireIx): boolean => s.empires[e]!.guaranteeUntil >= s.year;

/** A guarantee is only worth something from a court that is at peace, strong, believed, and not hungry itself. */
export function credible(s: State, e: EmpireIx): boolean {
  const emp = s.empires[e]!;
  return holdsGuarantee(s, e) && !atWar(s, e) && emp.strength >= LAMP.free && emp.appetite < LAMP.wants && s.trust >= LAMP.trust;
}

/** Why a guarantee you hold is worth nothing right now, or null if it counts (or there is none). */
export function guaranteeFlaw(s: State, e: EmpireIx): 'war' | 'weak' | 'hungry' | 'trust' | null {
  if (!holdsGuarantee(s, e) || credible(s, e)) return null;
  const emp = s.empires[e]!;
  return atWar(s, e) ? 'war' : emp.strength < LAMP.free ? 'weak' : emp.appetite >= LAMP.wants ? 'hungry' : 'trust';
}

export function lampsOf(s: State, e: EmpireIx): Lamps {
  const emp = s.empires[e]!;
  return {
    wants: emp.appetite >= LAMP.wants,
    free: !atWar(s, e) && emp.strength >= LAMP.free,
    unstopped: !others(e).some((o) => credible(s, o)),
  };
}
export const allLit = (l: Lamps): boolean => l.wants && l.free && l.unstopped;

export const friendlyDebt = (debt: number): boolean => debt > 0 && debt <= SPECIAL.casimirLimit;

const clamp = (v: number, hi = 100): number => Math.max(0, Math.min(hi, v));

export function appetite(s: State, e: EmpireIx, d: number, why: string): void {
  const emp = s.empires[e]!;
  const before = emp.appetite;
  let after = clamp(before + d);
  if (emp.ruler === 'casimir' && friendlyDebt(emp.debt) && d > 0) after = Math.min(after, Math.max(before, SPECIAL.casimirCap));
  after = Math.round(after);
  emp.appetite = after;
  if (after !== before) s.changes.push({ who: e, what: 'appetite', d: after - before, why });
}

export function strength(s: State, e: EmpireIx, d: number, why: string): void {
  const emp = s.empires[e]!;
  const before = emp.strength;
  emp.strength = Math.round(clamp(before + d));
  if (emp.strength !== before) s.changes.push({ who: e, what: 'strength', d: emp.strength - before, why });
}

export function trust(s: State, d: number, why: string): void {
  const before = s.trust;
  s.trust = Math.round(clamp(before + d));
  if (s.trust !== before) s.changes.push({ who: 'you', what: 'trust', d: s.trust - before, why });
}

export function gold(s: State, d: number, why: string): void {
  const before = s.gold;
  s.gold = Math.max(0, Math.round(before + d));
  if (s.gold !== before) s.changes.push({ who: 'you', what: 'gold', d: s.gold - before, why });
}

export function tense(s: State, a: EmpireIx, b: EmpireIx, d: number): void {
  const i = pairIx(a, b);
  s.tension[i] = Math.round(clamp(s.tension[i] + d));
}

/** Texts are chosen by count, so a round uses every version of a line before it repeats one. */
export function variantFor(s: State, key: string): number {
  const n = s.seen[key] ?? 0;
  s.seen[key] = n + 1;
  return (s.seed % 97) + n;
}

export function grieve(s: State, e: EmpireIx): void {
  const emp = s.empires[e]!;
  emp.grievance += 1;
  emp.grievedIn = s.year;
}

export function note(s: State, key: string, rest: Omit<Note, 'key' | 'variant'> = {}): void {
  s.notes.push({ key, ...rest, variant: variantFor(s, key) });
}

export const discoveryChance = (s: State, p: number, letter = false): number =>
  Math.min(0.95, p * s.rules.caught * (letter && has(s, 'chancery') ? CHANCERY : 1));
export const discovered = (s: State, p: number, letter = false): boolean => chance(s, discoveryChance(s, p, letter));

/** Courts whose hidden agenda is a rivalry resent any favour done to that rival. */
export function favour(s: State, to: EmpireIx, share = 1): void {
  for (const e of others(to)) {
    const emp = s.empires[e]!;
    if (emp.agenda === 'rival' && emp.agendaTarget === to) appetite(s, e, AGENDA.rivalFavour * share, 'rivalFavour');
  }
}

export const roll = rand;
