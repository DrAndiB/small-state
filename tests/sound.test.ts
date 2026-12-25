import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DIFFICULTY } from '../config/balance.ts';
import { BOTS } from '../src/bots/bots.ts';
import { apply, newRound } from '../src/engine/index.ts';
import type { Choice, State } from '../src/engine/index.ts';
import { cuesOf, inDanger, moodOf, nextTune, PAUSE, RARE, signalOf } from '../src/ui/cues.ts';

const start = (seed = 5): State => newRound(seed, { ...DIFFICULTY.normal, difficulty: 'normal', years: 12 });
const next: Choice = { t: 'next' };

describe('sound', () => {
  it('has a recording for every name in cues.ts, and no recording that nobody plays', () => {
    const src = readFileSync('src/ui/cues.ts', 'utf8');
    const names = (type: string): string[] => [...new RegExp(`export type ${type} = (.*);`).exec(src)![1]!.matchAll(/'([\w-]+)'/g)].map((m) => m[1]!);
    const wanted = [...names('Effect').map((n) => `fx-${n}`), ...names('Tune'), ...names('Signal')].map((n) => `${n}.ogg`).sort();
    expect(readdirSync('src/ui/sound').filter((f) => f.endsWith('.ogg')).sort()).toEqual(wanted);
  });

  it('draws the curtain once when the year changes', () => {
    const a = start(), b = { ...a, year: 2 };
    expect(cuesOf(a, next, b).filter(([e]) => e === 'curtain')).toEqual([['curtain', 0]]);
    expect(cuesOf(a, next, { ...a }).some(([e]) => e === 'curtain')).toBe(false);
    expect(signalOf(a, b)).toBe('year-2');
  });

  it('rings the bell for an announced army and lets it drown everything smaller', () => {
    const a = start(), b = structuredClone(a);
    b.year = 2; b.empires[1]!.armed = 2; b.war = { a: 0, b: 2, years: 1 }; b.secrets = [{ id: 9, about: 0 }];
    expect(cuesOf(a, next, b).map(([e]) => e)).toEqual(['curtain', 'bell']);
    expect(inDanger(b)).toBe(true); expect(moodOf(b)).toBe('danger');
  });

  it('never makes more than two sounds for one choice', () => {
    for (let seed = 1; seed <= 30; seed++) {
      let s = start(seed); const own = { rng: seed };
      while (s.phase !== 'over') {
        const c = BOTS[seed % BOTS.length]!.choose(s, own), n = apply(s, c), cues = cuesOf(s, c, n);
        expect(cues.length).toBeLessThanOrEqual(2);
        if (n.year !== s.year) expect(cues[0]?.[0]).toBe('curtain');
        s = n;
      }
      expect(moodOf(s)).toBe('silence');
    }
  });

  it('leaves quiet between two pieces and does not play the same one twice in peace', () => {
    expect(nextTune('peace', {}, 0)!.tune).toBe('council');
    expect(nextTune('peace', { council: 100 }, 100)).toEqual({ tune: 'carts', wait: PAUSE.between });
    expect(nextTune('peace', { council: 100, carts: 220 }, 230)).toEqual({ tune: 'council', wait: PAUSE.between - 10 });
  });

  it('announces danger soon, but not again and again', () => {
    expect(nextTune('danger', { council: 99 }, 100)!.wait).toBeLessThan(2);
    expect(nextTune('danger', { lanterns: 100 }, 101)!.wait).toBeGreaterThan(RARE - 5);
    expect(nextTune('silence', {}, 5)).toBeNull();
  });

  it('names the source of every recorded effect', () => {
    expect(existsSync('docs/credits.md')).toBe(true);
    const credits = readFileSync('docs/credits.md', 'utf8');
    for (const [, id] of readFileSync('art/music/effects.py', 'utf8').matchAll(/\((\d{5,7}), /g)) expect(credits).toContain(`freesound.org/s/${id}`);
  });
});
