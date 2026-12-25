import { useMemo, useState } from 'preact/hooks';
import { CUSTOM, DIFFICULTY, LENGTHS } from '../../config/balance.ts';
import type { Difficulty, Rules } from '../engine/index.ts';
import { logs, share } from './store.ts';
import type { Session } from './store.ts';
import { Bulb, House, KINDS, night } from './stage.tsx';
import { t } from './text.ts';

const PRESETS = ['easy', 'normal', 'hard', 'custom'] as const;
const PREVIEWS = ['exact', 'direction', 'none'] as const;
const KEY = 'small-state.custom';
interface Own { startGold: number; growth: number; caught: number; preview: Rules['preview'] }
const own = (): Own => { const { startGold, growth, caught, preview } = DIFFICULTY.normal; try { return { startGold, growth, caught, preview, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Own>) }; } catch { return { startGold, growth, caught, preview }; } };

export const Survive = () => <><b>{t('rules.title')}</b><p>{t('rules.text')}</p>
  <div class="legend">{KINDS.map((k) => <span key={k}><Bulb kind={k} state="on" />{t(`lamp.${k}`)}</span>)}</div></>;

function Stepper({ label, value, range, show, onChange }: { label: string; value: number; range: { from: number; to: number; step: number }; show: string; onChange: (v: number) => void }) {
  const to = (d: number): void => onChange(Math.round(Math.max(range.from, Math.min(range.to, value + d * range.step)) * 100) / 100);
  return <div class="stepper"><span>{label}</span>
    <button aria-label={t('custom.less')} disabled={value <= range.from} onClick={() => to(-1)}>−</button><b>{show}</b><button aria-label={t('custom.more')} disabled={value >= range.to} onClick={() => to(1)}>+</button></div>;
}

export function Start({ saved, onResume, onNew, onMenu }: { saved: Session | null; onResume: () => void; onNew: (r: Rules) => void; onMenu: () => void }) {
  const [d, setD] = useState<Difficulty>('normal');
  const [years, setYears] = useState(12);
  const [mine, setMine] = useState(own);
  const [sure, setSure] = useState(false);
  const [exported, setExported] = useState(false);
  const past = useMemo(logs, []);
  const change = (c: Partial<Own>): void => { const next = { ...mine, ...c }; setMine(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* not remembered */ } };
  const rules = (): Rules => ({ ...DIFFICULTY[d === 'custom' ? CUSTOM.like[mine.preview] : d], ...(d === 'custom' && mine), difficulty: d, years });
  const times = (n: number): string => t('custom.times', { n: n.toFixed(1) });
  return (
    <main class="start" style={night}>
      <House shut wide cls="sign" over={<div class="board"><h1>{t('title')}</h1><p>{t('subtitle')}</p></div>} />
      <div class="body">
        <div class="box"><Survive /></div>
        <div class="grow" />
        <label>{t('start.difficulty')}</label>
        <div class="row four">{PRESETS.map((k) => <button key={k} class={d === k ? 'chosen' : ''} data-difficulty={k} onClick={() => setD(k)}>{t(`difficulty.${k}`)}</button>)}</div>
        <p class="hint">{t(`difficulty.${d}.text`)}</p>
        {d === 'custom' && <div class="custom">
          <Stepper label={t('custom.gold')} value={mine.startGold} range={CUSTOM.startGold} show={`${mine.startGold}`} onChange={(startGold) => change({ startGold })} />
          <Stepper label={t('custom.growth')} value={mine.growth} range={CUSTOM.growth} show={times(mine.growth)} onChange={(growth) => change({ growth })} />
          <Stepper label={t('custom.caught')} value={mine.caught} range={CUSTOM.caught} show={times(mine.caught)} onChange={(caught) => change({ caught })} />
          <span>{t('custom.preview')}</span>
          <div class="row three">{PREVIEWS.map((p) => <button key={p} class={mine.preview === p ? 'chosen' : ''} data-preview={p} onClick={() => change({ preview: p })}>{t(`custom.preview.${p}`)}</button>)}</div>
        </div>}
        <label>{t('start.length')}</label>
        <div class="row three">{LENGTHS.map((n) => <button key={n} class={years === n ? 'chosen' : ''} data-years={n} onClick={() => setYears(n)}>{t('start.years', { n })}<small>{t('start.minutes', { n: n * 2 })}</small></button>)}</div>
        {saved && <button class="main" data-go="resume" onClick={onResume}>{t('start.resume', { year: saved.state.year, years: saved.state.rules.years })}</button>}
        <button class={saved ? '' : 'main'} data-go="new" onClick={() => { if (saved && !sure) setSure(true); else onNew(rules()); }}>{saved && sure ? t('start.replace') : t('start.new')}</button>
        <div class="past">
          <button class="quiet" data-go="menu" onClick={onMenu}>{t('menu.title')}</button>
          {past.length > 0 && <button class="quiet" onClick={() => void share(t('title'), JSON.stringify(past)).then(setExported)}>{exported ? t('start.exported') : `${t('start.export')} (${past.length})`}</button>}
        </div>
      </div>
    </main>
  );
}
