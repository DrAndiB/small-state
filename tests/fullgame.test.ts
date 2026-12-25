// What the full game added: four more rulers, charters and what they allow, and rounds set up by the player.
import { describe, expect, it } from 'vitest';
import { ACTION, CONGRESS, CUSTOM, DIFFICULTY, FORTRESS, LAMP, PROMISE, SPECIAL, TRUST } from '../config/balance.ts';
import { BOTS } from '../src/bots/bots.ts';
import {
  allActions, allLit, apply, blocked, chartersOffered, clone, congressPoints, costOf, credible, EMPIRES, guaranteeFlaw, isLegal, lampsOf, legalActions, neutral, newRound, previewOf, risesAfter, RULERS, viewOf, yearlyDrift,
} from '../src/engine/index.ts';
import type { Action, CharterId, EmpireIx, EnvoyKind, RulerId, State } from '../src/engine/index.ts';

type Level = keyof typeof DIFFICULTY;
/** a quiet round with the ruler in question at court 0 */
const round = (first: RulerId, d: Level = 'easy', seed = 7, more = {}): State => {
  const s = newRound(seed, { ...DIFFICULTY[d], years: 12, ...more }, [first, 'casimir', 'radomir']);
  s.empires.forEach((e) => { e.agenda = 'vanity'; e.appetite = 30; e.strength = 60; });
  s.trust = 55; s.gold = 100; s.tension = [0, 0, 0];
  return s;
};
const atMove = (first: RulerId, d?: Level, seed?: number, more = {}): State => { const s = round(first, d, seed, more); s.phase = 'move'; s.envoys = []; return s; };
const act = (s: State, action: Action): State => apply(s, { t: 'act', action });
const envoy = (s0: State, kind: EnvoyKind, answer: 'accept' | 'refuse' | 'stall', target?: EmpireIx): State => {
  const s = clone(s0); s.phase = 'envoys'; s.envoys = [{ from: 0, kind, target, amount: 10, returned: false, variant: 0 }];
  return apply(s, { t: 'envoy', i: 0, answer });
};
const nextYear = (s0: State): State => { const s = clone(s0); s.phase = 'reckoning'; return apply(s, { t: 'next' }); };
/** the first seed for which something happens: rules that roll dice are tested with the roll that matters */
const find = <T,>(f: (seed: number) => T | null | false): T => { for (let seed = 1; seed < 400; seed++) { const x = f(seed); if (x) return x; } throw new Error('never happened in 400 rounds'); };

describe('Halvard', () => {
  it('forgives a broken promise by half and holds no grievance', () => {
    const s0 = atMove('halvard'); s0.pledges = [{ kind: 'noFortress', to: 0, until: 5 }];
    const s = act(s0, { a: 'build', b: 'fortress' });
    expect(s.empires[0]!.appetite).toBe(30 + PROMISE.brokenAppetite * PROMISE.halvardShare); expect(s.empires[0]!.grievance).toBe(0);
    expect(s.trust).toBe(55 + TRUST.broken); // the others still hear about it
  });
  it('does not forgive being kept waiting: twice the offence, and a grievance', () => {
    const his = envoy(round('halvard'), 'tribute', 'stall'), hers = envoy(round('ottoline'), 'tribute', 'stall');
    expect(his.empires[0]!.appetite - 30).toBe(SPECIAL.halvardStall * (hers.empires[0]!.appetite - 30));
    expect([his.empires[0]!.grievance, hers.empires[0]!.grievance]).toEqual([1, 0]);
  });
  it('always gives a year\'s notice, even where nobody else does', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = atMove('halvard', 'hard', seed); s.empires[0]!.appetite = 90;
      const warned = apply(s, { t: 'pass' });
      expect(warned.outcome).toBe(null); expect(warned.empires[0]!.armed).toBe(1);
      expect(warned.notes.some((n) => n.key === 'invasion.appointment')).toBe(true);
      warned.phase = 'move'; warned.year = 2;
      expect(apply(warned, { t: 'pass' }).annexedBy).toBe(0); // and he keeps it
    }
  });
});

