import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { holdsGuarantee, PAIRS, pairIx } from '../engine/index.ts';
import type { EmpireIx, EmpireView, Lamps, RulerId, State } from '../engine/index.ts';
import { atWar, heat, sceneOf, tensionShown } from './scene.ts';
import type { Item } from './scene.ts';
import { useSettings } from './settings.ts';
import { landOf, rulerOf, t } from './text.ts';
import BOX from './stage/stage.json';

const files = import.meta.glob<string>('./stage/*.webp', { eager: true, query: '?url', import: 'default' });
export const picture = (n: string): string => files[`./stage/${n}.webp`]!;
/** pictures are fetched before the curtain opens */
export const warmUp = (): void => { for (const url of Object.values(files)) new Image().src = url; };
/** the wall behind everything below the stage */
export const night = { backgroundImage: `url(${picture('backstage')})` };

/** One paper piece. It is placed by its reference point; the box says where the picture lies around it. */
export function Piece({ n, x = 0, y = 0, scale = 1, cls = '' }: { n: string; x?: number; y?: number; scale?: number; cls?: string }) {
  const [l, top, w, h] = (BOX as unknown as Record<string, number[]>)[n]! as [number, number, number, number];
  return <img src={picture(n)} alt="" draggable={false} class={`piece ${cls}`}
    style={{ left: `${l}px`, top: `${top}px`, width: `${w}px`, height: `${h}px`, transformOrigin: `${-l}px ${-top}px`, translate: `${x}px ${y}px`, ...(scale !== 1 && { scale: `${scale}` }) }} />;
}
const Show = ({ i }: { i: Item }) => i.path
  ? <div class={i.cls ?? 'cart'} style={{ offsetPath: `path('${i.path}')`, animationDuration: `${i.time}s`, animationDelay: `${i.wait}s`, '--t': `${i.time}s`, '--w': `${i.wait}s` }}><Piece n={i.piece} /></div>
  : <Piece n={i.piece} x={i.x} y={i.y} {...(i.scale && { scale: i.scale })} {...(i.cls && { cls: i.cls })} />;

export type Lit = 'on' | 'off' | 'flicker';
export const lit = (l: Lamps, flicker: boolean, k: keyof Lamps): Lit => (l[k] ? 'on' : k === 'wants' && flicker ? 'flicker' : 'off');
export const KINDS = ['wants', 'free', 'unstopped'] as const;
const SIGN = {
  wants: <><path d="M-7 0Q0 -6.8 7 0Q0 6.8 -7 0Z" /><circle r="2.4" class="dot-in" /></>,
  free: <path d="M-3.9 7V1.8L-6.4 -1.6M-3.9 1.6V-5M-1.3 .4V-7.2M1.4 .4V-7M4 1.6V-4.8M4 1V3.6Q3.7 5.4 2.8 7" />,
  unstopped: <><path d="M0 -7.2L5.6 -5V0Q5.4 4.8 0 7.4Q-5.4 4.8 -5.6 0V-5Z" /><path d="M-7.4 7.2L7.4 -7.2" /></>,
} as const;

/** A paper lantern with its sign: on the stage, in the rules and in the sheet of a court. */
export function Lantern({ kind, state, x = 0, y = 0 }: { kind: keyof Lamps; state: Lit; x?: number; y?: number }) {
  return (
    <div class={`lantern ${state}`} style={{ translate: `${x}px ${y}px` }}>
      {state !== 'off' && <div class="glow" />}
      <Piece n={`lantern-${state}`} />
      <svg viewBox="-9 -9 18 18" class="sign">{SIGN[kind]}</svg>
    </div>
  );
}

/** a lantern in a small frame, for the rules and the sheet of a court */
export const Bulb = ({ kind, state }: { kind: keyof Lamps; state: Lit }) => <span class="bulb"><Lantern kind={kind} state={state} /></span>;

