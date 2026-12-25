import { useState } from 'preact/hooks';
import { ACTION, CONGRESS, INCOME, PROMISE, RULER } from '../../config/balance.ts';
import {
  allActions, answerBlocked, blocked, brokenBy, chartersOffered, congressPoints, costOf, danger, discoveryChance, EMPIRES, envoyBreaks, has, isOffer, PAIRS, previewOf,
} from '../engine/index.ts';
import type { Action, Answer, Change, CharterId, Choice, EmpireIx, Envoy, Note, Pledge, State } from '../engine/index.ts';
import { Pic, Portrait } from './stage.tsx';
import { envoyText, goldIn, landOf, noteText, reason, rulerOf, t } from './text.ts';

type Go = (c: Choice) => void;
const arrow = (d: number): string => (d > 0 ? '▲' : '▼');
const minus = (d: number): string => (d < 0 ? `−${-d}` : `${d}`);
const signed = (d: number): string => (d > 0 ? `+${d}` : minus(d));

/** what one open road brings in a year */
export const roadGold = (s: State): number => INCOME.road + (has(s, 'warehouse') ? INCOME.warehouse : 0);

/** What a choice would do, as far as this difficulty lets you see it. */
function Effects({ s, c }: { s: State; c: Choice }) {
  const mode = s.rules.preview;
  if (mode === 'none') return null;
  const p = previewOf(s, c);
  const exact = mode === 'exact';
  const chips: { text: string; tone: 'good' | 'bad' | 'plain' }[] = [];
  const put = (d: number, label: string, goodWhenUp: boolean): void => {
    if (d) chips.push({ text: `${exact ? signed(d) : arrow(d)} ${label}`, tone: d > 0 === goodWhenUp ? 'good' : 'bad' });
  };
  for (const e of EMPIRES) {
    put(p.empires[e]!.appetite, `${landOf(s, e)}: ${t('effect.appetite')}`, false);
    if (p.empires[e]!.strength) chips.push({ text: `${exact ? signed(p.empires[e]!.strength) : arrow(p.empires[e]!.strength)} ${landOf(s, e)}: ${t('effect.strength')}`, tone: 'plain' });
    if (exact) for (const k of p.empires[e]!.changed) {
      const on = p.empires[e]!.lamps[k];
      chips.push({ text: `${landOf(s, e)}: ${t(on ? 'effect.lampOn' : 'effect.lampOff', { lamp: `“${t(`lamp.${k}`)}”` })}`, tone: on ? 'bad' : 'good' });
    }
  }
  for (const r of p.roads) chips.push({ text: t(r.open ? 'effect.roadOpen' : 'effect.roadClosed', { land: landOf(s, r.e), n: roadGold(s) }), tone: r.open ? 'good' : 'bad' });
  PAIRS.forEach(([a, b], i) => {
    const d = p.tension[i]!;
    if (d) chips.push({ text: `${exact ? signed(d) : arrow(d)} ${t('effect.tension', { a: landOf(s, a), b: landOf(s, b) })}`, tone: 'plain' });
  });
  put(p.trust, t('effect.trust'), true);
  for (const e of p.grievances) chips.push({ text: t('effect.grievance', { land: landOf(s, e) }), tone: 'bad' });
  return <div class="chips">{chips.map((x) => <span key={x.text} class={`chip ${x.tone}`}>{x.text}</span>)}</div>;
}

const Breaks = ({ s, list }: { s: State; list: Pledge[] }) => (
  <>{list.map((p) => <p key={`${p.kind}${p.to}`} class="warn">{t('move.breaks', { land: landOf(s, p.to) })}</p>)}</>
);

export function NoteList({ s, notes }: { s: State; notes: Note[] }) {
  return (
    <ul class="notes">
      {notes.map((n, i) => (
        <li key={i} class={/^(invasion\.(ann|sie)|found|promise\.broken|war\.starts)/.test(n.key) ? 'loud' : ''}>
          {noteText(s, n)}
          {n.key === 'did.gather' && <small>{t(`agenda.${n.what}`, { rival: n.f === undefined ? '' : landOf(s, n.f) })}</small>}
        </li>
      ))}
    </ul>
  );
}