describe('Isaura', () => {
  it('gives guarantees at a trust at which nobody else does', () => {
    const s = atMove('isaura'); s.trust = LAMP.trust;
    expect(EMPIRES.map((e) => blocked(s, { a: 'guarantee', e }))).toEqual([null, 'distrust', 'distrust']);
  });
  it('falls when her secret is sold, and everything she promised falls with her', () => {
    const s0 = atMove('isaura'); s0.secrets = [{ id: 1, about: 0 }]; s0.empires[0]!.guaranteeUntil = 2; s0.pledges = [{ kind: 'lowTolls', to: 0, until: 2 }];
    expect(credible(s0, 0)).toBe(true);
    const s = act(s0, { a: 'sell', secret: 1, to: 1 });
    expect(['isaura', 'casimir', 'radomir']).not.toContain(s.empires[0]!.ruler); expect(s.notes.some((n) => n.key === 'regent.fell')).toBe(true);
    expect(s.empires[0]!.guaranteeUntil).toBe(0); expect(s.pledges).toEqual([]);
    const other = atMove('ottoline'); other.secrets = [{ id: 1, about: 0 }];
    expect(act(other, { a: 'sell', secret: 1, to: 1 }).empires[0]!.ruler).toBe('ottoline');
  });
  it('changes the subject at birthdays before she falls by herself', () => {
    const asked = find((seed) => { const s = round('isaura', 'easy', seed); s.year = 6; const t = nextYear(s); return t.notes.some((n) => n.key === 'tell.isaura') && t; });
    expect(asked.empires[0]!.rumour).toBe(7);
    let fell = 0;
    for (let seed = 1; seed <= 100; seed++) { const s = clone(asked); s.rng = seed * 7919; const t = nextYear(s); if (t.empires[0]!.ruler !== 'isaura') fell++; else expect(t.empires[0]!.rumour).not.toBe(7); }
    expect(fell).toBeGreaterThan(40); expect(fell).toBeLessThan(80);
  });
});

describe('Anselm', () => {
  it('remembers the last action of the year twice as well as the first', () => {
    const s = atMove('anselm'); s.empires[0]!.appetite = 90; s.empires[0]!.agenda = 'road';
    const first = act(s, { a: 'gift', e: 0 });
    const last = act(act(s, { a: 'tolls', level: 0 }), { a: 'gift', e: 0 });
    const d = (t: State): number => t.changes.find((c) => c.who === 0 && c.why === 'gift')!.d;
    expect(d(first)).toBe(ACTION.gift.appetite); expect(d(last)).toBe(ACTION.gift.appetite * SPECIAL.anselmLastWord);
  });
  it('the preview knows which action is the last', () => {
    const s = atMove('anselm'); s.empires[0]!.appetite = 90; s.empires[0]!.agenda = 'road';
    const gift = { t: 'act', action: { a: 'gift', e: 0 } } as const, one = previewOf(s, gift).empires[0]!.appetite;
    s.actionsLeft = 1; expect(previewOf(s, gift).empires[0]!.appetite).toBe(one * SPECIAL.anselmLastWord);
  });
  it('it cuts both ways: an insult at the end of the year counts double too', () => {
    const s = atMove('anselm'); const offend = { a: 'marriage', e: 1 } as const;
    const early = act(s, offend).empires[0]!.appetite; s.actionsLeft = 1;
    expect(act(s, offend).changes.find((c) => c.who === 0 && c.why === 'marriageEnvy')!.d).toBe(2 * (early - 30));
  });
});

describe('Sibylle', () => {
  it('keeps her guarantee even while she would rather have the country, and does not invade under it', () => {
    const s = atMove('sibylle'); s.empires[0]!.appetite = 95; s.empires[0]!.guaranteeUntil = 1;
    expect(credible(s, 0)).toBe(true); expect(guaranteeFlaw(s, 0)).toBe(null); expect(lampsOf(s, 1).unstopped).toBe(false); expect(allLit(lampsOf(s, 0))).toBe(false);
    s.empires[0]!.guaranteeUntil = 0; expect(allLit(lampsOf(s, 0))).toBe(true);
  });
  it('is calmed by anything in writing', () => {
    const s = round('sibylle'), drift = (): number => yearlyDrift(s, 0).reduce((a, x) => a + x.d, 0), plain = drift();
    s.pledges = [{ kind: 'lowTolls', to: 0, until: 3 }]; expect(drift()).toBeLessThan(plain - 3);
  });
  it('never forgives a broken treaty', () => {
    let s = round('sibylle'); for (const e of s.empires) { e.grievance = 1; e.grievedIn = 1; }
    for (let y = 0; y < 6; y++) s = nextYear(s);
    expect(s.empires[0]!.grievance).toBe(1); expect(s.empires[1]!.grievance).toBe(0);
  });
  it('writes shorter letters before she comes', () => {
    const terse = (appetite: number): number => { let n = 0; for (let seed = 1; seed <= 60; seed++) { const s = round('sibylle', 'easy', seed); s.empires[0]!.appetite = appetite; const t = nextYear(s); if (t.envoys[0]!.terse) { n++; expect(viewOf(t)[0]!.tell).toBe(true); } } return n; };
    expect(terse(20)).toBe(0); expect(terse(60)).toBeGreaterThan(45);
  });
});