/** top of the figure and size, so that every face sits well in a small frame, wig or no wig */
const FACE: Record<RulerId, [number, number]> = { ottoline: [-33, 0.76], radomir: [-26, 0.8], casimir: [22, 0.98], florian: [6, 0.92], halvard: [-6, 0.86], isaura: [-10, 0.84], anselm: [-46, 0.66], sibylle: [11, 0.95] };
export function Portrait({ r, w = 88, zoom = 1 }: { r: RulerId; w?: number; zoom?: number }) {
  const [top, k] = FACE[r];
  return <div class="portrait"><Piece n={`ruler-${r}-right`} x={w / 2 - 4 * zoom} y={5 - top * k * zoom} scale={k * zoom} /></div>;
}
/** picture at the left of a choice: a prop, a building or a face */
export const Pic = ({ n, r, colour }: { n?: string; r?: RulerId; colour?: string }) => (
  <div class="pic" style={{ '--c': r ? COLOUR[r] : colour }}>{r ? <Portrait r={r} w={64} zoom={0.62} /> : <div class="mid"><Piece n={n!} y={n!.startsWith('plot') ? 19 : n!.startsWith('mark') ? 31 : 0} scale={/^(plot|mark)/.test(n!) ? 0.98 : 0.64} /></div>}</div>
);

const PLATE: [number, number][] = [[7, 52], [260, 52], [262, 389]];
const LANTERNS: [number, number][] = [[76, 122], [336, 122], [202, 424]];
const DISC: [number, number][] = [[206, 172], [44, 297], [368, 297]];
const WAR_DISC: [number, number][] = [[206, 156], [35, 299], [377, 299]];
export const COLOUR = { ottoline: '#a83f78', radomir: '#2a8090', casimir: '#d98f24', florian: '#4a60b8', halvard: '#56687a', isaura: '#6f4fa3', anselm: '#b0925f', sibylle: '#b04a2f' } as const;
const STAR = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r = i % 2 ? 8.6 : 10.4; return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z';

const Meter = ({ y, v, mark, cls, children }: { y: number; v: number; mark: number; cls: string; children: ComponentChildren }) => (
  <g transform={`translate(13 ${y})`}>
    <g transform="translate(5 2.6) scale(.8)" class="mini">{children}</g>
    <path d="M15 0h92v5.4h-92Z" class="meter" /><path d={`M15 0h${v * 0.92}v5.4h${-v * 0.92}Z`} class={cls} /><path d={`M${15 + mark * 0.92} -1.6v8.6`} class="mark" />
  </g>
);

/** The name plate of a court: who, how hungry, how strong, would it sign, does it guarantee you, is it coming. */
function Plate({ s, e, v }: { s: State; e: EmpireIx; v: EmpireView }) {
  const c = COLOUR[v.ruler], guard = holdsGuarantee(s, e), known = v.appetite !== null && v.strength !== null;
  return (
    <svg viewBox="0 0 146 56" class="plate" aria-hidden="true">
      <path d="M0 1L144 0L145 53.4L1 54.4Z" fill={c} /><path d="M6 3L142 2.4L142.6 50.8L6.4 51.4Z" class="paper" />
      <text x="13" y={known ? 16 : 20} class="land-name">{landOf(s, e)}</text>
      <text x="13" y={known ? 29 : 37} class="who">{rulerOf(s, e).plate}</text>
      {known && <><Meter y={34.4} v={v.appetite!} mark={60} cls="appetite">{SIGN.wants}</Meter><Meter y={44} v={v.strength!} mark={40} cls="strength"><path d="M-6 6L6 -6M-6.4 1.4L-1.4 6.4" /></Meter></>}
      {v.signs !== null && (v.signs
        ? <g transform="translate(131.4 41)" class="wax"><path d={STAR} /><circle r="6.2" /><path d="M-3.2 .2l2.3 2.8l4.4 -5.8" class="tick" /></g>
        : <circle cx="131.4" cy="41" r="8.4" class="no-wax" />)}
      {guard && <g transform={`translate(${v.armed ? 111 : 131} 12.4) scale(.88)`}><path d="M-7.6 -8Q0 -10.4 7.6 -8V0Q7 6.4 0 10Q-7 6.4 -7.6 0Z" fill="#fff6e8" stroke={c} stroke-width="2.4" /><circle cy="-.6" r="2.6" fill={c} /></g>}
      {v.armed && <g transform="translate(131 13)" class="tent"><path d="M-10 8L0 -6L10 8Z" /><path d="M0 -6V-11L5.6 -9L0 -7.2" class="dark" /><path d="M-3 8L0 1.4L3 8Z" class="dark" /></g>}
    </svg>
  );
}

