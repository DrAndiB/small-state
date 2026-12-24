// Saving and the log of finished rounds. Everything stays on the device.
import { DIFFICULTY } from '../../config/balance.ts';
import { apply, newRound, RULES_VERSION } from '../engine/index.ts';
import type { Choice, Difficulty, Outcome, State } from '../engine/index.ts';

export interface Session {
  state: State;
  /** every choice with the seconds of play since the one before */
  choices: [Choice, number][];
  startedAt: string;
  seconds: number;
  touched: number;
}
export interface LoggedRound {
  seed: number; version: number; difficulty: Difficulty; years: number; rulers: string[];
  /** the exact settings, so that a round can be replayed after the balance has changed */
  rules: State['rules'];
  outcome: Outcome; year: number; annexedBy: string | null; seconds: number; startedAt: string; choices: [Choice, number][];
}

const SAVE = 'small-state.round', LOG = 'small-state.log';
/** A pause longer than this is an interruption, not thinking time. */
const LONGEST_THOUGHT = 120;

const read = <T,>(key: string): T | null => { try { return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null; } catch { return null; } };
const write = (key: string, v: unknown): void => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked: play on without saving */ } };

export function load(): Session | null {
  const s = read<Session>(SAVE);
  return s && s.state?.v === RULES_VERSION ? { ...s, touched: Date.now() } : null;
}
export const save = (s: Session): void => write(SAVE, s);
export const forget = (): void => localStorage.removeItem(SAVE);
export const logs = (): LoggedRound[] => read<LoggedRound[]>(LOG) ?? [];

export function begin(difficulty: Difficulty, years: number, seed = Math.floor(Math.random() * 4294967296)): Session {
  const s: Session = { state: newRound(seed, { ...DIFFICULTY[difficulty], years }), choices: [], startedAt: new Date().toISOString(), seconds: 0, touched: Date.now() };
  save(s);
  return s;
}

export function choose(s: Session, c: Choice): Session {
  const now = Date.now();
  const took = Math.min(LONGEST_THOUGHT, Math.round((now - s.touched) / 1000));
  const next: Session = { ...s, state: apply(s.state, c), choices: [...s.choices, [c, took]], seconds: s.seconds + took, touched: now };
  save(next);
  if (next.state.phase === 'over' && s.state.phase !== 'over') {
    const r = next.state;
    write(LOG, [...logs(), {
      seed: r.seed, version: r.v, difficulty: r.rules.difficulty, years: r.rules.years, rulers: r.empires.map((e) => e.ruler), rules: r.rules,
      outcome: r.outcome!, year: r.year, annexedBy: r.annexedBy === null ? null : r.empires[r.annexedBy]!.ruler,
      seconds: next.seconds, startedAt: next.startedAt, choices: next.choices,
    } satisfies LoggedRound]);
  }
  return next;
}
