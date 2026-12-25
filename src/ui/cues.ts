// What should be heard when: pure decisions, no audio. sound.ts plays them.
// The sounds follow what the player sees: they never tell more than the stage does.
import { viewOf } from '../engine/index.ts';
import type { Choice, State } from '../engine/index.ts';

export type Effect = 'tap' | 'page' | 'crumple' | 'coins' | 'stamp' | 'quill' | 'curtain' | 'knocks' | 'build' | 'gate' | 'raven' | 'bell' | 'drum';
export type Tune = 'entrance' | 'council' | 'carts' | 'lanterns' | 'march' | 'congress';
export type Signal = 'independent' | 'protectorate' | 'annexed' | 'rise' | 'year-0' | 'year-1' | 'year-2';
/** an effect and how many seconds after the tap it comes */
export type Cue = [Effect, number];

const DEED: Record<Extract<Choice, { t: 'act' }>['action']['a'], Effect> = {
  gift: 'coins', guarantee: 'stamp', marriage: 'stamp', lend: 'coins', gather: 'page', sell: 'coins', blackmail: 'quill', forge: 'quill', rebels: 'coins',
  tolls: 'coins', build: 'build', fair: 'coins', post: 'page', doctorate: 'stamp', neutrality: 'stamp',
};
const roads = (s: State): number => s.empires.filter((e) => e.road).length;
const armed = (s: State): number => s.empires.filter((e) => e.armed > 0).length;
export const newWar = (was: State, now: State): boolean => !!now.war && (was.war?.a !== now.war.a || was.war.b !== now.war.b);
/** The curtain takes 1.2 s; what happened behind it is heard once it is open. */
const OPEN = 1.3;

/** What one choice sounds like, from the round before and after it. */
export function cuesOf(was: State, c: Choice, now: State): Cue[] {
  const out: Cue[] = [], later = now.year === was.year ? 0.35 : OPEN;
  if (now.year !== was.year) out.push(['curtain', 0]);
  else if (c.t === 'charter') out.push(['stamp', 0]);
  else if (c.t === 'envoy') out.push([c.answer === 'refuse' ? 'crumple' : c.answer === 'stall' ? 'page' : now.gold === was.gold ? 'stamp' : 'coins', 0]);
  if (c.t === 'act' && now.year === was.year) out.push([DEED[c.action.a], 0]);
  if (now.phase === 'over' || now.phase === 'congress') return out;
  if (armed(now) > armed(was)) out.push(['bell', later]);
  else if (newWar(was, now)) out.push(['drum', later]);
  else if (roads(now) < roads(was)) out.push(['gate', later]);
  else if (now.secrets.length > was.secrets.length) out.push(['raven', later]);
  return out;
}

/** An announced army, or a court with all three lamps lit. */
export const inDanger = (s: State): boolean => viewOf(s).some((v) => v.armed || (v.lamps.wants && v.lamps.free && v.lamps.unstopped));

export type Mood = 'start' | 'peace' | 'danger' | 'congress' | 'silence';
export const moodOf = (s: State | null): Mood => (!s ? 'start' : s.phase === 'over' ? 'silence' : s.phase === 'congress' ? 'congress' : inDanger(s) ? 'danger' : 'peace');

/** The short fanfare a choice earns, if any. */
export function signalOf(was: State, now: State): Signal | null {
  if (now.phase === 'over' && was.phase !== 'over') return now.outcome;
  if (now.phase === 'charter' && was.phase !== 'charter') return 'rise';
  if (now.year !== was.year) return `year-${(now.year % 3) as 0 | 1 | 2}`;
  return null;
}

/** Seconds of quiet between two pieces: a round lasts 25 minutes, and music that never stops is not heard any more. */
export const PAUSE = { first: 2, between: 28, start: 45 } as const;
/** The pieces for danger and for war are not repeated within this many seconds; the silence does the rest. */
export const RARE = 240;

/** The next piece for a mood, given when each was last heard (in seconds, on the same clock as `now`). */
export function nextTune(mood: Mood, heard: Partial<Record<Tune, number>>, now: number): { tune: Tune; wait: number } | null {
  const none = -1e9, last = (t: Tune): number => heard[t] ?? none;
  const recent = Math.max(none, ...Object.values(heard));
  switch (mood) {
    case 'silence': return null;
    case 'start': return { tune: 'entrance', wait: last('entrance') === none ? PAUSE.first : Math.max(PAUSE.first, last('entrance') + PAUSE.start - now) };
    case 'congress': return last('congress') > now - 600 ? null : { tune: 'congress', wait: 1 };
    case 'danger': return { tune: 'lanterns', wait: Math.max(1.5, last('lanterns') + RARE - now) };
    case 'peace': return { tune: last('council') <= last('carts') ? 'council' : 'carts', wait: Math.max(4, recent + PAUSE.between - now) };
  }
}