const deal = (s: State, v: Envoy): string => t(v.kind === 'offerTrade' && !s.empires[v.from]!.road ? 'deal.offerTrade.closed' : `deal.${v.kind}`, {
  n: v.kind === 'closeRoad' ? roadGold(s) : goldIn(v), land: landOf(s, v.from), rival: v.target === undefined ? '' : landOf(s, v.target),
  years: v.kind === 'subsidy' ? PROMISE.noGuarantee : v.kind in PROMISE ? PROMISE[v.kind as 'lowTolls'] : '',
});

export function EnvoyPanel({ s, go }: { s: State; go: Go }) {
  const [picked, setPicked] = useState<Answer | null>(null);
  const i = s.envoys.findIndex((v) => !v.answer);
  const v = s.envoys[i];
  if (!v) return null;
  const offer = isOffer(v.kind);
  const answers: Answer[] = ['refuse', 'stall', 'accept'];
  const why = answers.map((a) => answerBlocked(s, v, a));
  return (
    <section class="panel envoy" data-panel="envoy">
      <header><b>{t('envoy.from', { ruler: rulerOf(s, v.from).name, land: landOf(s, v.from) })}</b><span>{t('envoy.count', { i: i + 1 })}</span></header>
      <div class="speech"><Portrait r={s.empires[v.from]!.ruler} /><div class="bubble"><blockquote>{envoyText(s, v)}</blockquote><p class="deal">{deal(s, v)}</p></div></div>
      <div class="detail">
        {picked === null ? <p class="hint">{v.returned ? t('envoy.returned') : t(offer ? 'envoy.stallOffer' : 'envoy.stallHint')}</p> : <>
          <Effects s={s} c={{ t: 'envoy', i, answer: picked }} />
          {picked === 'accept' && <Breaks s={s} list={envoyBreaks(s, v)} />}
        </>}
        {why[2] && <p class="hint">{t('answer.accept')}: {t(`block.${why[2]}`)}</p>}
      </div>
      <div class="row three">
        {answers.map((a, k) => (
          <button key={a} disabled={!!why[k]} class={picked === a ? 'chosen' : ''} data-answer={a}
            onClick={() => { if (picked === a || s.rules.preview === 'none') { setPicked(null); go({ t: 'envoy', i, answer: a }); } else setPicked(a); }}>
            {picked === a ? `✓ ${t(`answer.${a}`)}` : t(`answer.${a}`)}
          </button>
        ))}
      </div>
    </section>
  );
}

const TABS: Record<string, Action['a'][]> = {
  diplomacy: ['neutrality', 'doctorate', 'gift', 'guarantee', 'marriage', 'lend'],
  intrigue: ['post', 'gather', 'sell', 'blackmail', 'forge', 'rebels'],
  valley: ['fair', 'tolls', 'build'],
};
/** what only a charter allows; not shown before */
const RIGHT: Partial<Record<Action['a'], CharterId>> = { fair: 'fair', post: 'post', doctorate: 'university', neutrality: 'neutrality' };
/** the numbers a text may mention */
const facts = (s: State): Record<string, string | number> => {
  const need = s.empires.map((e) => RULER[e.ruler].guaranteeTrust);
  return { need: `${Math.min(...need)}–${Math.max(...need)}`, points: CONGRESS.doctor, trust: ACTION.neutrality.trust, years: ACTION.neutrality.years, cost: ACTION.fair.perRoad };
};
const RISK: Partial<Record<Action['a'], number>> = {
  gather: ACTION.gather.found, sell: ACTION.sell.found, forge: ACTION.forge.found, rebels: ACTION.rebels.found, lend: ACTION.lend.found, post: ACTION.post.found,
};

