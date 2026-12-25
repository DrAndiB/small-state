// The steward explains the game during the first round, one thing at a time and only when it matters. Nothing is said twice.
import { allLit, EMPIRES, lampsOf } from '../engine/index.ts';
import type { EmpireIx, State } from '../engine/index.ts';
import { Piece } from './stage.tsx';
import { set, useSettings } from './settings.ts';
import { landOf, t } from './text.ts';

/** what the steward would say now, most urgent first */
export function advice(s: State): { key: string; e?: EmpireIx }[] {
  const lamps = EMPIRES.map((e) => lampsOf(s, e));
  const lit = EMPIRES.find((e) => allLit(lamps[e]!)), wants = EMPIRES.find((e) => lamps[e]!.wants);
  switch (s.phase) {
    case 'news': return [{ key: 'news' }, ...(s.war ? [{ key: 'war' }] : [])];
    case 'envoys': return [{ key: 'envoy' }, ...(s.pledges.length ? [{ key: 'promise' }] : [])];
    case 'move': return [{ key: 'move' }, ...(lit !== undefined ? [{ key: 'danger', e: lit }] : wants !== undefined ? [{ key: 'wants', e: wants }] : []), ...(s.year > 1 ? [{ key: 'court' }] : []), ...(s.year > 2 ? [{ key: 'end' }] : [])];
    case 'reckoning': return s.outcome ? [] : [{ key: 'reckoning' }];
    default: return [];
  }
}

export function Advice({ s }: { s: State }) {
  const { hints, heard } = useSettings();
  if (!hints) return null;
  const list = advice(s), said = list.filter((a) => heard.includes(`${a.key}@${s.seed}.${s.year}.${s.phase}`)).length;
  const next = list.find((a) => !heard.some((h) => h.split('@')[0] === a.key));
  if (!next || said) return null; // one piece of advice at a time is plenty
  return (
    <div class="advice" data-advice={next.key}><div>
      <div class="portrait"><Piece n="person-steward" x={40} y={14} scale={0.82} /></div>
      <div class="bubble"><p>{t(`hint.${next.key}`, { land: next.e === undefined ? '' : landOf(s, next.e) })}</p>
        <div class="row two"><button class="quiet" data-go="silence" onClick={() => set({ hints: false })}>{t('hint.stop')}</button>
          <button class="main" data-go="thanks" onClick={() => set({ heard: [...heard, `${next.key}@${s.seed}.${s.year}.${s.phase}`] })}>{t('hint.next')}</button></div></div>
    </div></div>
  );
}
