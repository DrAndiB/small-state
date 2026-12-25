import { useEffect, useRef, useState } from 'preact/hooks';
import { CONGRESS, DRIFT, LAMP } from '../../config/balance.ts';
import { chartersOffered, viewOf } from '../engine/index.ts';
import type { CharterId, Choice, EmpireIx, State } from '../engine/index.ts';
import { Advice } from './advice.tsx';
import { Congress } from './congress.tsx';
import { TextEditor } from './edit.tsx';
import { Menu } from './menu.tsx';
import { Over } from './over.tsx';
import { Alarm, CharterPanel, EnvoyPanel, MovePanel, neutralNote, NoteList, Points, Reasons, ReckoningPanel, roadGold } from './panels.tsx';
import { Sheet } from './sheet.tsx';
import { Start } from './start.tsx';
import { effect, hear, screen, startSound } from './sound.ts';
import { begin, choose, forget, load } from './store.ts';
import type { Session } from './store.ts';
import { Bulb, COLOUR, KINDS, lit, night, Portrait, Stage, warmUp } from './stage.tsx';
import { landOf, ruler, t } from './text.ts';

export function App() {
  const [session, setSession] = useState<Session | null>(() => load());
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState<'menu' | 'texts' | null>(null);
  const [, redraw] = useState(0);
  useEffect(() => { warmUp(); startSound(); }, []);
  const before = useRef<Session | null>(null);
  useEffect(() => { // one new choice in the same round is heard as a deed; everything else is a change of screen
    const was = before.current, now = playing ? session : null; before.current = now;
    if (was && now && was.startedAt === now.startedAt && now.choices.length === was.choices.length + 1) hear(was.state, now.choices.at(-1)![0], now.state);
    else screen(now?.state ?? null);
  }, [session, playing]);
  const go = (c: Choice): void => setSession((now) => choose(now!, c));
  const menu = (): void => setOpen('menu');
  const leave = (): void => { setPlaying(false); setOpen(null); };
  const inRound = playing && session !== null && session.state.phase !== 'over';
  return <>
    {!session || !playing
      ? <Start saved={session && session.state.phase !== 'over' ? session : null} onMenu={menu} onResume={() => setPlaying(true)} onNew={(r) => { effect('knocks'); setSession(begin(r, seedFromAddress())); setPlaying(true); }} />
      : session.state.phase === 'over'
        ? <Over s={session.state} onAgain={() => { forget(); setSession(null); setPlaying(false); }} />
        : <Round s={session.state} go={go} onMenu={menu} />}
    {open === 'menu' && <Menu onClose={() => setOpen(null)} onLeave={inRound ? leave : undefined} onTexts={() => setOpen('texts')} />}
    {open === 'texts' && <TextEditor onChange={() => redraw((n) => n + 1)} onClose={() => setOpen(null)} />}
  </>;
}

/** ?seed=5 repeats a round while developing */
function seedFromAddress(): number | undefined {
  const n = Number(new URLSearchParams(location.search).get('seed'));
  return n > 0 ? n : undefined;
}