function Borders({ s }: { s: State }) {
  return <>{PAIRS.map(([a, b]) => {
    const i = pairIx(a, b), war = atWar(s, i), n = tensionShown(s, i), [x, y] = (war ? WAR_DISC : DISC)[i]!;
    return war
      ? <g key={i} transform={`translate(${x} ${y})`} class="disc war"><circle r="15" /><circle r="12.2" class="in" /><path d="M-6.4 6.4L6.8 -6.8M6.4 6.4L-6.8 -6.8M-7.2 2.6L-2.6 7.2M7.2 2.6L2.6 7.2" /></g>
      : n !== null && <g key={i} transform={`translate(${x} ${y})`} class={`disc h${heat(s, i)}`}><circle r="13" /><circle r="10.4" class="in" /><text y="4.7">{n}</text></g>;
  })}</>;
}

/** Scales a stage of 412 units into its box and keeps it centred; the curtain fills what is left at the sides. */
export function House({ children, over, front, cls = '', shut, wide = false }: { children?: ComponentChildren; over?: ComponentChildren; front?: ComponentChildren; cls?: string; shut: boolean; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(() => Math.min(innerWidth, 480) / 412);
  useLayoutEffect(() => {
    const el = box.current!;
    const fit = (): void => setK(wide ? el.clientWidth / 412 : Math.min(el.clientWidth / 412, el.clientHeight / 446));
    fit();
    const o = new ResizeObserver(fit); o.observe(el);
    return () => o.disconnect();
  }, [wide]);
  return (
    <div ref={box} class={`stage ${cls} ${shut ? 'shut' : ''} ${k < 0.84 ? 'small' : ''}`} style={{ '--k': k }}>
      <div class="set" style={{ transform: `translateX(-50%) scale(${k})` }}>
        {children}
        <div class="half left"><Piece n="curtain" /></div><div class="half right"><Piece n="curtain" /></div>
        <div class="valance" style={{ backgroundImage: `url(${picture('valance')})` }} />
        {over}
      </div>
      {front}
    </div>
  );
}

/** Moves the layers of the stage a little when the phone is tilted, as if you looked into the theatre from the side. */
function useTilt(on: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!on || !el || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let home: [number, number] | null = null, x = 0, y = 0, tx = 0, ty = 0, frame = 0;
    // only the layers move, not the pieces on them, so the phone has nothing to redraw
    const shift = (dx: number, dy: number): void => { for (const l of el.children as unknown as HTMLElement[]) { const d = Number(l.dataset.depth); if (d) l.style.transform = dx || dy ? `translate3d(${(-2.2 * d * dx).toFixed(2)}px,${(-1.4 * d * dy).toFixed(2)}px,0)` : ''; } };
    const draw = (): void => { x += (tx - x) * 0.14; y += (ty - y) * 0.14; shift(x, y); frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.01 ? requestAnimationFrame(draw) : 0; };
    const turn = (ev: DeviceOrientationEvent): void => {
      if (ev.gamma === null || ev.beta === null) return;
      home ??= [ev.gamma, ev.beta];
      home = [home[0] + (ev.gamma - home[0]) * 0.01, home[1] + (ev.beta - home[1]) * 0.01]; // however the phone is held becomes straight ahead
      const to = (d: number): number => Math.max(-1, Math.min(1, d / 16));
      tx = to(ev.gamma - home[0]); ty = to(ev.beta - home[1]); if (!frame) frame = requestAnimationFrame(draw);
    };
    addEventListener('deviceorientation', turn);
    return () => { removeEventListener('deviceorientation', turn); cancelAnimationFrame(frame); shift(0, 0); };
  }, [on]);
  return ref;
}

