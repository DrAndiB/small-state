import { allLit, EMPIRES, guaranteeFlaw } from '../engine/index.ts';
import type { EmpireIx, State } from '../engine/index.ts';
import { Group } from './congress.tsx';
import { verdict } from './historian.ts';
import { Points } from './panels.tsx';
import { House, KINDS, night, Piece } from './stage.tsx';
import { landOf, reason, rulerOf, t } from './text.ts';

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

/** Every year in one line: the lamps, what you did, and what happened to you. */
function Timeline({ s }: { s: State }) {
  let standing = 0;
  return <div class="timeline"><div class="lands"><span />{EMPIRES.map((e) => <b key={e}>{landOf(s, e)}</b>)}<span /></div>
    {s.history.map((y, i) => {
      const lit = EMPIRES.filter((e) => allLit(y.lamps[e]!));
      return <div key={y.year} class="line"><b>{y.year}</b>
        {y.lamps.map((l, e) => <svg key={e} viewBox="0 0 44 14" class={allLit(l) ? 'all' : ''} aria-label={lit.includes(e as EmpireIx) ? t('over.danger', { land: landOf(s, e as EmpireIx) }) : undefined}>{KINDS.map((k, n) => <circle key={k} cx={8 + n * 14} cy="7" r="5" class={l[k] ? 'dot on' : 'dot'} />)}</svg>)}
        <span>{y.charter && <em>{t('over.rose', { standing: t(`standing.${++standing}`), charter: t(`charter.${y.charter}`) })}</em>}
          {y.actions.length ? y.actions.map((a) => (a.a === 'build' ? t(`building.${a.b}`) : t(`action.${a.a}`))).join(', ') : t('over.quietYear')}
          {y.war && String(s.history[i - 1]?.war) !== String(y.war) && <em class="war">{t('over.war', { a: landOf(s, y.war[0]), b: landOf(s, y.war[1]) })}</em>}
          {y.events.includes('invasion.siege') && <em class="war">{t('over.siege')}</em>}</span>
      </div>;
    })}</div>;
}

export function Over({ s, onAgain }: { s: State; onAgain: () => void }) {
  const land = s.annexedBy === null ? '' : landOf(s, s.annexedBy), said = verdict(s);
  // before the curtain: those who signed, those who turned away, or the one who stays for good
  const who = s.annexedBy !== null ? [s.annexedBy] : EMPIRES.filter((e) => !!s.signatures[e] === (s.outcome === 'independent'));
  return (
    <main class="over" data-phase="over" data-outcome={s.outcome} style={night}>
      <House shut wide cls="sign" over={<><div class="bow"><Group s={s} who={who} y={262} zoom={who.length === 1 ? 1.12 : 1} turn={s.outcome === 'protectorate' ? 0 : 2} /></div><div class="board"><h1>{t(`over.${s.outcome}`, { land })}</h1></div></>} />
      <div class="body">
        <div class="box historian"><div class="portrait"><Piece n="person-historian" x={40} y={14} scale={0.82} /></div><b>{t('over.verdict')}</b><p>{said.text.join(' ')}</p><cite>{said.by}</cite></div>
        {s.annexedBy !== null && <WhyLost s={s} e={s.annexedBy} />}
        {s.outcome === 'protectorate' && <div class="box"><b>{t('lost.signatures')}</b>{EMPIRES.filter((e) => !s.signatures[e]).map((e) => <div key={e} class="unsigned"><i>{rulerOf(s, e).name}</i><Points s={s} e={e} /></div>)}</div>}
        <h2>{t('over.timeline')}</h2>
        <Timeline s={s} />
        <button class="main" data-go="again" onClick={onAgain}>{t('over.again')}</button>
      </div>
    </main>
  );
}
