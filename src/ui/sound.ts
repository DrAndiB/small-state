// Plays music and effects with Web Audio, so that the player's own music in another app keeps playing.
// What is heard when is decided in cues.ts. Pieces are composed and played by art/music (see docs/credits.md).
import type { Choice, State } from '../engine/index.ts';
import { cuesOf, moodOf, newWar, nextTune, RARE, signalOf } from './cues.ts';
import type { Effect, Mood, Signal, Tune } from './cues.ts';
import { onSettings, settings } from './settings.ts';

const files = import.meta.glob<string>('./sound/*.ogg', { eager: true, query: '?url', import: 'default' });
const urlOf = (name: string): string | undefined => files[`./sound/${name}.ogg`];
const EFFECTS: Effect[] = ['tap', 'page', 'crumple', 'coins', 'stamp', 'quill', 'curtain', 'knocks', 'build', 'gate', 'raven', 'bell', 'drum'];
/** The music stays under the effects, and both stay under the player's thoughts. */
const LEVEL = { music: 0.7, signal: 0.85, effect: 1.35 };

let ctx: AudioContext | null = null, out: AudioNode, broken = false;
const effects = new Map<Effect, AudioBuffer>();
let playing: { name: Tune | Signal; src: AudioBufferSourceNode; gain: GainNode } | null = null;
let timer = 0, turn = 0, mood: Mood = 'silence';
const heard: Partial<Record<Tune, number>> = {};
/** for the test through the real interface: what was started, newest last */
const journal: string[] = [];

const seconds = (): number => performance.now() / 1000;
const fetched = async (name: string): Promise<AudioBuffer> => ctx!.decodeAudioData(await (await fetch(urlOf(name)!)).arrayBuffer());

function setUp(): void {
  if (ctx || broken || typeof AudioContext === 'undefined') return;
  try {
    ctx = new AudioContext({ latencyHint: 'interactive' });
    const limiter = ctx.createDynamicsCompressor();
    Object.assign(limiter.threshold, { value: -6 }); Object.assign(limiter.knee, { value: 4 }); Object.assign(limiter.ratio, { value: 12 }); Object.assign(limiter.attack, { value: 0.002 }); Object.assign(limiter.release, { value: 0.15 });
    const trim = ctx.createGain(); trim.gain.value = 0.72; // the limiter makes everything louder by itself, which sharp sounds have no room for
    limiter.connect(trim).connect(ctx.destination); out = limiter;
    for (const n of EFFECTS) if (urlOf(`fx-${n}`)) void fetched(`fx-${n}`).then((b) => effects.set(n, b), () => undefined);
  } catch { ctx = null; broken = true; }
}

function sound(buffer: AudioBuffer, level: number, at = 0): { src: AudioBufferSourceNode; gain: GainNode } {
  const src = ctx!.createBufferSource(), gain = ctx!.createGain();
  src.buffer = buffer; gain.gain.value = level; src.connect(gain).connect(out); src.start(ctx!.currentTime + at);
  return { src, gain };
}

export function effect(name: Effect, after = 0): void {
  if (!ctx || ctx.state !== 'running' || !settings().sound) return;
  const b = effects.get(name);
  if (!b) return;
  if (name !== 'tap') journal.push(name);
  sound(b, LEVEL.effect, after);
}

function fade(time: number): void {
  if (!playing || !ctx) return;
  const { src, gain } = playing, now = ctx.currentTime;
  src.onended = null; gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.linearRampToValueAtTime(0, now + time); src.stop(now + time + 0.05); playing = null;
}

/** Only one piece is held in memory; a newer wish overtakes one that is still being fetched. */
async function play(name: Tune | Signal, level: number, done: () => void): Promise<void> {
  const mine = ++turn;
  if (!ctx || !urlOf(name)) return;
  try {
    const b = await fetched(name);
    if (mine !== turn || !settings().music) return;
    fade(0.6);
    const s = sound(b, level); playing = { name, ...s }; journal.push(name);
    s.src.onended = () => { if (playing?.src === s.src) { playing = null; done(); } };
  } catch { if (mine === turn) done(); /* a missing piece is a silent one */ }
}

function schedule(): void {
  clearTimeout(timer);
  if (!ctx || !settings().music || playing) return;
  const next = nextTune(mood, heard, seconds());
  if (!next) return;
  timer = window.setTimeout(() => {
    heard[next.tune] = seconds();
    void play(next.tune, LEVEL.music, () => { heard[next.tune] = seconds(); schedule(); });
  }, next.wait * 1000);
}

function setMood(m: Mood): void {
  if (m === mood) return;
  const was = mood; mood = m; clearTimeout(timer); turn++;
  // danger that has passed may finish its piece, and danger that has nothing new to play cuts nobody off
  const stays = (was === 'danger' && m === 'peace') || (m === 'danger' && was === 'peace' && nextTune(m, heard, seconds())!.wait > 5);
  if (!stays) fade(m === 'danger' ? 2.5 : 1.2);
  schedule();
}

/** Called for every new state of a round, with the choice that led to it. */
export function hear(was: State, c: Choice, now: State): void {
  for (const [e, after] of cuesOf(was, c, now)) effect(e, after);
  const quiet = !playing, war = newWar(was, now);
  setMood(moodOf(now));
  if (!ctx || !settings().music) return;
  const s = signalOf(was, now);
  if (war && mood === 'peace' && seconds() - (heard.march ?? -RARE) >= RARE) { // somebody else's war: the bands march past once, when the curtain is open
    clearTimeout(timer);
    timer = window.setTimeout(() => { heard.march = seconds(); void play('march', LEVEL.music, () => { heard.march = seconds(); schedule(); }); }, 1300);
  } else if (s?.startsWith('year')) {
    if (!quiet) return; // a flourish across a piece would be a wrong note
    clearTimeout(timer);
    timer = window.setTimeout(() => void play(s, LEVEL.signal * 0.7, schedule), 350);
  } else if (s) { clearTimeout(timer); void play(s, LEVEL.signal, schedule); }
}

/** The screen changed without a choice: the start screen, a resumed round. */
export const screen = (s: State | null): void => setMood(moodOf(s));

/** Listens for the first tap (browsers allow sound only after one), for the switches and for the app going to the background. */
export function startSound(): void {
  setUp();
  if (!ctx) return;
  const wake = (): void => { if (ctx && ctx.state !== 'running' && !document.hidden) void ctx.resume().then(schedule); };
  document.addEventListener('pointerdown', wake, { capture: true });
  document.addEventListener('click', (ev) => { if ((ev.target as Element).closest?.('button')) effect('tap'); }, { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(timer); void ctx?.suspend(); } else wake(); });
  onSettings(() => { if (!settings().music) { clearTimeout(timer); turn++; fade(0.4); } else if (!playing) schedule(); });
  Object.assign(window, { sounds: journal });
}