/** the picture beside an option: the building, or the face of the court it is about */
function Face({ s, a }: { s: State; a: Action }) {
  if (a.a === 'tolls' || a.a === 'fair' || a.a === 'post' || a.a === 'neutrality') return <Pic n={`prop-${a.a}`} />;
  if (a.a === 'build') return <Pic n={`plot-${a.b === 'fortress' && s.fortress > 0 ? 'fortress2' : a.b}`} colour="#4c9150" />;
  const e = a.a === 'sell' || a.a === 'blackmail' ? s.secrets.find((x) => x.id === a.secret)!.about : a.a === 'forge' ? a.from : a.e;
  return <Pic r={s.empires[e]!.ruler} />;
}
function label(s: State, a: Action): string {
  switch (a.a) {
    case 'sell': { const card = s.secrets.find((x) => x.id === a.secret)!; return t('sell.to', { land: landOf(s, card.about), rival: landOf(s, a.to) }); }
    case 'blackmail': return landOf(s, s.secrets.find((x) => x.id === a.secret)!.about);
    case 'forge': return t('forge.to', { land: landOf(s, a.from), rival: landOf(s, a.to) });
    case 'tolls': return t(`tolls.${a.level}`);
    case 'build': return a.b === 'fortress' ? t('building.fortress.level', { n: s.fortress + 1 }) : t(`building.${a.b}`);
    case 'fair': case 'post': case 'neutrality': return t(`action.${a.a}.go`);
    default: return landOf(s, a.e);
  }
}
const sameKind = (s: State, list: Action[]): Action[] => { // two cards about the same court are one option
  const seen = new Set<string>(), about = (id: number): EmpireIx => s.secrets.find((x) => x.id === id)!.about;
  return list.filter((a) => { const k = JSON.stringify('secret' in a ? { ...a, secret: about(a.secret) } : a); if (seen.has(k)) return false; seen.add(k); return true; });
};

