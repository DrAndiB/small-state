// Turns a round into the list of paper pieces that stand on the stage, back to front. No drawing here, so it can be tested.
// Stage units: 412 wide, 446 high. The pieces are cut in art/theatre.
import { LAMP, WAR } from '../../config/balance.ts';
import { credible, enemyOf, holdsGuarantee, neutral, PAIRS, pairIx } from '../engine/index.ts';
import type { Action, EmpireIx, EmpireView, RulerId, State } from '../engine/index.ts';

export interface Item { key: string; piece: string; x: number; y: number; scale?: number; cls?: string; /** a road this piece travels on, and how */ path?: string; time?: number; wait?: number; /** how far back (negative) or forward it stands; the layers shift against each other when the phone is tilted */ depth?: number }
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
  halvard: { up: [162, 0.93], low: [322, 0.92] },
  isaura: { up: [162, 0.92], low: [306, 0.9] },
  anselm: { up: [177, 0.82], low: [342, 0.72] },
  sibylle: { up: [155, 0.95], low: [312, 1] },
};

/** where the sign of each charter stands: the first behind the palace on the left, the second on the right */
const MARK: XY[] = [[170, 223], [242, 223]];
/** one raven on the palace roof for every secret */
const PERCH: XY[] = [[182, 236], [231, 236], [206, 224]];
/** where people walk; the more the country is worth, the more there are */
const WALK: { piece: string; path: XY[]; time: number }[] = [
  { piece: 'folk-1', path: [[170, 286], [190, 289], [214, 287], [240, 285]], time: 46 },
  { piece: 'folk-0', path: [[108, 306], [130, 304], [156, 310], [186, 318]], time: 58 },
  { piece: 'geese', path: [[222, 300], [244, 299], [262, 294]], time: 39 },
  { piece: 'folk-3', path: [[212, 292], [214, 312], [214, 330]], time: 21 },
  { piece: 'folk-2', path: [[184, 330], [206, 338], [236, 340]], time: 52 },
];
/** how full the treasury looks */
export const pile = (gold: number): 0 | 1 | 2 | 3 => (gold >= 120 ? 3 : gold >= 65 ? 2 : gold >= 30 ? 1 : 0);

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
  const put = (piece: string, x = 0, y = 0, more: Partial<Item> = {}): void => { out.push({ key: `${more.key ?? ''}${piece}`, piece, x, y, ...(more.scale && { scale: more.scale }), ...(more.cls && { cls: more.cls }), ...(more.path && { path: more.path, time: more.time, wait: more.wait }), ...(depth && { depth }) }); };
  let depth = 0;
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

  const good = s.trust >= 65, bad = s.trust < LAMP.trust;

  depth = -3; put('sky');
  put('bird-0', 0, 0, { path: 'M-20 176C90 120 150 150 230 128S380 150 440 118', time: 37, wait: -9, cls: 'bird' }); put('bird-1', 0, 0, { path: 'M440 150C330 118 250 160 170 134S20 150 -20 124', time: 53, wait: -31, cls: 'bird' });
  depth = -2; figure(0); figure(1);
  depth = -1; for (const e of [0, 1, 2]) put(`land-${seat(e)}-${e}`);
  depth = 0; put('valley');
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
  // the country grows with its standing, and shows what its ruler has: gold, secrets, a good or a bad name
  if (s.standing > 1) put('town-2', 0, 0, { cls: 'up' });
  if (s.standing > 0) put('town-1', 0, 0, { cls: 'up' });
  s.charters.forEach((c, i) => put(`mark-${c}`, ...MARK[i]!, { cls: 'up' }));
  put('town'); put('mill', 299, 307); put('wheel', 286, 304, { cls: 'wheel' });
  if (good) put('bunting', 0, 0, { cls: 'up' });
  if (bad) put('shabby');
  s.secrets.slice(0, 3).forEach((x, i) => put('raven', ...PERCH[i]!, { key: `${x.id}`, cls: 'raven' }));
  if (pile(s.gold)) put(`sacks-${pile(s.gold)}`, 229, 281, { cls: 'up' });
  put('puff', 302, 282, { cls: 'puff' }); if (s.standing > 0) put('puff', 235, 284, { key: 'b', cls: 'puff late' });
  WALK.slice(0, bad ? 1 : 2 + s.standing + (good ? 1 : 0)).forEach((w, i) => put(w.piece, 0, 0, { path: curve(w.path), time: w.time, wait: -w.time * (0.2 + 0.17 * i), cls: 'folk' }));
  if (s.fairIn === s.year) put('fair', 0, 0, { cls: 'up' });
  if (neutral(s)) put('truce', 0, 0, { cls: 'up' });
  for (const i of [0, 3, 1, 2]) { const b = s.plots[i]; put(`plot-${!b ? 'empty' : b === 'fortress' && s.fortress > 1 ? 'fortress2' : b}`, ...PLOT[i]!, { key: `${i}`, cls: b ? 'up' : '' }); }
  const guards = view.map((_, e) => e as EmpireIx).filter((e) => holdsGuarantee(s, e));
  guards.forEach((e, n) => put(`shield-${seat(e)}`, 206 + (n - (guards.length - 1) / 2) * 21, 281, { key: `${e}`, cls: credible(s, e) ? 'up' : 'up worthless' }));
  carts(2); door(2);
  PAIRS.forEach(([a, b]) => { const i = pairIx(a, b); if (i > 0 && atWar(s, i)) put(`line-${seat(b)}-${i === 2 ? 'left' : 'right'}`, ...LINES[i]![1], { key: `${i}`, cls: 'troops' }); });
  view.forEach((v, e) => { if (v.armed) put(`army-${v.ruler}-${e === 0 ? 'right' : 'left'}`, ...ARMY[e]!, { key: `${e}`, cls: `army a${e}` }); });
  depth = 2; figure(2);
  put('floor');
  return out;
}

/** actions that have a picture of their own */
export const ACTIONS: Action['a'][] = ['gift', 'guarantee', 'marriage', 'lend', 'gather', 'sell', 'blackmail', 'forge', 'rebels', 'tolls', 'build', 'fair', 'post', 'doctorate', 'neutrality'];
