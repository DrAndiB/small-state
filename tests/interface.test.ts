// The parts of the interface that decide what is said: saved rounds, the steward, the congress, the historian and the text editor.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { DIFFICULTY } from '../config/balance.ts';
import { BOTS } from '../src/bots/bots.ts';
import { apply, EMPIRES, newRound, RULERS, step } from '../src/engine/index.ts';
import type { State } from '../src/engine/index.ts';

const shelf = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => shelf.get(k) ?? null, setItem: (k: string, v: string) => { shelf.set(k, v); }, removeItem: (k: string) => { shelf.delete(k); } } });
const { begin, choose, load, logs } = await import('../src/ui/store.ts');
const { advice } = await import('../src/ui/advice.tsx');
const { order } = await import('../src/ui/congress.tsx');
const { deeds, verdict } = await import('../src/ui/historian.ts');
const text = await import('../src/ui/text.ts');
beforeEach(() => shelf.clear());

const books = readdirSync('texts/en').map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`texts/en/${f}`, 'utf8'))] as [string, Record<string, unknown>]);
const finished = (seed: number, d: keyof typeof DIFFICULTY = 'normal'): State[] => {
  const all: State[] = []; let s = newRound(seed, { ...DIFFICULTY[d], years: 12 }); const own = { rng: seed };
  while (s.phase !== 'over') { all.push(s); s = apply(s, BOTS[seed % BOTS.length]!.choose(s, own)); }
  return [...all, s];
};

describe('saving', () => {
  it('goes on where the player stopped, and logs the round once when it ends', () => {
    let s = begin({ ...DIFFICULTY.easy, years: 8 }, 11); const own = { rng: 1 };
    while (s.state.phase !== 'over') { s = choose(s, BOTS[4]!.choose(s.state, own)); expect(load()!.state).toEqual(s.state); }
    expect(logs()).toHaveLength(1);
    const [r] = logs(); let again = newRound(r!.seed, r!.rules); for (const [c] of r!.choices) again = apply(again, c);
    expect(again.outcome).toBe(r!.outcome); expect(again.year).toBe(r!.year);
  });
  it('carries on a round from before the charters', () => {
    const s = begin({ ...DIFFICULTY.normal, years: 12 }, 5);
    const old = JSON.parse(shelf.get('small-state.round')!) as { state: Record<string, unknown> };
    for (const k of ['standing', 'charters', 'fairIn', 'neutralIn']) delete old.state[k];
    old.state.v = 1; shelf.set('small-state.round', JSON.stringify(old));
    let now = load()!; expect(now.state).toEqual(s.state);
    const own = { rng: 1 }; while (now.state.phase !== 'over') now = choose(now, BOTS[1]!.choose(now.state, own));
    expect(now.state.outcome).not.toBe(null);
  });
  it('ignores a save it cannot read', () => { shelf.set('small-state.round', '{"state":{"v":99}}'); expect(load()).toBe(null); shelf.set('small-state.round', 'nonsense'); expect(load()).toBe(null); });
});

describe('the steward', () => {
  it('has words for everything there is to explain', () => {
    const said = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) for (const s of finished(seed)) for (const a of advice(s)) { said.add(a.key); expect(text.t(`hint.${a.key}`, { land: 'X' })).not.toMatch(/[[\]{}]/); }
    const ui = books.find(([n]) => n === 'ui')![1];
    expect([...said].sort()).toEqual(Object.keys(ui).filter((k) => k.startsWith('hint.') && k !== 'hint.next' && k !== 'hint.stop').map((k) => k.slice(5)).sort());
  });
});

describe('the congress', () => {
  it('keeps the deciding vote for last', () => {
    const s = newRound(1, { ...DIFFICULTY.normal, years: 12 });
    for (let n = 0; n < 8; n++) {
      s.signatures = EMPIRES.map((e) => !!(n >> e & 1));
      const list = order(s), votes = list.map((e) => s.signatures[e]);
      expect([...list].sort()).toEqual([0, 1, 2]);
      if (new Set(votes).size === 2) expect(votes[0]).not.toBe(votes[1]);
    }
  });
});