export function MovePanel({ s, go }: { s: State; go: Go }) {
  const [tab, setTab] = useState('diplomacy');
  const [kind, setKind] = useState<Action['a'] | null>(null);
  const [pick, setPick] = useState<Action | null>(null);
  const all = allActions(s);
  const of = (k: Action['a']): Action[] => sameKind(s, all.filter((a) => a.a === k));
  const back = (): void => { if (pick) setPick(null); else setKind(null); };
  const left = <span>{s.actionsLeft === 1 ? t('move.leftOne') : t('move.left', { n: s.actionsLeft })}</span>;

  if (!kind) return (
    <section class="panel move" data-panel="move">
      <header><b>{t('phase.move')}</b>{left}</header>
      <nav class="tabs">{Object.keys(TABS).map((k) => <button key={k} class={tab === k ? 'chosen' : ''} data-tab={k} onClick={() => setTab(k)}>{t(`tab.${k}`)}</button>)}</nav>
      <div class="list" key={tab}>
        {TABS[tab]!.filter((k) => !RIGHT[k] || s.charters.includes(RIGHT[k])).map((k) => {
          const options = of(k);
          const reasons = options.map((a) => blocked(s, a));
          // one reason for all is said here; if the courts have different ones, the list opens and shows each
          const same = reasons.every((r) => r === reasons[0]) && !['wants', 'offended', 'distrust'].includes(reasons[0]!);
          const none = options.length === 0 ? 'secret' : same ? reasons[0]! : null;
          const cost = k === 'build' || !options[0] ? 0 : costOf(s, options[0]);
          return (
            <button key={k} class={`item ${cost > 0 ? 'priced' : ''}`} disabled={!!none} data-action={k} onClick={() => { setKind(k); if (options.length === 1 && RIGHT[k]) setPick(options[0]!); }}>
              <Pic n={`prop-${k}`} /><div class="text"><b>{t(`action.${k}`)}</b>
              <small>{none ? t(`block.${none}`) : t(`action.${k}.text`, facts(s))}</small></div>{cost > 0 && <i>{cost}</i>}
            </button>
          );
        })}
      </div>
      <button class="main" data-go="pass" onClick={() => go({ t: 'pass' })}>{t('move.end')}</button>
    </section>
  );

  const risk = RISK[kind];
  return (
    <section class="panel move" data-panel="target">
      <header><b>{t(`action.${kind}`)}</b>{left}</header>
      <div class="list" key={kind}>
        {of(kind).map((a) => {
          const no = blocked(s, a);
          const on = pick !== null && JSON.stringify(pick) === JSON.stringify(a);
          const cost = costOf(s, a);
          return (
            <button key={JSON.stringify(a)} class={`item ${on ? 'chosen' : ''} ${cost > 0 ? 'priced' : ''}`} disabled={!!no} data-option={JSON.stringify(a)} onClick={() => setPick(a)}>
              <Face s={s} a={a} /><div class="text"><b>{label(s, a)}</b>
              {a.a === 'build' && <small>{t(`building.${a.b}.text`)}</small>}
              {(a.a === 'fair' || a.a === 'post' || a.a === 'neutrality') && <small>{t(`action.${a.a}.text`, facts(s))}</small>}
              {no && <small>{t(`block.${no}`)}</small>}
              {a.a === 'guarantee' && (!no || no === 'distrust') && <small>{t('guarantee.from', { n: RULER[s.empires[a.e]!.ruler].guaranteeTrust })}</small>}
              {on && <>
                <Effects s={s} c={{ t: 'act', action: a }} />
                {a.a === 'build' && a.b === 'fortress' && <Breaks s={s} list={brokenBy(s, { kind: 'noFortress' })} />}
                {a.a === 'tolls' && a.level > 0 && <Breaks s={s} list={brokenBy(s, { kind: 'lowTolls' })} />}
                {a.a === 'guarantee' && <Breaks s={s} list={brokenBy(s, { kind: 'noGuarantee', target: a.e })} />}
                {risk !== undefined && !(a.a === 'lend' && !(s.war && (s.war.a === a.e || s.war.b === a.e))) && (
                  <p class="hint">{s.rules.preview === 'exact' ? t('move.risk', { n: Math.round(100 * discoveryChance(s, risk, a.a === 'forge')) }) : t('move.riskVague')}</p>
                )}
              </>}</div>{cost > 0 && <i>{cost}</i>}
            </button>
          );
        })}
      </div>
      <div class="row two">
        <button onClick={back}>{t('move.back')}</button>
        <button class="main" disabled={!pick} data-go="do" onClick={() => { if (pick) { go({ t: 'act', action: pick }); setPick(null); setKind(null); } }}>{t('move.do')}</button>
      </div>
    </section>
  );
}

/** How long your neutrality lasts, or why it does not count this year. */
export function neutralNote(s: State): string {
  if (!s.neutralIn || s.year - s.neutralIn >= ACTION.neutrality.years) return '';
  return s.lied ? t('sheet.neutralBroken') : t('sheet.neutral', { n: s.neutralIn + ACTION.neutrality.years - 1 });
}

/** The country rises: one of two charters. */
export function CharterPanel({ s, onPick }: { s: State; onPick: (c: CharterId) => void }) {
  const [pick, setPick] = useState<CharterId | null>(null);
  return (
    <section class="panel rise" data-panel="charter">
      <header><b>{t('phase.charter')}</b><span>{t(`standing.${s.standing + 1}`)}</span></header>
      <div class="list"><p>{t(`rise.${s.standing + 1}`)}</p>
        {chartersOffered(s)?.map((c) => <button key={c} class={`item ${pick === c ? 'chosen' : ''}`} data-charter={c} onClick={() => setPick(c)}><Pic n={`mark-${c}`} colour="#4c9150" /><div class="text"><b>{t(`charter.${c}`)}</b><small>{t(`charter.${c}.text`, facts(s))}</small></div></button>)}
        <p class="hint">{t('rise.pick')}</p></div>
      <button class="main" disabled={!pick} data-go="charter" onClick={() => { if (pick) onPick(pick); }}>{t('rise.take')}</button>
    </section>
  );
}

