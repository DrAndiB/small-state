import { useEffect, useMemo, useState } from 'preact/hooks';
import { CONGRESS, DIFFICULTY, DRIFT, LENGTHS } from '../../config/balance.ts';
import { allLit, EMPIRES, guaranteeFlaw, viewOf } from '../engine/index.ts';
import type { Choice, Difficulty, EmpireIx, RulerId, State } from '../engine/index.ts';
import { begin, choose, forget, load, logs } from './store.ts';
import type { Session } from './store.ts';
import { Bulb, COLOUR, House, KINDS, lit, picture, Piece, Portrait, Stage, warmUp } from './stage.tsx';
import { Alarm, EnvoyPanel, MovePanel, NoteList, Points, Reasons, ReckoningPanel, roadGold } from './panels.tsx';
import { landOf, reason, ruler, rulerOf, t } from './text.ts';

export function App() {
  const [session, setSession] = useState<Session | null>(() => load());
  const [playing, setPlaying] = useState(false);
  useEffect(warmUp, []);
  if (!session || !playing) return (
    <Start saved={session && session.state.phase !== 'over' ? session : null} onResume={() => setPlaying(true)}
      onNew={(d, y) => { setSession(begin(d, y, seedFromAddress())); setPlaying(true); }} />
  );
  const go = (c: Choice): void => setSession((now) => choose(now!, c));
  return session.state.phase === 'over'
    ? <Over s={session.state} onAgain={() => { forget(); setSession(null); setPlaying(false); }} />
    : <Round s={session.state} go={go} />;
}

/** the wall behind everything below the stage */
const night = { backgroundImage: `url(${picture('backstage')})` };

/** ?seed=5 repeats a round while developing */
function seedFromAddress(): number | undefined {
  const n = Number(new URLSearchParams(location.search).get('seed'));
  return n > 0 ? n : undefined;
}

function Start({ saved, onResume, onNew }: { saved: Session | null; onResume: () => void; onNew: (d: Difficulty, years: number) => void }) {
  const [d, setD] = useState<Difficulty>('normal');
  const [years, setYears] = useState(12);
  const [sure, setSure] = useState(false);
  const [exported, setExported] = useState(false);
  const past = useMemo(logs, []);
  const send = async (): Promise<void> => {
    const text = JSON.stringify(past);
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { Share } = await import('@capacitor/share');
      await Share.share({ title: t('title'), text }).catch(() => undefined);
    } else { await navigator.clipboard.writeText(text); setExported(true); }
  };
  return (
    <main class="start" style={night}>
      <House shut wide cls="sign" over={<div class="board"><h1>{t('title')}</h1><p>{t('subtitle')}</p></div>} />
      <div class="body">
      <div class="box"><b>{t('rules.title')}</b><p>{t('rules.text')}</p>
        <div class="legend">{KINDS.map((k) => <span key={k}><Bulb kind={k} state="on" />{t(`lamp.${k}`)}</span>)}</div>
      </div>
      <div class="grow" />
      <label>{t('start.difficulty')}</label>
      <div class="row three">{(Object.keys(DIFFICULTY) as Difficulty[]).map((k) => <button key={k} class={d === k ? 'chosen' : ''} data-difficulty={k} onClick={() => setD(k)}>{t(`difficulty.${k}`)}</button>)}</div>
      <p class="hint">{t(`difficulty.${d}.text`)}</p>
      <label>{t('start.length')}</label>
      <div class="row three">{LENGTHS.map((n) => <button key={n} class={years === n ? 'chosen' : ''} data-years={n} onClick={() => setYears(n)}>{t('start.years', { n })}<small>{t('start.minutes', { n: n * 2 })}</small></button>)}</div>
      {saved && <button class="main" data-go="resume" onClick={onResume}>{t('start.resume', { year: saved.state.year, years: saved.state.rules.years })}</button>}
      <button class={saved ? '' : 'main'} data-go="new" onClick={() => { if (saved && !sure) setSure(true); else onNew(d, years); }}>{saved && sure ? t('start.replace') : t('start.new')}</button>
      {past.length > 0 && <div class="past">
        <b>{t('start.logs')}: {past.length}</b>
        <button class="quiet" onClick={() => void send()}>{exported ? t('start.exported') : t('start.export')}</button>
      </div>}
      </div>
    </main>
  );
}

