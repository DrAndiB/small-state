import { enemyOf, holdsGuarantee, PAIRS, pairIx } from '../engine/index.ts';
import type { BuildingId, EmpireIx, EmpireView, State } from '../engine/index.ts';
import { landOf, rulerOf, t } from './text.ts';

// The three empires meet around the valley: 0 upper left, 1 upper right, 2 below.
const AREA = ['M0 0H180V172L0 236Z', 'M180 0H360V236L180 172Z', 'M0 236L180 172L360 236V336H0Z'];
const LABEL: [number, number][] = [[82, 26], [278, 26], [180, 262]];
const ROAD = ['M168 150C150 120 120 118 96 104', 'M192 150C210 120 240 118 264 104', 'M180 178C188 200 172 216 180 244'];
/** where a barrier stands when a road is closed */
const GATE = ['128 122', '232 122', '183 214'];
const BORDER: [number, number, number, number][] = [[180, 0, 180, 96], [0, 236, 84, 206], [360, 236, 276, 206]];
const PLOT: [number, number][] = [[126, 150], [150, 192], [212, 192], [236, 150]];

const heat = (v: number): string => `hsl(${Math.round(70 - v * 0.7)} ${35 + v * 0.4}% ${46 - v * 0.08}%)`;

const ICON = {
  wants: 'M-6 0Q0 -6 6 0Q0 6 -6 0ZM0 -2A2 2 0 1 0 .01 -2Z',
  free: 'M-4 5V-1M-4 -1V-4M-1.4 -1V-6M1.4 -1V-6M4 -1V-4M-4 1Q-4 6 0 6Q4 6 4 1V-1',
  unstopped: 'M0 -6L5 -4V0Q5 4 0 6Q-5 4 -5 0V-4ZM-6 6L6 -6',
} as const;

export function Lamp({ kind, state, x = 0, y = 0, r = 11 }: { kind: keyof typeof ICON; state: 'on' | 'off' | 'flicker'; x?: number; y?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} class={`lamp ${state}`}>
      {state === 'on' && <circle r={r + 5} class="glow" />}
      <circle r={r} class="glass" />
      <path d={ICON[kind]} class="sign" transform={`scale(${r / 11})`} />
    </g>
  );
}

const Building = ({ b, level }: { b: BuildingId; level: number }) => {
  switch (b) {
    case 'toll': return <g><path d="M-10 8V-4H-2V8Z" /><path d="M-12 -4L-6 -10L0 -4Z" class="roof" /><path d="M0 2L13 -3" class="pole" /></g>;
    case 'warehouse': return <g><path d="M-13 8V-3H13V8Z" /><path d="M-15 -3L0 -11L15 -3Z" class="roof" /><path d="M-4 8V1H4V8Z" class="door" /></g>;
    case 'inn': return <g><path d="M-9 8V-5H8V8Z" /><path d="M-11 -5L-1 -13L10 -5Z" class="roof" /><path d="M-3 8V2H2V8Z" class="door" /><path d="M8 -2H14V3" class="pole" /></g>;
    case 'chancery': return <g><path d="M-10 8V-8H10V8Z" /><path d="M-12 -8H12V-11H-12Z" class="roof" /><path d="M-6 8V-5M-2 8V-5M2 8V-5M6 8V-5" class="pole" /></g>;
    case 'opera': return <g><path d="M-13 8V-2H13V8Z" /><path d="M-10 -2A10 9 0 0 1 10 -2Z" class="roof" /><path d="M0 -11V-15" class="pole" /></g>;
    case 'fortress': return <g><path d="M-13 8V-6H-9V-3H-5V-6H-1V-3H1V-6H5V-3H9V-6H13V8Z" class="stone" />{level > 1 && <path d="M-6 -5V-15H-3V-12H-1V-15H1V-12H3V-15H6V-5Z" class="stone" />}<path d="M-3 8V2H3V8Z" class="door" /></g>;
  }
};

