import type { State } from './types.ts';

/** mulberry32, with its state kept inside the round so that every save continues the same way */
export function rand(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const between = (s: { rng: number }, lo: number, hi: number): number => Math.round(lo + rand(s) * (hi - lo));

export const pick = <T>(s: { rng: number }, list: readonly T[]): T => list[Math.floor(rand(s) * list.length)]!;

/** A gamble of the rules. Previews switch luck off, so nothing is ever discovered in a preview. */
export function chance(s: State & { sure?: boolean }, p: number): boolean {
  if (s.sure) return false;
  return rand(s) < p;
}

export function weighted<T>(s: { rng: number }, list: readonly (readonly [T, number])[]): T {
  const total = list.reduce((sum, [, w]) => sum + w, 0);
  let r = rand(s) * total;
  for (const [v, w] of list) { r -= w; if (r < 0) return v; }
  return list[list.length - 1]![0];
}
