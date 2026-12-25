// The last word on a round. The historian is dry, brief and has a favourite among the three courts, whatever it did.
import { allLit } from '../engine/index.ts';
import type { State } from '../engine/index.ts';
import { line, oneOf } from './text.ts';

const HOARD = 120;

/** What was remarkable about this reign, most remarkable first. */
export function deeds(s: State): { key: string; k: number }[] {
  const did: Record<string, number> = {}, saw: Record<string, number> = {};
  for (const y of s.history) {
    for (const a of y.actions) did[a.a] = (did[a.a] ?? 0) + 1;
    for (const e of y.events) saw[e] = (saw[e] ?? 0) + 1;
  }
  const n = s.history.length, acts = Object.values(did).reduce((a, b) => a + b, 0);
  const wars = s.history.filter((y, i) => y.war && !s.history[i - 1]?.war).length;
  // from: how often it takes to be worth a sentence; weight: how much the historian enjoys it
  const list: [string, number, number, number][] = [
    ['siege', saw['invasion.siege'] ?? 0, 1, 5], ['gold', s.gold, HOARD, 4 / HOARD], ['broken', saw['promise.broken'] ?? 0, 2, 2], ['brokenOne', (saw['promise.broken'] ?? 0) === 1 ? 1 : 0, 1, 3],
    ['forge', did.forge ?? 0, 2, 1.5], ['rebels', did.rebels ?? 0, 2, 1.6], ['blackmail', did.blackmail ?? 0, 2, 1.3], ['fair', did.fair ?? 0, 2, 1.7], ['doctorate', did.doctorate ?? 0, 2, 1.8],
    ['lend', did.lend ?? 0, 3, 1], ['gift', did.gift ?? 0, Math.max(4, n / 2), 0.7], ['wars', wars, 3, 1], ['quiet', acts <= n ? 1 : 0, 1, 3],
  ];
  return list.filter(([, k, from]) => k >= from).sort((a, b) => b[1] * b[3] - a[1] * a[3]).map(([key, k]) => ({ key, k }));
}

const inWords = (n: number): string => (n <= 14 ? line(['historian', 'numbers', `${n}`]) : `${n}`);

export function verdict(s: State): { text: string[]; by: string } {
  const luck = s.seed % 89, n = inWords(s.year), end = s.outcome!;
  const favourite = s.empires[s.seed % 3]!.ruler, winner = s.annexedBy === null ? null : s.empires[s.annexedBy]!.ruler;
  const land = winner ? line(['rulers', winner, 'land']) : '';
  return {
    text: [
      oneOf(['historian', `open.${end}`], luck, { n, land }),
      ...deeds(s).slice(0, 1).map(({ key, k }, i) => oneOf(['historian', `deed.${key}`], luck + i, { k: inWords(k), n })),
      oneOf(['historian', winner === favourite ? `annexer.${favourite}` : `favourite.${favourite}`], luck),
      oneOf(['historian', `close.${end}`], luck),
    ],
    by: oneOf(['historian', 'by'], 0, { v: inWords(2 + (s.seed % 12)) }),
  };
}

/** the year in which the round was lost or nearly lost: used to mark the timeline */
export const lastDanger = (s: State): number | null => [...s.history].reverse().find((y) => y.lamps.some(allLit))?.year ?? null;