/** Rulers nod at what pleased them and start at what didn't, if the difficulty lets the player know. */
const moodOf = (was: EmpireView | undefined, now: EmpireView): string => {
  if (!was || was.ruler !== now.ruler || was.appetite === null || now.appetite === null) return '';
  const d = now.appetite - was.appetite;
  return d <= -5 ? 'nod' : d >= 5 ? 'huff' : '';
};

/** The first curtain of a round waits for the three knocks. */
const CLOSE = 480, HOLD = 720, KNOCKS = 1700;
/** The whole theatre. When the year changes the curtain falls, a sign names the year, the scene is changed behind it, and it opens again. */
export function Stage({ s, view, onPick, children }: { s: State; view: EmpireView[]; onPick: (e: EmpireIx) => void; children: ComponentChildren }) {
  const [shown, setShown] = useState({ s, view });
  const [shut, setShut] = useState(true);
  const mood = useRef<string[]>([]), before = useRef(view);
  const { tilt } = useSettings(), layers = useTilt(tilt);
  useEffect(() => { const id = setTimeout(() => setShut(false), s.year === 1 ? KNOCKS : HOLD); return () => clearTimeout(id); }, []);
  useEffect(() => {
    if (shown.s.year === s.year) { setShown({ s, view }); return; }
    setShut(true);
    const change = setTimeout(() => setShown({ s, view }), CLOSE), open = setTimeout(() => setShut(false), CLOSE + HOLD);
    return () => { clearTimeout(change); clearTimeout(open); };
  }, [s]);
  const now = shown.s.year === s.year ? { s, view } : shown;
  const depths = useMemo(() => {
    mood.current = now.view.map((v, e) => moodOf(before.current[e], v)); before.current = now.view;
    const out: Item[][] = [];
    for (const i of sceneOf(now.s, now.view)) { const last = out.at(-1); if (last && (last[0]!.depth ?? 0) === (i.depth ?? 0)) last.push(i); else out.push([i]); }
    return out;
  }, [now.s]);
  const moody = (i: Item): Item => { const e = i.piece.startsWith('ruler-') ? Number(i.key[0]) : -1; return e >= 0 && mood.current[e] ? { ...i, cls: `${i.cls} ${mood.current[e]}` } : i; };
  return (
    <House shut={shut} front={children} over={<>
      {now.view.map((v, e) => <div key={`l${e}`} class="lanterns">{KINDS.map((k, q) => (
        <Lantern key={k} kind={k} state={lit(v.lamps, v.flicker, k)} x={LANTERNS[e]![0] + (q - 1) * 36} y={LANTERNS[e]![1] + (e < 2 && q === 1 ? 3 : 0)} />))}</div>)}
      {view.map((v, e) => (
        <button key={e} class={`court c${e}`} data-empire={e} aria-label={landOf(s, e as EmpireIx)} onClick={() => onPick(e as EmpireIx)}>
          <div style={{ left: `${PLATE[e]![0] - (e === 2 ? 158 : e === 1 ? 260 : 0)}px` }}><Plate s={now.s} e={e as EmpireIx} v={now.view[e] ?? v} /></div>
        </button>))}
      <div class="year-sign" aria-hidden="true"><b>{t(s.year === s.rules.years ? 'curtain.last' : 'curtain.year', { year: s.year })}</b><span>{t(`standing.${s.standing}`)}</span></div>
    </>}>
      <div ref={layers} class="layers">{depths.map((list) => <div key={list[0]!.piece} class="layer" data-depth={list[0]!.depth ?? 0}>{list.map((i) => <Show key={i.key} i={moody(i)} />)}</div>)}</div>
      <svg viewBox="0 0 412 446" class="ground" role="img" aria-label={t('map.hint')}>
        {['M0 100H206V186L84 266L0 304Z', 'M412 100H206V186L328 266L412 304Z', 'M0 304L84 266L120 350H292L328 266L412 304V446H0Z'].map((d, e) => <path key={d} d={d} class="touch" onClick={() => onPick(e as EmpireIx)} />)}
        <Borders s={now.s} />
      </svg>
    </House>
  );
}