function Round({ s, go, onMenu }: { s: State; go: (c: Choice) => void; onMenu: () => void }) {
  const view = viewOf(s);
  const [open, setOpen] = useState<EmpireIx | 'promises' | null>(null);
  if (s.phase === 'congress') return <Congress s={s} go={go} />;
  return (
    <main class="round" data-phase={s.phase} data-year={s.year} style={night}>
      <Stage s={s} view={view} onPick={setOpen}>
        <div class="bar">
          <button class="year" data-go="menu" aria-label={`${t('bar.year', { year: s.year, years: s.rules.years })}. ${t('bar.menu')}`} onClick={onMenu}>{t('bar.year', { year: s.year, years: s.rules.years })}<small>{t(`standing.${s.standing}`)} ☰</small></button>
          <span>{s.gold}<small>{t('bar.gold')}</small></span>
          <span class={s.trust < LAMP.trust ? 'low' : ''}>{s.trust}<small>{t('bar.trust')}</small></span>
          <span>{s.secrets.length}<small>{t('bar.secrets')}</small></span>
          <button onClick={() => setOpen('promises')}>{s.pledges.length}<small>{t('bar.promises')}</small></button>
        </div>
      </Stage>
      <Advice s={s} />
      {s.phase === 'news' && <section class="panel" data-panel="news"><header><b>{t('phase.news')}</b></header><div class="list"><NoteList s={s} notes={s.notes} /></div>
        <button class="main" data-go="next" onClick={() => go({ t: 'next' })}>{t(chartersOffered(s) ? 'next.rise' : 'next.news')}</button></section>}
      {(s.phase === 'envoys' || s.phase === 'move' || (s.phase === 'reckoning' && s.empires.some((e) => e.armed > 0))) && <Alarm s={s} open={setOpen} />}
      {s.phase === 'charter' && <CharterPanel s={s} onPick={(c: CharterId) => go({ t: 'charter', c })} />}
      {s.phase === 'envoys' && <EnvoyPanel s={s} go={go} />}
      {s.phase === 'move' && <MovePanel key={`${s.year}`} s={s} go={go} />}
      {s.phase === 'reckoning' && <ReckoningPanel s={s} go={go} />}
      {open === 'promises' && <Sheet onClose={() => setOpen(null)}><h2>{t('bar.promises')}</h2>
        {s.pledges.length === 0 && <p>{t('promise.none')}</p>}
        {s.pledges.map((p, i) => <p key={i}>{t(`promise.${p.kind}`, { land: landOf(s, p.to), rival: p.target === undefined ? '' : landOf(s, p.target), n: p.until })}</p>)}
        {neutralNote(s) && <p>{neutralNote(s)}</p>}
        <h2>{t('bar.secrets')}</h2>{s.secrets.length === 0 && <p>{t('secret.none')}</p>}{s.secrets.map((x) => <p key={x.id}>{t('secret.about', { land: landOf(s, x.about) })}</p>)}
      </Sheet>}
      {typeof open === 'number' && <EmpireSheet s={s} e={open} onClose={() => setOpen(null)} />}
    </main>
  );
}

function EmpireSheet({ s, e, onClose }: { s: State; e: EmpireIx; onClose: () => void }) {
  const v = viewOf(s)[e]!, r = ruler(v.ruler);
  const known = s.rules.preview !== 'none';
  return (
    <Sheet onClose={onClose} colour={COLOUR[v.ruler]}>
      <div class="face"><div><h2>{t('envoy.from', { ruler: r.name, land: r.land })}</h2><p>{r.character}</p></div><Portrait r={v.ruler} w={104} zoom={1.1} /></div>
      <p>{r.how}</p><p><b>{t('sheet.tell')}:</b> {r.tell}</p>
      <p class={v.agenda ? 'agenda' : 'hint'}>{t(v.agenda ? `agenda.${v.agenda}` : 'agenda.unknown', { rival: v.agendaTarget === null ? '' : landOf(s, v.agendaTarget) })}</p>
      {v.armed && <p class="warn">{t('sheet.armed')}</p>}
      <div class="lamps">{KINDS.map((k) => {
        const state = lit(v.lamps, v.flicker, k);
        return <div key={k}><Bulb kind={k} state={state} /><p><b>{t(`lamp.${k}`)}: {t(`lamp.${state}`)}</b><br />{t(`lamp.${k}.rule`)}{k === 'unstopped' && neutralNote(s) && ` ${neutralNote(s)}`}</p></div>;
      })}</div>
      {known && <p>{t('sheet.appetite')} {s.rules.preview === 'exact' ? '' : '≈ '}{v.appetite} · {t('sheet.strength')} {s.rules.preview === 'exact' ? '' : '≈ '}{v.strength}</p>}
      {!v.road && <p class="warn">{t(v.roadClosedBy === null ? 'sheet.noRoad' : 'sheet.noRoadBy', { who: v.roadClosedBy === null ? '' : landOf(s, v.roadClosedBy), land: r.land, n: roadGold(s) })}</p>}
      <p>{[v.road && t('sheet.road'), v.married && t('sheet.married'), s.empires[e]!.doctor && t('sheet.doctor'), v.debt > 0 && t('sheet.debt', { n: v.debt }), v.grievance > 0 && t('sheet.grievance', { n: v.grievance }), v.guaranteeUntil >= s.year && t('sheet.guarantee', { n: v.guaranteeUntil })].filter(Boolean).join(' · ')}</p>
      <b>{t(v.signs === null ? 'sheet.congress' : v.signs ? 'sheet.signs' : 'sheet.signsNot')}</b><p class="hint">{t('sheet.congress.rule', { need: CONGRESS.sign, each: CONGRESS.grievance, years: DRIFT.forgives })}</p>
      {s.rules.preview === 'exact' && <Points s={s} e={e} />}
      <b>{t('sheet.why')}</b><Reasons s={s} who={e} what="appetite" /><Reasons s={s} who={e} what="strength" />
    </Sheet>
  );
}