describe('the historian', () => {
  it('has a verdict on every round, short and complete, and a favourite', () => {
    const worth = new Set<string>(), favourites = new Set<string>();
    for (let seed = 1; seed <= 240; seed++) {
      const s = newRound(seed, { ...DIFFICULTY[seed % 3 ? 'normal' : 'easy'], years: 12 }), own = { rng: seed };
      while (s.phase !== 'over') step(s, BOTS[seed % BOTS.length]!.choose(s, own));
      const { text: said, by } = verdict(s), all = [...said, by].join(' ');
      expect(all).not.toMatch(/[[\]{}]|undefined/); expect(said.length).toBeLessThanOrEqual(4); expect(all.length, all).toBeLessThan(620);
      expect(verdict(s)).toEqual(verdict(s));
      deeds(s).forEach((d) => worth.add(d.key)); favourites.add(s.empires[s.seed % 3]!.ruler);
    }
    expect(favourites.size).toBe(RULERS.length);
    for (const k of ['gold', 'broken', 'gift', 'siege', 'quiet', 'fair']) expect([...worth], k).toContain(k);
  });
});

describe('rewriting texts in the game', () => {
  it('replaces a line by its path, keeps its gaps, and can go back', () => {
    const path = 'ui/deal.tribute';
    text.rewrite(path, 'Hand over {n} gold.'); expect(text.t('deal.tribute', { n: 7 })).toBe('Hand over 7 gold.'); expect(shelf.get('small-state.texts')).toContain('Hand over');
    text.rewrite(path, null); expect(text.t('deal.tribute', { n: 7 })).toBe('Pay 7 gold.'); expect(text.edits).toEqual({});
  });
  it('knows where every sentence on the screen comes from', () => {
    text.watch(true);
    const s = newRound(3, { ...DIFFICULTY.normal, years: 12 }), line = text.envoyText(s, s.envoys[0]!);
    expect(text.shown.get(line)).toMatch(/^envoys\/\w+\/\w+\/\d$/); expect(text.fill(text.original(text.shown.get(line)!)!, { n: text.goldIn(s.envoys[0]!) })).toContain(line.slice(0, 5));
    text.watch(false);
  });
  it('reaches every line there is', () => {
    const count = (o: unknown): number => (typeof o === 'string' ? 1 : Object.values(o as object).reduce((a: number, x) => a + count(x), 0));
    expect(text.everyLine().length).toBe(books.reduce((a, [, b]) => a + count(b), 0));
    for (const [path, value] of text.everyLine()) expect(text.original(path), path).toBe(value);
  });
});

describe('the texts', () => {
  const code = ['src/ui', 'src/engine'].flatMap((d) => readdirSync(d).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(`${d}/${f}`, 'utf8'))).join('\n');
  it('are all used: every key of the interface is asked for somewhere', () => {
    const ui = Object.keys(books.find(([n]) => n === 'ui')![1]);
    const asked = (k: string): boolean => code.includes(`'${k}'`) || [...code.matchAll(/`([a-z]\w*(?:\.\w+)*\.)\$\{/g)].some((m) => k.startsWith(m[1]!));
    expect(ui.filter((k) => !asked(k))).toEqual([]);
  });
  it('have the same books for every ruler', () => {
    const get = (n: string): Record<string, unknown> => books.find(([b]) => b === n)![1];
    for (const r of RULERS) {
      expect(Object.keys(get('rulers')[r] as object).sort()).toEqual(['character', 'how', 'land', 'name', 'plate', 'tell']);
      expect(Object.keys(get('congress')[r] as object)).toEqual(['signs', 'declines']);
      for (const k of ['favourite', 'annexer']) expect(get('historian')).toHaveProperty([`${k}.${r}`]);
    }
  });
  it('contain no em dash, no double space and no gap with a typing error', () => {
    const known = new Set(['n', 'k', 'v', 'e', 'f', 'a', 'b', 'land', 'rival', 'eRuler', 'what', 'year', 'years', 'cost', 'points', 'trust', 'need', 'each', 'who', 'lamp', 'ruler', 'standing', 'charter', 'i', 'list']);
    for (const [path, value] of text.everyLine()) { expect(value, path).not.toMatch(/—| {2}/); for (const m of value.matchAll(/\{(\w+)\}/g)) expect(known.has(m[1]!), `${path}: ${m[1]}`).toBe(true); }
  });
});