function Round({ s, go }: { s: State; go: (c: Choice) => void }) {
  const view = viewOf(s);
  const [open, setOpen] = useState<EmpireIx | 'promises' | null>(null);
  return (
    <main class="round" data-phase={s.phase} data-year={s.year} style={night}>
      <Stage s={s} view={view} onPick={setOpen}>
        <div class="bar">
          <span class="year">{t('bar.year', { year: s.year, years: s.rules.years })}</span>
          <span>{s.gold}<small>{t('bar.gold')}</small></span>
          <span class={s.trust < 30 ? 'low' : ''}>{s.trust}<small>{t('bar.trust')}</small></span>
          <span>{s.secrets.length}<small>{t('bar.secrets')}</small></span>
          <button onClick={() => setOpen('promises')}>{s.pledges.length}<small>{t('bar.promises')}</small></button>
        </div>
      </Stage>
      {s.phase === 'news' && <section class="panel" data-panel="news"><header><b>{t('phase.news')}</b></header><div class="list"><NoteList s={s} notes={s.notes} /></div>
        <button class="main" data-go="next" onClick={() => go({ t: 'next' })}>{t('next.news')}</button></section>}
      {(s.phase === 'envoys' || s.phase === 'move' || (s.phase === 'reckoning' && s.empires.some((e) => e.armed > 0))) && <Alarm s={s} open={setOpen} />}
      {s.phase === 'envoys' && <EnvoyPanel s={s} go={go} />}
      {s.phase === 'move' && <MovePanel key={`${s.year}`} s={s} go={go} />}
      {s.phase === 'reckoning' && <ReckoningPanel s={s} go={go} />}
      {s.phase === 'congress' && <section class="panel" data-panel="congress"><header><b>{t('phase.congress')}</b></header>
        <div class="list"><p>{t('congress.need')}</p>{EMPIRES.map((e) => (
          <div key={e} class={`seal ${s.signatures[e] ? 'yes' : 'no'}`}><b>{rulerOf(s, e).name}</b><span>{t(s.signatures[e] ? 'congress.signed' : 'congress.declined')}</span><div><Points s={s} e={e} /></div></div>
        ))}</div>
        <button class="main" data-go="next" onClick={() => go({ t: 'next' })}>{t('next.congress')}</button></section>}
      {open === 'promises' && <Sheet onClose={() => setOpen(null)}><h2>{t('bar.promises')}</h2>
        {s.pledges.length === 0 && <p>{t('promise.none')}</p>}
        {s.pledges.map((p, i) => <p key={i}>{t(`promise.${p.kind}`, { land: landOf(s, p.to), rival: p.target === undefined ? '' : landOf(s, p.target), n: p.until })}</p>)}
        <h2>{t('bar.secrets')}</h2>{s.secrets.map((x) => <p key={x.id}>{t('secret.about', { land: landOf(s, x.about) })}</p>)}
      </Sheet>}
      {typeof open === 'number' && <EmpireSheet s={s} e={open} onClose={() => setOpen(null)} />}
    </main>
  );
}

function Sheet({ children, onClose, colour }: { children: preact.ComponentChildren; onClose: () => void; colour?: string }) {
  return <div class="veil" onClick={onClose}><div class="sheet" style={{ '--c': colour }} onClick={(ev) => ev.stopPropagation()}>{children}<button class="main" data-go="close" onClick={onClose}>{t('sheet.close')}</button></div></div>;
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
        return <div key={k}><Bulb kind={k} state={state} /><p><b>{t(`lamp.${k}`)}: {t(`lamp.${state}`)}</b><br />{t(`lamp.${k}.rule`)}</p></div>;
      })}</div>
      {known && <p>{t('sheet.appetite')} {s.rules.preview === 'exact' ? '' : '≈ '}{v.appetite} · {t('sheet.strength')} {s.rules.preview === 'exact' ? '' : '≈ '}{v.strength}</p>}
      {!v.road && <p class="warn">{t(v.roadClosedBy === null ? 'sheet.noRoad' : 'sheet.noRoadBy', { who: v.roadClosedBy === null ? '' : landOf(s, v.roadClosedBy), land: r.land, n: roadGold(s) })}</p>}
      <p>{[v.road && t('sheet.road'), v.married && t('sheet.married'), v.debt > 0 && t('sheet.debt', { n: v.debt }), v.grievance > 0 && t('sheet.grievance', { n: v.grievance }), v.guaranteeUntil >= s.year && t('sheet.guarantee', { n: v.guaranteeUntil })].filter(Boolean).join(' · ')}</p>
      <b>{t(v.signs === null ? 'sheet.congress' : v.signs ? 'sheet.signs' : 'sheet.signsNot')}</b><p class="hint">{t('sheet.congress.rule', { need: CONGRESS.sign, each: CONGRESS.grievance, years: DRIFT.forgives })}</p>
      {s.rules.preview === 'exact' && <Points s={s} e={e} />}
      <b>{t('sheet.why')}</b><Reasons s={s} who={e} what="appetite" /><Reasons s={s} who={e} what="strength" />
    </Sheet>
  );
}