describe('charters', () => {
  const holding = (...c: CharterId[]): State => { const s = atMove('ottoline'); s.charters = c; s.standing = Math.min(2, c.length) as 0 | 1 | 2; return s; };
  it('come after one third and two thirds of the round, one of two each time', () => {
    for (const years of [8, 12, 14]) for (let seed = 1; seed <= 20; seed++) {
      let s = newRound(seed, { ...DIFFICULTY.easy, years, growth: 0.2 }); const at: number[] = [], own = { rng: seed };
      while (s.phase !== 'over' && s.phase !== 'congress') {
        if (s.phase === 'charter') {
          const offered = chartersOffered(s)!; at.push(s.year);
          expect(isLegal(s, { t: 'charter', c: 'fair' })).toBe(at.length === 1); expect(isLegal(s, { t: 'next' })).toBe(false);
          s = apply(s, { t: 'charter', c: offered[seed % 2]! }); expect(s.standing).toBe(at.length); expect(s.phase).toBe('envoys');
        } else s = apply(s, BOTS[1]!.choose(s, own));
      }
      if (s.phase === 'congress') { expect(at).toEqual(risesAfter(years).map((y) => y + 1)); expect(s.history.filter((y) => y.charter).map((y) => y.year)).toEqual(at); }
    }
  });
  it('nothing they allow can be done without them', () => {
    const kinds = (s: State): string[] => [...new Set(allActions(s).map((a) => a.a))].filter((k) => ['fair', 'post', 'doctorate', 'neutrality'].includes(k));
    expect(kinds(holding())).toEqual([]); expect(kinds(holding('post', 'university'))).toEqual(['post', 'doctorate']);
    for (const a of [{ a: 'fair' }, { a: 'post' }, { a: 'doctorate', e: 0 }, { a: 'neutrality' }] as Action[]) expect(blocked(holding(), a)).toBe('charter');
  });
  it('a fair costs per open road, calms those courts only, and not two years running', () => {
    const s0 = holding('fair'); s0.empires[2]!.road = false;
    expect(costOf(s0, { a: 'fair' })).toBe(2 * ACTION.fair.perRoad);
    const s = act(s0, { a: 'fair' });
    expect(s.empires.map((e) => e.appetite)).toEqual([30 + ACTION.fair.appetite, 30 + ACTION.fair.appetite, 30]); expect(s.trust).toBe(55 + ACTION.fair.trust);
    s.year += ACTION.fair.pause - 1; expect(blocked(s, { a: 'fair' })).toBe('lately'); s.year += 1; expect(blocked(s, { a: 'fair' })).toBe(null);
    for (const e of s.empires) e.road = false; expect(blocked(s, { a: 'fair' })).toBe('roads');
  });
  it('the post brings two secrets about two courts and every agenda; found out, it angers all three', () => {
    const s = act(holding('post'), { a: 'post' });
    expect(s.secrets).toHaveLength(2); expect(new Set(s.secrets.map((x) => x.about)).size).toBe(2); expect(s.empires.every((e) => e.agendaKnown)).toBe(true);
    const caught = find((seed) => { const t = holding('post'); t.rng = seed * 7919; const u = act(t, { a: 'post' }); return u.notes.some((n) => n.key === 'found.post') && u; });
    expect(caught.empires.map((e) => e.appetite)).toEqual([35, 35, 35]); expect(caught.trust).toBe(55 + ACTION.post.foundTrust);
  });
  it('a doctorate counts at the congress, once for each ruler', () => {
    const s0 = holding('fair', 'university'), s = act(s0, { a: 'doctorate', e: 1 });
    expect(blocked(s, { a: 'doctorate', e: 1 })).toBe('already'); expect(blocked(s, { a: 'doctorate', e: 2 })).toBe(null);
    expect(congressPoints(s, 1).find((x) => x.what === 'doctor')!.d).toBe(CONGRESS.doctor); expect(congressPoints(s, 2).some((x) => x.what === 'doctor')).toBe(false);
  });
  it('neutrality keeps everyone out for its term, ends guarantees, and fails in a year of lies', () => {
    const s0 = holding('fair', 'neutrality'); s0.empires[0]!.appetite = 95; s0.empires[1]!.guaranteeUntil = 2; s0.trust = ACTION.neutrality.trust;
    const s = act(s0, { a: 'neutrality' });
    expect(s.empires[1]!.guaranteeUntil).toBe(0); expect(EMPIRES.some((e) => allLit(lampsOf(s, e)))).toBe(false); expect(blocked(s, { a: 'guarantee', e: 1 })).toBe('neutral');
    expect(apply(s, { t: 'pass' }).outcome).toBe(null);
    const liar = clone(s); liar.lied = true; expect(neutral(liar)).toBe(false); expect(allLit(lampsOf(liar, 0))).toBe(true);
    s.year += ACTION.neutrality.years - 1; expect(neutral(s)).toBe(true); s.year += 1; expect(neutral(s)).toBe(false); expect(allLit(lampsOf(s, 0))).toBe(true);
    s0.trust -= 1; expect(blocked(s0, { a: 'neutrality' })).toBe('neutralTrust');
  });
});

