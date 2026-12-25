// The stage must show what the rules say, never ask for a paper piece that was not cut, and never tell more than the player may know.
import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DIFFICULTY } from '../config/balance.ts';
import { BOTS } from '../src/bots/bots.ts';
import { ACTIONS, sceneOf } from '../src/ui/scene.ts';
import { apply, BUILDINGS, CHARTERS, EMPIRES, newRound, RULERS, viewOf } from '../src/engine/index.ts';
import type { State } from '../src/engine/index.ts';
import boxes from '../src/ui/stage/stage.json' with { type: 'json' };

const FOLDER = 'src/ui/stage/';
const pieces = (s: State): string[] => sceneOf(s, viewOf(s)).map((i) => i.piece);
/** every state of a few whole rounds */
function* states(): Generator<State> {
  for (const difficulty of ['easy', 'normal', 'hard'] as const) for (let seed = 1; seed <= 12; seed++) {
    const bot = BOTS[seed % BOTS.length]!, own = { rng: seed };
    let s = newRound(seed, { ...DIFFICULTY[difficulty], years: 12 });
    while (s.phase !== 'over') { yield s; s = apply(s, bot.choose(s, own)); }
    yield s;
  }
}

describe('the paper stage', () => {
  it('has a picture and a place for every piece it asks for', () => {
    const missing = new Set<string>(), twice = new Set<string>();
    const want = (n: string): void => { if (!(n in boxes) || !existsSync(`${FOLDER}${n}.webp`)) missing.add(n); };
    for (const s of states()) {
      const items = sceneOf(s, viewOf(s));
      items.forEach((i) => want(i.piece));
      if (new Set(items.map((i) => i.key)).size !== items.length) twice.add(items.map((i) => i.key).filter((k, n, all) => all.indexOf(k) !== n).join());
    }
    for (const r of RULERS) {
      for (const d of ['left', 'right']) for (const k of ['ruler', 'army', 'line']) want(`${k}-${r}-${d}`);
      for (const e of EMPIRES) want(`land-${r}-${e}`);
      want(`gate-${r}`); want(`shield-${r}`);
    }
    for (const e of EMPIRES) for (let q = 0; q < 6; q++) want(`border-${e}-${q}`);
    for (const b of [...BUILDINGS, 'empty', 'fortress2']) want(`plot-${b}`);
    for (const a of ACTIONS) want(`prop-${a}`);
    for (const n of ['lantern-on', 'lantern-off', 'lantern-flicker', 'curtain', 'valance', 'backstage', 'flame-0', 'flame-1', 'person-historian', 'person-steward']) want(n);
    for (const c of CHARTERS.flat()) want(`mark-${c}`);
    for (let i = 0; i < 4; i++) want(`folk-${i}`);
    for (const i of [1, 2, 3]) want(`sacks-${i}`);
    expect([...missing]).toEqual([]);
    expect([...twice]).toEqual([]);
  });

  it('has exactly the pictures that stage.json lists', () => {
    expect(readdirSync(FOLDER).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort()).toEqual(Object.keys(boxes).sort());
  });

  it('shows closed roads, armies, wars and buildings exactly when they are there', () => {
    const seen = { closed: 0, army: 0, war: 0, guarantee: 0 };
    for (const s of states()) {
      const p = pieces(s);
      for (const e of EMPIRES) {
        expect(p.includes(`road-${e}-${s.empires[e]!.road ? 'open' : 'closed'}`)).toBe(true);
        expect(p.filter((x) => x === `army-${s.empires[e]!.ruler}-${e === 0 ? 'right' : 'left'}`).length).toBe(s.empires[e]!.armed > 0 ? 1 : 0);
        if (s.empires[e]!.armed) seen.army++;
        if (s.empires[e]!.guaranteeUntil >= s.year) seen.guarantee++;
      }
      const closed = s.empires.filter((x) => !x.road).length;
      expect(p.filter((x) => x === 'barrier').length).toBe(closed); expect(p.filter((x) => x.startsWith('cart')).length).toBe(2 * (3 - closed));
      expect(p.filter((x) => x.startsWith('line')).length).toBe(s.war ? 2 : 0); expect(p.filter((x) => x.startsWith('flame')).length).toBe(s.war ? 3 : 0);
      expect(p.filter((x) => x.startsWith('shield')).length).toBe(s.empires.filter((x) => x.guaranteeUntil >= s.year).length);
      expect(p.filter((x) => x === 'plot-empty').length).toBe(s.plots.filter((b) => !b).length);
      if (closed) seen.closed++;
      if (s.war) seen.war++;
    }
    for (const [what, n] of Object.entries(seen)) expect(n, what).toBeGreaterThan(0);
  });

  it('does not give away a hidden appetite: on hard no figure leans in', () => {
    const hungry = (difficulty: 'easy' | 'hard', appetite: number): string => {
      const s = newRound(4, { ...DIFFICULTY[difficulty], years: 12 });
      s.empires[0]!.appetite = appetite; // both below the point where the first lantern flickers
      return JSON.stringify(sceneOf(s, viewOf(s)));
    };
    expect(hungry('hard', 10)).toBe(hungry('hard', 44));
    expect(hungry('easy', 10)).not.toBe(hungry('easy', 44));
  });
});
