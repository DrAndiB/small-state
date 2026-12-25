// What the player has switched on or off, and which advice they have heard. Kept on the device.
import { useEffect, useState } from 'preact/hooks';

export interface Settings { music: boolean; sound: boolean; hints: boolean; tilt: boolean; heard: string[] }
const KEY = 'small-state.settings';
const START: Settings = { music: true, sound: true, hints: true, tilt: true, heard: [] };
const read = (): Settings => { try { return { ...START, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>) }; } catch { return START; } };

let now: Settings = typeof localStorage === 'undefined' ? START : read();
const listeners = new Set<() => void>();
export const settings = (): Settings => now;
export function set(change: Partial<Settings>): void {
  now = { ...now, ...change };
  try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* play on without saving */ }
  for (const f of listeners) f();
}
export const onSettings = (f: () => void): (() => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export function useSettings(): Settings {
  const [, again] = useState(0);
  useEffect(() => onSettings(() => again((n) => n + 1)), []);
  return now;
}
