// Turns a round into the list of paper pieces that stand on the stage, back to front. No drawing here, so it can be tested.
// Stage units: 412 wide, 446 high. The pieces are cut in art/theatre.
import { WAR } from '../../config/balance.ts';
import { credible, enemyOf, holdsGuarantee, PAIRS, pairIx } from '../engine/index.ts';
import type { Action, EmpireIx, EmpireView, RulerId, State } from '../engine/index.ts';

export interface Item { key: string; piece: string; x: number; y: number; scale?: number; cls?: string; /** a road this piece travels on, and how */ path?: string; time?: number; wait?: number }
export type XY = readonly [number, number];

/** the same soft curve the paper roads were cut along */
const curve = (p: XY[]): string => p.slice(0, -1).reduce((d, b, i) => {
  const a = p[i - 1] ?? b, c = p[i + 1]!, e = p[i + 2] ?? c;
  return `${d}C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map((n) => n.toFixed(1)).join(' ')}`;
}, `M${p[0]!.join(' ')}`);
const ROAD: XY[][] = [
  [[192, 262], [176, 246], [150, 234], [126, 222], [104, 214]],
  [[220, 262], [236, 246], [262, 234], [286, 222], [308, 214]],
  [[206, 270], [204, 296], [208, 322], [196, 348], [160, 368], [122, 378]],
];
const OUT = ROAD.map(curve), HOME = ROAD.map((r) => curve([...r].reverse()));
const BARRIER: XY[] = [[148, 240], [264, 240], [203, 340]];
const GATE: XY[] = [[98, 217], [314, 217], [119, 386]];
const PLOT: XY[] = [[128, 272], [144, 330], [268, 332], [280, 274]];
/** an army on its way to you waits beside the valley */
const ARMY: XY[] = [[66, 289], [346, 289], [338, 374]];
/** the two lines of a war on each border, and where it burns */
const LINES: [XY, XY][] = [[[138, 193], [274, 193]], [[53, 279], [94, 345]], [[359, 279], [355, 346]]];
const FIRE: XY[][] = [[[182, 192], [206, 187], [230, 192]], [[57, 306], [72, 303], [86, 300]], [[355, 306], [340, 303], [326, 300]]];
/** height and size of each figure: in the upper seats, and below, where a tall wig must not hide the mountains */
const POSE: Record<RulerId, { up: XY; low: XY }> = {
  ottoline: { up: [164, 0.92], low: [338, 0.8] },
  radomir: { up: [162, 0.92], low: [331, 0.88] },
  casimir: { up: [152, 0.96], low: [312, 1.04] },
  florian: { up: [158, 0.94], low: [313, 0.99] },
};

/** the tension a player may know: exact, to the nearest 5, or only the colour */
export const tensionShown = (s: State, i: number): number | null =>
  s.rules.preview === 'exact' ? s.tension[i]! : s.rules.preview === 'direction' ? Math.round(s.tension[i]! / 5) * 5 : null;
/** colour of a mountain range, 0 to 4; red means a war can break out */
export const heat = (s: State, i: number): number => {
  const v = tensionShown(s, i) ?? s.tension[i]!;
  return v >= WAR.threshold ? 4 : v >= 50 ? 3 : v >= 35 ? 2 : v >= 20 ? 1 : 0;
};
export const atWar = (s: State, i: number): boolean => { const [a, b] = PAIRS[i]!; return !!s.war && enemyOf(s, a) === b; };

export function sceneOf(s: State, view: EmpireView[]): Item[] {
  const out: Item[] = [];
  const put = (piece: string, x = 0, y = 0, more: Partial<Item> = {}): void => { out.push({ key: `${more.key ?? ''}${piece}`, piece, x, y, ...(more.scale && { scale: more.scale }), ...(more.cls && { cls: more.cls }), ...(more.path && { path: more.path, time: more.time, wait: more.wait }) }); };
  const seat = (e: number): RulerId => view[e]!.ruler;
  const figure = (e: number): void => {
    const [y, size] = POSE[seat(e)][e === 2 ? 'low' : 'up'], a = view[e]!.appetite ?? 50; // unknown appetite: the figure gives nothing away
    const x = (e === 2 ? 38 : 34) + 0.32 * a;
    put(`ruler-${seat(e)}-${e === 1 ? 'left' : 'right'}`, e === 1 ? 412 - x : x, y, { key: `${e}`, scale: size * (0.94 + 0.0012 * a), cls: 'ruler' });
  };
  const carts = (e: number): void => {
    if (!view[e]!.road) return;
    const out0 = e === 1 ? 'cart-right' : 'cart-left', home = e === 1 ? 'cart-left' : 'cart-right', time = e === 2 ? 17 : 13;
    put(out0, 0, 0, { key: `${e}out`, path: OUT[e]!, time, wait: -time * 0.36 - e }); put(home, 0, 0, { key: `${e}home`, path: HOME[e]!, time, wait: -time * 0.3 - e * 2 });
  };
  const door = (e: number): void => { put(`gate-${seat(e)}`, ...GATE[e]!, { key: `${e}` }); if (!view[e]!.road) put('barrier', ...BARRIER[e]!, { key: `${e}`, cls: 'up' }); };

  put('sky');
  figure(0); figure(1);
  for (const e of [0, 1, 2]) put(`land-${seat(e)}-${e}`);
  put('valley');
  PAIRS.forEach(([a, b]) => {
    const i = pairIx(a, b), war = atWar(s, i);
    put(`border-${i}-${war ? 5 : heat(s, i)}`);
    if (!war) return;
    const [p, q] = LINES[i]!;
    put(`line-${seat(a)}-${i === 2 ? 'left' : 'right'}`, ...p, { key: `${i}`, cls: 'troops' });
    if (i === 0) put(`line-${seat(b)}-left`, ...q, { key: `${i}`, cls: 'troops' });
    FIRE[i]!.forEach((f, n) => put(`flame-${n % 2}`, ...f, { key: `${i}${n}`, cls: `flame f${n}` }));
  });
  for (const e of [0, 1, 2]) put(`road-${e}-${view[e]!.road ? 'open' : 'closed'}`);
  carts(0); carts(1); door(0); door(1);
  put('town');
  for (const i of [0, 3, 1, 2]) { const b = s.plots[i]; put(`plot-${!b ? 'empty' : b === 'fortress' && s.fortress > 1 ? 'fortress2' : b}`, ...PLOT[i]!, { key: `${i}`, cls: b ? 'up' : '' }); }
  const guards = view.map((_, e) => e as EmpireIx).filter((e) => holdsGuarantee(s, e));
  guards.forEach((e, n) => put(`shield-${seat(e)}`, 206 + (n - (guards.length - 1) / 2) * 21, 281, { key: `${e}`, cls: credible(s, e) ? 'up' : 'up worthless' }));
  carts(2); door(2);
  PAIRS.forEach(([a, b]) => { const i = pairIx(a, b); if (i > 0 && atWar(s, i)) put(`line-${seat(b)}-${i === 2 ? 'left' : 'right'}`, ...LINES[i]![1], { key: `${i}`, cls: 'troops' }); });
  view.forEach((v, e) => { if (v.armed) put(`army-${v.ruler}-${e === 0 ? 'right' : 'left'}`, ...ARMY[e]!, { key: `${e}`, cls: `army a${e}` }); });
  figure(2);
  put('floor');
  return out;
}

/** actions that have a picture of their own */
export const ACTIONS: Action['a'][] = ['gift', 'guarantee', 'marriage', 'lend', 'gather', 'sell', 'blackmail', 'forge', 'rebels', 'tolls', 'build'];
