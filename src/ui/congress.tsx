// The peace congress: the three rulers step before the curtain and sign, or don't, one after the other.
import { useEffect, useRef, useState } from 'preact/hooks';
import { CONGRESS, DRIFT } from '../../config/balance.ts';
import { EMPIRES } from '../engine/index.ts';
import type { Choice, EmpireIx, RulerId, State } from '../engine/index.ts';
import { Points } from './panels.tsx';
import { effect } from './sound.ts';
import { COLOUR, House, night, Piece } from './stage.tsx';
import { congressText, rulerOf, t } from './text.ts';

/** Two votes decide, so the vote that decides comes last whenever there is one. */
export const order = (s: State): EmpireIx[] => {
  const yes = EMPIRES.filter((e) => s.signatures[e]), no = EMPIRES.filter((e) => !s.signatures[e]);
  const [many, few] = yes.length > no.length ? [yes, no] : [no, yes];
  return few.length ? [many[0]!, few[0]!, many[1]!] : many;
};

const SIZE: Record<RulerId, number> = { ottoline: 0.84, radomir: 0.88, casimir: 1.02, florian: 0.96, halvard: 0.88, isaura: 0.88, anselm: 0.74, sibylle: 0.96 };
/** rulers side by side before the curtain; those who have not been called yet stand in the dark */
export const Group = ({ s, who, y, zoom = 1, turn = 2, called = 3 }: { s: State; who: EmpireIx[]; y: number; zoom?: number; turn?: number; called?: number }) => <>{who.map((e, i) => {
  const r = s.empires[e]!.ruler, k = SIZE[r] * zoom;
  return <Piece key={e} n={`ruler-${r}-${i >= turn ? 'left' : 'right'}`} x={206 + (i - (who.length - 1) / 2) * 112} y={y - 79 * k} scale={k} cls={i >= called ? 'later' : ''} />;
})}</>;

const WAX = Array.from({ length: 28 }, (_, i) => { const a = i * Math.PI / 14, r = i % 2 ? 21 : 24.5; return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z';

export function Congress({ s, go }: { s: State; go: (c: Choice) => void }) {
  const [asked, setAsked] = useState(0);
  const list = useRef<HTMLDivElement>(null), who = order(s);
  useEffect(() => { list.current?.lastElementChild?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [asked]);
  return (
    <main class="congress" data-phase="congress" data-year={s.year} style={night}>
      <House shut wide cls="sign" over={<>
        <div class="delegates"><Group s={s} who={who} y={196} zoom={1.04} called={asked + 1} /></div>
        <div class="treaty">{who.map((e, i) => <svg key={e} viewBox="-29 -29 58 58" aria-hidden="true">{i < asked && (s.signatures[e]
          ? <g class="stamp"><path d={WAX} fill={COLOUR[s.empires[e]!.ruler]} /><circle r="16" fill="#fff3" /><path d="M-8 .5l5.6 6.8l10.8 -14" class="tick" /></g>
          : <path d="M-13 -13L13 13M13 -13L-13 13" class="cross stamp" />)}{i >= asked && <path d="M-22 17H22" class="blank" />}</svg>)}</div>
      </>} />
      <section class="panel" data-panel="congress"><header><b>{t('phase.congress')}</b></header>
        <div class="list" ref={list}><p>{t('congress.need')}</p>
          {asked === 0 && <p class="hint">{t('sheet.congress.rule', { need: CONGRESS.sign, each: CONGRESS.grievance, years: DRIFT.forgives })}</p>}
          {who.slice(0, asked).map((e) => <div key={e} class={`seal ${s.signatures[e] ? 'yes' : 'no'}`}><b>{rulerOf(s, e).plate}</b><span>{t(s.signatures[e] ? 'congress.signed' : 'congress.declined')}</span><q>{congressText(s, e)}</q><div><Points s={s} e={e} /></div></div>)}
        </div>
        {asked < 3
          ? <button class="main" data-go="sign" onClick={() => { effect(s.signatures[who[asked]!] ? 'quill' : 'crumple'); setAsked(asked + 1); }}>{asked === 0 ? t('next.firstSign') : t('next.sign', { ruler: rulerOf(s, who[asked]!).plate })}</button>
          : <button class="main" data-go="next" onClick={() => go({ t: 'next' })}>{t('next.congress')}</button>}
      </section>
    </main>
  );
}