export function Map({ s, view, onPick }: { s: State; view: EmpireView[]; onPick: (e: EmpireIx) => void }) {
  const numbers = s.rules.preview === 'exact' ? (v: number) => v : s.rules.preview === 'direction' ? (v: number) => Math.round(v / 5) * 5 : null;
  return (
    <svg class="map" viewBox="0 0 360 336" role="img" aria-label={t('map.hint')}>
      {view.map((v, e) => (
        <g key={e} class={`empire e${e}`} onClick={() => onPick(e as EmpireIx)} role="button" aria-label={landOf(s, e as EmpireIx)} data-empire={e}>
          <path d={AREA[e]} class="land" />
        </g>
      ))}
      {PAIRS.map(([a, b]) => {
        const i = pairIx(a, b), [x1, y1, x2, y2] = BORDER[i]!;
        const war = !!s.war && enemyOf(s, a) === b;
        const mx = i === 0 ? 180 : (x1 + x2) / 2, my = i === 0 ? 74 : (y1 + y2) / 2;
        return (
          <g key={i} class="border" pointer-events="none">
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={war ? '#a3201a' : heat(s.tension[i]!)} stroke-width={war ? 7 : 3 + s.tension[i]! / 25} />
            <circle cx={mx} cy={my} r={war ? 15 : 12} class={war ? 'war' : 'calm'} />
            {war ? <path d={`M${mx - 7} ${my + 7}L${mx + 7} ${my - 7}M${mx + 7} ${my + 7}L${mx - 7} ${my - 7}M${mx - 7} ${my + 2}L${mx - 2} ${my + 7}M${mx + 7} ${my + 2}L${mx + 2} ${my + 7}`} class="swords" />
              : numbers ? <text x={mx} y={my + 4} class="tension">{numbers(s.tension[i]!)}</text>
                : <circle cx={mx} cy={my} r="6" fill={heat(s.tension[i]!)} />}
          </g>
        );
      })}
      <g pointer-events="none">
        <path d="M100 164C98 118 148 104 180 106C212 104 262 118 260 164C258 208 214 222 180 220C146 222 102 208 100 164Z" class="valley" />
        <path d="M112 134C150 146 140 168 176 168C214 168 214 188 250 190" class="river" />
        {view.map((v, e) => (
          <g key={e}>
            <path d={ROAD[e]} class={`road ${v.road ? '' : 'closed'}`} />
            {!v.road && <g transform={`translate(${GATE[e]})`} class="gate"><path d="M-11 -3H11V3H-11Z" class="bar-white" /><path d="M-7 -3H-2L-5 3H-10ZM3 -3H8L5 3H0Z" class="bar-red" /><path d="M-9 3V9M9 3V9" /></g>}
            {v.road && [0, 1].map((n) => (
              <g key={n} class="cart"><path d="M-5 -4H4V1H-5Z" /><circle cx="-3" cy="2.5" r="1.8" /><circle cx="3" cy="2.5" r="1.8" />
                <animateMotion dur={`${9 + e * 1.5}s`} begin={`${-n * 5 - e * 2}s`} repeatCount="indefinite" {...{ path: ROAD[e] }} keyPoints={n ? '0;1' : '1;0'} keyTimes="0;1" calcMode="linear" />
              </g>
            ))}
          </g>
        ))}
        <g transform="translate(180 158)" class="palace"><path d="M-14 8V-4H14V8Z" /><path d="M-5 -4V-12H5V-4Z" /><path d="M-7 -12L0 -19L7 -12Z" class="roof" /><path d="M-16 -4H16L12 -8H-12Z" class="roof" /><path d="M0 -19V-26" class="pole" /><path d="M0 -26L8 -23.5L0 -21Z" class="flag" /></g>
        {s.plots.map((b, i) => (
          <g key={i} transform={`translate(${PLOT[i]!.join(' ')})`} class="building">
            {b ? <Building b={b} level={s.fortress} /> : <path d="M-9 6L0 1L9 6L0 11Z" class="plot" />}
          </g>
        ))}
      </g>
      {view.map((v, ix) => {
        const e = ix as EmpireIx, [x, y] = LABEL[e]!;
        const guard = holdsGuarantee(s, e);
        return (
          <g key={e} transform={`translate(${x} ${y})`} class="label" pointer-events="none">
            <text class="name">{landOf(s, e)}</text>
            <text y="14" class="who">{rulerOf(s, e).short}</text>
            <Lamp kind="wants" x={-30} y={32} state={v.lamps.wants ? 'on' : v.flicker ? 'flicker' : 'off'} />
            <Lamp kind="free" x={0} y={32} state={v.lamps.free ? 'on' : 'off'} />
            <Lamp kind="unstopped" x={30} y={32} state={v.lamps.unstopped ? 'on' : 'off'} />
            {v.appetite !== null && <g transform="translate(-42 50)"><rect width="84" height="5" class="meter" /><rect width={v.appetite * 0.84} height="5" class="appetite" /><line x1="50.4" x2="50.4" y1="-2" y2="7" class="mark" /></g>}
            {v.strength !== null && <g transform="translate(-42 59)"><rect width="84" height="5" class="meter" /><rect width={v.strength * 0.84} height="5" class="strength" /><line x1="33.6" x2="33.6" y1="-2" y2="7" class="mark" /></g>}
            {v.signs !== null && <g transform="translate(-70 6)" class={`seal-mark ${v.signs ? 'yes' : 'no'}`}><circle r="8" />{v.signs && <path d="M-3.5 0L-1 3L4 -3" />}</g>}
            {guard && <path d="M0 -8L7 -5V1Q7 6 0 9Q-7 6 -7 1V-5Z" transform="translate(58 6)" class="shield" />}
            {v.armed && <g transform={`translate(58 ${guard ? 30 : 8})`} class="army"><path d="M-9 8L0 -8L9 8Z" /><text y="6">!</text></g>}
          </g>
        );
      })}
    </svg>
  );
}