/** The three lamps of the invader, each with its cause, and what made it hungry over the round. */
function WhyLost({ s, e }: { s: State; e: EmpireIx }) {
  const emp = s.empires[e]!;
  const others = EMPIRES.filter((o) => o !== e);
  const flawed = others.find((o) => guaranteeFlaw(s, o));
  const total: Record<string, number> = {};
  for (const y of s.history) for (const [why, d] of Object.entries(y.why?.[e] ?? {})) total[why] = (total[why] ?? 0) + d;
  const top = Object.entries(total).filter(([, d]) => d > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
  let since = s.history.length - 1;
  while (since > 0 && allLit(s.history[since - 1]!.lamps[e]!)) since--;
  const first = s.history[since]!, before = s.history[since - 1];
  const last = KINDS.filter((k) => before && !before.lamps[e]![k]);
  return <div class="box">
    <b>{t('lost.title', { land: landOf(s, e) })}</b>
    <ul>
      <li>{t('lost.wants', { n: emp.appetite })}</li>
      <li>{t('lost.free', { n: emp.strength })}</li>
      <li>{flawed === undefined ? t('lost.unstopped') : t(`lost.flaw.${guaranteeFlaw(s, flawed)}`, { land: landOf(s, flawed) })}</li>
    </ul>
    {last.length > 0 && <p>{t('lost.last', { lamp: last.map((k) => `“${t(`lamp.${k}`)}”`).join(', '), n: first.year })}</p>}
    {top.length > 0 && <><p>{t('lost.hungry')}</p><div class="chips">{top.map(([why, d]) => <span key={why} class="chip bad">+{d} {reason(why)}</span>)}</div></>}
  </div>;
}

/** Who comes before the curtain: those who signed, those who turned away, or the one who stays for good. */
function Bow({ s }: { s: State }) {
  const who = s.annexedBy !== null ? [s.annexedBy] : EMPIRES.filter((e) => !!s.signatures[e] === (s.outcome === 'independent'));
  const size: Record<RulerId, number> = { ottoline: 0.84, radomir: 0.88, casimir: 1.02, florian: 0.96 };
  return <div class="bow">{who.map((e, i) => {
    const r = s.empires[e]!.ruler, k = size[r] * (who.length === 1 ? 1.12 : 1), left = s.outcome === 'protectorate' ? i === 0 : i === 2;
    return <Piece key={e} n={`ruler-${r}-${left ? 'left' : 'right'}`} x={206 + (i - (who.length - 1) / 2) * 112} y={262 - 79 * k} scale={k} />;
  })}</div>;
}

function Over({ s, onAgain }: { s: State; onAgain: () => void }) {
  const land = s.annexedBy === null ? '' : landOf(s, s.annexedBy);
  return (
    <main class="over" data-phase="over" data-outcome={s.outcome} style={night}>
      <House shut wide cls="sign" over={<><Bow s={s} /><div class="board"><h1>{t(`over.${s.outcome}`, { land })}</h1></div></>} />
      <div class="body">
      <div class="box"><p>{t(`over.${s.outcome}.text`, { land, n: s.year })}</p></div>
      {s.annexedBy !== null && <WhyLost s={s} e={s.annexedBy} />}
      {s.outcome === 'protectorate' && <div class="box"><b>{t('lost.signatures')}</b>{EMPIRES.filter((e) => !s.signatures[e]).map((e) => <div key={e} class="unsigned"><i>{rulerOf(s, e).name}</i><Points s={s} e={e} /></div>)}</div>}
      <h2>{t('over.timeline')}</h2>
      <div class="timeline"><div class="lands"><span />{EMPIRES.map((e) => <b key={e}>{landOf(s, e)}</b>)}<span /></div>
      {s.history.map((y) => (
        <div key={y.year} class="line"><b>{y.year}</b>
          {y.lamps.map((l, e) => <svg key={e} viewBox="0 0 44 14" class={allLit(l) ? 'all' : ''}>{KINDS.map((k, i) => <circle key={k} cx={8 + i * 14} cy="7" r="5" class={l[k] ? 'dot on' : 'dot'} />)}</svg>)}
          <span>{y.actions.length ? y.actions.map((a) => (a.a === 'build' ? t(`building.${a.b}`) : t(`action.${a.a}`))).join(', ') : t('over.quietYear')}</span>
        </div>
      ))}</div>
      <button class="main" data-go="again" onClick={onAgain}>{t('over.again')}</button>
      </div>
    </main>
  );
}