describe('a round set up by the player', () => {
  const rules = (more: Partial<State['rules']>): State['rules'] => ({ ...DIFFICULTY[CUSTOM.like[more.preview ?? 'direction']], difficulty: 'custom', years: 8, ...more });
  it('follows every setting', () => {
    expect(newRound(1, rules({ startGold: 85 })).gold).toBe(85);
    const drift = (growth: number): number => { const s = newRound(1, rules({ growth }), ['ottoline', 'casimir', 'radomir']); s.year = 2; return yearlyDrift(s, 0).filter((x) => x.d > 0).reduce((a, x) => a + x.d, 0); };
    expect(drift(CUSTOM.growth.to)).toBeCloseTo(drift(CUSTOM.growth.from) * CUSTOM.growth.to / CUSTOM.growth.from);
    expect(viewOf(newRound(1, rules({ preview: 'none' })))[0]!.appetite).toBe(null);
    const found = (caught: number): number => { let n = 0; for (let seed = 1; seed <= 100; seed++) { const s = atMove('ottoline', 'normal', seed, { caught }); if (act(s, { a: 'forge', from: 0, to: 1 }).notes.some((x) => x.key === 'found.forgery')) n++; } return n; };
    expect(found(0)).toBe(0); expect(found(2)).toBeGreaterThan(40);
  });
  it('can be played to its end at both ends of every scale', () => {
    for (const growth of [CUSTOM.growth.from, CUSTOM.growth.to]) for (const startGold of [CUSTOM.startGold.from, CUSTOM.startGold.to]) for (const caught of [CUSTOM.caught.from, CUSTOM.caught.to]) for (const preview of ['exact', 'none'] as const) for (const bot of BOTS) {
      let s = newRound(startGold + 3, rules({ growth, startGold, caught, preview })); const own = { rng: 5 };
      while (s.phase !== 'over') s = apply(s, bot.choose(s, own));
      expect(s.outcome).not.toBe(null);
    }
  });
});

describe('the cast', () => {
  it('every ruler appears, wins wars, falls ill and is replaced by somebody new', () => {
    const seen = new Set<string>(), notes = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      let s = newRound(seed, { ...DIFFICULTY.normal, years: 12 }); const own = { rng: seed };
      while (s.phase !== 'over') { s = apply(s, BOTS[seed % BOTS.length]!.choose(s, own)); s.notes.forEach((n) => notes.add(n.key)); expect(new Set(s.empires.map((e) => e.ruler)).size).toBe(3); }
      s.empires.forEach((e) => seen.add(e.ruler));
    }
    expect([...seen].sort()).toEqual([...RULERS].sort());
    for (const k of ['ruler.died', 'regent.fell', 'tell.anselm', 'tell.isaura', 'invasion.appointment', 'invasion.siege', 'did.fair', 'did.post', 'did.doctorate', 'did.neutrality']) expect([...notes], k).toContain(k);
  });
  it('a player always has something legal to do', () => {
    const s = atMove('halvard'); s.gold = 0; expect(legalActions(s).length).toBeGreaterThan(0); expect(FORTRESS.max).toBe(2);
  });
});