/** Said where the choices are made, not only in the news: who comes next if nothing changes. */
export function Alarm({ s, open }: { s: State; open: (e: EmpireIx) => void }) {
  const lit = danger(s), armed = lit.filter((e) => s.empires[e]!.armed > 0);
  const who = armed.length ? armed : lit;
  if (!who.length || s.outcome) return null;
  const key = !armed.length ? (s.rules.warning >= 1 ? 'alarm.gathers' : 'alarm.lit') : s.phase === 'reckoning' ? 'alarm.next' : 'alarm.armed';
  return <button class={`alarm ${armed.length ? 'sure' : ''}`} data-alarm={who.join('')} onClick={() => open(who[0]!)}><svg viewBox="-13 -14 26 26" aria-hidden="true"><path d="M-11 10L0 -7L11 10Z" fill="#c4354a" /><path d="M0 -7V-13L6.4 -11L0 -8.8" fill="#4a0f1a" stroke="#4a0f1a" /><path d="M-3 10L0 2.4L3 10Z" fill="#4a0f1a" /></svg><span>{t(key, { land: who.map((e) => landOf(s, e)).join(', ') })}</span></button>;
}

/** What a court weighs at the congress, and whether that is enough. */
export function Points({ s, e }: { s: State; e: EmpireIx }) {
  const list = congressPoints(s, e);
  return <>
    <div class="chips">{list.map((x) => <span key={x.what} class={`chip ${x.d >= 0 ? 'good' : 'bad'}`}>{signed(x.d)} {t(`points.${x.what}`)}</span>)}</div>
    <small>{t('points.sum', { n: minus(list.reduce((a, x) => a + x.d, 0)), need: CONGRESS.sign })}</small>
  </>;
}

/** Adds up what moved a value this year, largest first. */
export function reasonsFor(changes: Change[], who: EmpireIx | 'you', what: Change['what']): { why: string; d: number }[] {
  const m = new Map<string, number>();
  for (const c of changes) if (c.who === who && c.what === what) m.set(c.why, (m.get(c.why) ?? 0) + c.d);
  return [...m].map(([why, d]) => ({ why, d })).filter((x) => x.d).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
}
export function Reasons({ s, who, what, max = 9 }: { s: State; who: EmpireIx | 'you'; what: Change['what']; max?: number }) {
  const list = reasonsFor(s.changes, who, what).slice(0, max);
  const exact = s.rules.preview === 'exact' || who === 'you';
  const upIsGood = who === 'you';
  return <div class="chips">{list.map((x) => (
    <span key={x.why} class={`chip ${what === 'strength' ? 'plain' : x.d > 0 === upIsGood ? 'good' : 'bad'}`}>{exact ? signed(x.d) : arrow(x.d)} {reason(x.why)}</span>
  ))}</div>;
}

export function ReckoningPanel({ s, go }: { s: State; go: Go }) {
  const invaded = s.notes.some((n) => n.key === 'invasion.siege' || n.key === 'invasion.annexed');
  return (
    <section class="panel" data-panel="reckoning">
      <header><b>{t('phase.reckoning')}</b></header>
      <div class="list">
        {!invaded && <p class="calm">{t('reckon.safe')}</p>}
        <NoteList s={s} notes={s.notes} />
        {EMPIRES.map((e) => reasonsFor(s.changes, e, 'appetite').length > 0 && (
          <div key={e} class="why"><b>{landOf(s, e)}</b><Reasons s={s} who={e} what="appetite" max={4} /></div>
        ))}
        <div class="why"><b>{t('reckon.income')}</b><Reasons s={s} who="you" what="gold" /></div>
        <div class="why"><b>{t('reckon.trust')}</b><Reasons s={s} who="you" what="trust" /></div>
      </div>
      <button class="main" data-go="next" onClick={() => go({ t: 'next' })}>
        {t(s.outcome === 'annexed' ? 'next.annexed' : s.year >= s.rules.years ? 'next.last' : 'next.reckoning')}
      </button>
    </section>
  );
}
