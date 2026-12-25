import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACTION, CONGRESS, DIFFICULTY, DRIFT, FORTRESS, LAMP, PROMISE, SPECIAL, TRUST } from '../config/balance.ts';
import { BOTS } from '../src/bots/bots.ts';
import { worldMove } from '../src/engine/world.ts';
import {
  allActions, allLit, apply, atWar, blocked, chartersOffered, clone, congressPoints, congressScore, credible, EMPIRES, guaranteeFlaw, isLegal, lampsOf, newRound, previewOf, step, viewOf, yearlyDrift,
} from '../src/engine/index.ts';
import type { Choice, RulerId, State } from '../src/engine/index.ts';

type Difficulty = keyof typeof DIFFICULTY;
const CAST: RulerId[] = ['ottoline', 'casimir', 'radomir'];
const round = (cast: RulerId[] = CAST, d: Difficulty = 'normal', seed = 7, more = {}): State => {
  const s = newRound(seed, { ...DIFFICULTY[d], years: 12, ...more }, cast);
  s.empires.forEach((e) => { e.agenda = 'vanity'; e.appetite = 30; e.strength = 60; });
  s.trust = 55; s.gold = 100; s.tension = [0, 0, 0];
  return s;
};
/** A round standing at the player's move, with nothing owed to the envoys. */
const atMove = (cast?: RulerId[], d?: Difficulty, more = {}): State => { const s = round(cast, d, 7, more); s.phase = 'move'; s.envoys = []; return s; };
const pass = (s: State): State => apply(s, { t: 'pass' });
const why = (s: State, e: 0 | 1 | 2) => yearlyDrift(s, e).map((x) => x.why);
const sum = (s: State, e: 0 | 1 | 2) => yearlyDrift(s, e).reduce((a, x) => a + x.d, 0);

describe('lamps', () => {
  it('wants you from 60', () => {
    const s = round();
    s.empires[0]!.appetite = 59; expect(lampsOf(s, 0).wants).toBe(false);
    s.empires[0]!.appetite = 60; expect(lampsOf(s, 0).wants).toBe(true);
  });
  it('free hands needs peace and strength 40', () => {
    const s = round();
    expect(lampsOf(s, 0).free).toBe(true);
    s.empires[0]!.strength = 39; expect(lampsOf(s, 0).free).toBe(false);
    s.empires[0]!.strength = 90; s.war = { a: 0, b: 1, years: 0 }; expect(lampsOf(s, 0).free).toBe(false);
    expect(lampsOf(s, 2).free).toBe(true);
  });
  it('a guarantee stops the others but not the guarantor', () => {
    const s = round();
    s.empires[1]!.guaranteeUntil = s.year;
    expect(EMPIRES.map((e) => lampsOf(s, e).unstopped)).toEqual([false, true, false]);
  });
  it('a guarantee is worthless from a court that is busy, weak, hungry, expired or not believed', () => {
    const base = round(); base.empires[1]!.guaranteeUntil = base.year;
    const broken = (f: (s: State) => void): boolean => { const s = clone(base); f(s); return credible(s, 1); };
    expect(credible(base, 1)).toBe(true);
    expect(broken((s) => { s.war = { a: 1, b: 2, years: 0 }; })).toBe(false);
    expect(broken((s) => { s.empires[1]!.strength = 39; })).toBe(false);
    expect(broken((s) => { s.empires[1]!.appetite = 60; })).toBe(false);
    expect(broken((s) => { s.year += 1; })).toBe(false);
    expect(broken((s) => { s.trust = 29; })).toBe(false);
  });
});

describe('invasion', () => {
  const lit = (d: Difficulty = 'hard', more = {}): State => { const s = atMove(CAST, d, more); s.empires[0]!.appetite = 80; return s; };
  it('annexes when all three lamps are lit', () => {
    const s = pass(lit());
    expect(s.outcome).toBe('annexed'); expect(s.annexedBy).toBe(0);
    expect(apply(s, { t: 'next' }).phase).toBe('over');
  });
  it('one dark lamp is enough', () => {
    const a = lit(); a.empires[0]!.appetite = 59;
    const b = lit(); b.empires[0]!.strength = 30;
    const c = lit(); c.empires[1]!.guaranteeUntil = c.year;
    const d = lit(); d.war = { a: 0, b: 2, years: 0 };
    for (const s of [a, b, c, d]) expect(pass(s).outcome).toBe(null);
  });
  it('is announced a year ahead on easy, then comes if the lamps stay lit', () => {
    let s = pass(lit('easy'));
    expect(s.outcome).toBe(null); expect(s.empires[0]!.armed).toBe(1);
    s.phase = 'move'; s.year = 2;
    expect(pass(s).outcome).toBe('annexed');
    s.empires[0]!.strength = 20;
    s = pass(s);
    expect(s.outcome).toBe(null); expect(s.empires[0]!.armed).toBe(0);
  });
  it('costs a fortress level and gold instead of the country', () => {
    const s0 = lit(); s0.fortress = 1; s0.plots[2] = 'fortress';
    const s = pass(s0);
    expect(s.outcome).toBe(null); expect(s.fortress).toBe(0); expect(s.plots[2]).toBe(null);
    expect(s.changes.find((c) => c.why === 'siege' && c.what === 'gold')!.d).toBe(-FORTRESS.siegeGold);
  });
  it('never comes from lamps the player could not see before moving', () => {
    let checked = 0;
    for (let seed = 1; seed <= 400; seed++) {
      let s = newRound(seed, { ...DIFFICULTY.hard, years: 12 });
      const own = { rng: seed };
      while (s.phase !== 'over') {
        const before = s.phase === 'move' ? EMPIRES.map((e) => allLit(lampsOf(s, e))) : null;
        s = apply(s, before ? { t: 'pass' } : BOTS[1]!.choose(s, own));
        if (before && s.annexedBy !== null) { expect(before[s.annexedBy]).toBe(true); checked++; }
      }
    }
    expect(checked).toBeGreaterThan(200);
  });
});

describe('roads', () => {
  const asked = (): State => { const s = round(CAST, 'easy'); s.phase = 'envoys'; s.envoys = [{ from: 0, kind: 'closeRoad', target: 2, amount: 0, returned: false, variant: 0 }]; return s; };
  it('a road closes only when you accept, and stays closed until a gift', () => {
    expect(apply(asked(), { t: 'envoy', i: 0, answer: 'refuse' }).empires[2]!.road).toBe(true);
    let s = apply(asked(), { t: 'envoy', i: 0, answer: 'accept' });
    expect(s.empires[2]!.road).toBe(false); expect(viewOf(s)[2]!.roadClosedBy).toBe(0);
    expect(previewOf(s, { t: 'act', action: { a: 'gift', e: 2 } }).roads).toEqual([{ e: 2, open: true }]);
    s = apply(s, { t: 'pass' }); expect(s.empires[2]!.road).toBe(false);
    s.phase = 'move'; s.actionsLeft = 2;
    s = apply(s, { t: 'act', action: { a: 'gift', e: 2 } });
    expect(s.empires[2]!.road).toBe(true); expect(viewOf(s)[2]!.roadClosedBy).toBe(null);
  });
  it('the offer says beforehand that the road will close', () => {
    expect(previewOf(asked(), { t: 'envoy', i: 0, answer: 'accept' }).roads).toEqual([{ e: 2, open: false }]);
  });
});

describe('explanations', () => {
  it('name the reason a guarantee does not count exactly when it does not', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const s = newRound(seed, { ...DIFFICULTY.normal, years: 12 }); const own = { rng: seed };
      while (s.phase !== 'over') {
        step(s, BOTS[1]!.choose(s, own));
        for (const e of EMPIRES) expect(guaranteeFlaw(s, e) !== null).toBe(s.empires[e]!.guaranteeUntil >= s.year && !credible(s, e));
      }
      const end = s.history[s.history.length - 1]!;
      expect(end.why).toHaveLength(3);
      if (s.phase === 'over' && s.outcome !== 'annexed') EMPIRES.forEach((e) => expect(s.signatures[e]).toBe(congressPoints(s, e).reduce((a, x) => a + x.d, 0) >= CONGRESS.sign));
    }
  });
});

describe('promises', () => {
  it('breaking one costs trust, adds a grievance and appetite', () => {
    const s0 = atMove(); s0.pledges = [{ kind: 'noFortress', to: 0, until: 5 }];
    const s = apply(s0, { t: 'act', action: { a: 'build', b: 'fortress' } });
    expect(s.trust).toBe(s0.trust + TRUST.broken);
    expect(s.empires[0]!.grievance).toBe(1);
    expect(s.empires[0]!.appetite).toBe(30 + PROMISE.brokenAppetite);
    expect(s.pledges).toEqual([]);
  });
  it('keeping one pays off when it ends', () => {
    const s0 = atMove(); s0.pledges = [{ kind: 'noFortress', to: 0, until: 1 }];
    const s = pass(s0);
    expect(s.changes.some((c) => c.why === 'keptPromise' && c.what === 'trust')).toBe(true);
    expect(s.pledges).toEqual([]);
  });
});

describe('rulers', () => {
  const war = (cast: RulerId[]): State => {
    const s = round(cast); s.phase = 'reckoning'; s.war = { a: 0, b: 1, years: 1 };
    s.empires[0]!.strength = 90; s.empires[1]!.strength = 40; s.empires[0]!.appetite = 50;
    return s;
  };
  it('Ottoline is calm the year she wins land, then hungrier than before', () => {
    const first = round(['ottoline', 'casimir', 'radomir']);
    const plain = sum(first, 0);
    const s = apply(war(['ottoline', 'casimir', 'radomir']), { t: 'next' });
    expect(s.war).toBe(null); expect(s.empires[0]!.conquests).toBe(1);
    expect(s.empires[0]!.appetite).toBeLessThan(35);
    expect(why(s, 0)).not.toContain('ottoline');
    const later = clone(first); later.empires[0]!.conquests = 1;
    expect(sum(later, 0)).toBeGreaterThan(plain);
  });
  it('anyone else who wins a war gets hungrier at once', () => {
    const s = apply(war(['florian', 'casimir', 'radomir']), { t: 'next' });
    expect(s.changes.some((c) => c.who === 0 && c.why === 'victory' && c.what === 'appetite' && c.d > 0)).toBe(true);
  });
  it('Ottoline sends a swan before she comes', () => {
    const s0 = round(CAST, 'easy'); s0.phase = 'reckoning'; s0.empires[0]!.appetite = 55;
    const s = apply(s0, { t: 'next' });
    expect(s.envoys[0]!.kind).toBe('swan'); expect(viewOf(s)[0]!.tell).toBe(true);
    s0.empires[0]!.strength = 20; // no army to send: the gift would warn of nothing
    expect(apply(s0, { t: 'next' }).envoys[0]!.kind).not.toBe('swan');
  });
  it('no court asks for the same thing two years running, unless it was stalled', () => {
    for (let seed = 1; seed <= 40; seed++) {
      let s = newRound(seed, { ...DIFFICULTY.normal, years: 12 });
      while (s.phase !== 'over') {
        const before = s.envoys;
        s = apply(s, s.phase === 'envoys' ? { t: 'envoy', i: s.envoys.findIndex((v) => !v.answer), answer: 'refuse' } : s.phase === 'move' ? { t: 'pass' } : s.phase === 'charter' ? { t: 'charter', c: chartersOffered(s)![seed % 2]! } : { t: 'next' });
        if (s.phase === 'news') for (const v of s.envoys) if (v.kind !== 'swan') expect(before.some((b) => b.from === v.from && b.kind === v.kind)).toBe(false);
      }
    }
  });
  it('a guarantee is only on offer when the court would give it, and says why not', () => {
    const s = atMove(); s.trust = 60; s.gold = 100;
    const ask = { a: 'guarantee', e: 1 } as const;
    s.empires[1]!.appetite = LAMP.wants - 1; s.empires[1]!.grievance = 0;
    expect(blocked(s, ask)).toBe(null);
    expect(apply(s, { t: 'act', action: ask }).empires[1]!.guaranteeUntil).toBe(s.year + 1);
    s.empires[1]!.appetite = LAMP.wants; expect(blocked(s, ask)).toBe('wants');
    s.empires[1]!.appetite = 30; s.empires[1]!.grievance = 2; expect(blocked(s, ask)).toBe('offended');
    s.empires[1]!.grievance = 0; s.trust = 35; expect(blocked(s, ask)).toBe('distrust');
  });
  it('Casimir stays below the lamp while his debt is moderate, and jumps above the limit', () => {
    const s = atMove(); s.empires[1]!.debt = SPECIAL.casimirLimit; s.empires[1]!.appetite = 48;
    const friend = clone(s); friend.phase = 'reckoning'; friend.envoys = [];
    expect(apply(friend, { t: 'next' }).empires[1]!.appetite).toBeLessThanOrEqual(SPECIAL.casimirCap);
    expect(why(s, 1)).toContain('casimirFriend');
    s.empires[1]!.debt = SPECIAL.casimirLimit + 1;
    expect(why(s, 1)).toContain('casimirLimit');
  });
  it('Casimir turns charming when one more loan would be too many', () => {
    const s0 = round(CAST, 'easy'); s0.phase = 'reckoning';
    const tells = (debt: number): boolean => { const s = clone(s0); s.empires[1]!.debt = debt; return apply(s, { t: 'next' }).notes.some((n) => n.key === 'tell.casimir'); };
    expect(tells(0)).toBe(false); expect(tells(48)).toBe(true);
  });
  it('Radomir is drawn by walls and by boredom', () => {
    const s = round(); const plain = sum(s, 2);
    s.fortress = 2; expect(sum(s, 2)).toBeGreaterThan(plain + 10);
    s.fortress = 0; s.empires[2]!.idleYears = 3; expect(sum(s, 2)).toBeGreaterThan(plain);
  });
  it('Florian needs a pretext: high trust denies it, low trust supplies it', () => {
    const s = round(['florian', 'casimir', 'radomir']);
    s.trust = SPECIAL.florianHighTrust; expect(sum(s, 0)).toBeLessThan(0);
    s.trust = SPECIAL.florianLowTrust - 1; expect(why(s, 0)).toContain('florianLow');
    const calm = sum(s, 0); s.empires[0]!.grievance = 1; expect(sum(s, 0)).toBeGreaterThan(calm);
  });
});

describe('war and secret support', () => {
  it('money for the loser keeps a war going that would have been won', () => {
    const s = atMove(); s.war = { a: 0, b: 1, years: 1 }; s.empires[0]!.strength = 72; s.empires[1]!.strength = 52;
    const alone = apply(pass(s), { t: 'next' });
    expect(alone.war).toBe(null); expect(alone.notes.some((n) => n.key === 'war.won')).toBe(true);
    const helped = apply(s, { t: 'act', action: { a: 'lend', e: 1 } });
    const next = apply(pass(helped), { t: 'next' });
    expect(next.war).not.toBe(null); expect(atWar(next, 0)).toBe(true);
  });
  it('a second gift in a row is worth less', () => {
    const s = atMove(); s.empires[0]!.agenda = 'road'; s.empires[0]!.appetite = 90;
    const a = apply(s, { t: 'act', action: { a: 'gift', e: 0 } });
    const b = apply(a, { t: 'act', action: { a: 'gift', e: 0 } });
    expect(90 - a.empires[0]!.appetite).toBe(-ACTION.gift.appetite);
    expect(a.empires[0]!.appetite - b.empires[0]!.appetite).toBeLessThan(-ACTION.gift.appetite * 0.6);
  });
});

describe('congress', () => {
  const end = (appetites: number[]): State => {
    const s = atMove(); s.phase = 'reckoning'; s.year = 12;
    s.empires.forEach((e, i) => { e.appetite = appetites[i]!; });
    return apply(s, { t: 'next' });
  };
  it('two signatures make you independent, one does not', () => {
    expect(end([10, 10, 90]).outcome).toBe('independent');
    expect(end([10, 90, 90]).outcome).toBe('protectorate');
    expect(end([10, 10, 90]).signatures).toEqual([true, true, false]);
  });
  it('a court forgives one grievance after quiet years, and a new one starts the wait again', () => {
    const year = (s: State, y: number): number => { s.year = y; worldMove(s); return s.empires[0]!.grievance; };
    const s = round(); s.empires[0]!.grievance = 2; s.empires[0]!.grievedIn = 1;
    const wait = DRIFT.forgives;
    expect(year(s, wait)).toBe(2); expect(year(s, 1 + wait)).toBe(1); expect(year(s, 2 + wait)).toBe(1); expect(year(s, 1 + 2 * wait)).toBe(0);
    expect(s.notes.some((n) => n.key === 'grievance.fades' && n.e === 0)).toBe(true);
  });
  it('grievances and an announced invasion count against you', () => {
    const s = round(); const plain = congressScore(s, 0);
    s.empires[0]!.grievance = 1; expect(congressScore(s, 0)).toBeLessThan(plain);
    s.empires[0]!.grievance = 0; s.empires[0]!.armed = 11; expect(congressScore(s, 0)).toBeLessThan(0);
  });
});

describe('the engine', () => {
  const play = (seed: number, bot = BOTS[0]!): { s: State; choices: Choice[] } => {
    let s = newRound(seed, { ...DIFFICULTY.normal, years: 12 });
    const own = { rng: seed }; const choices: Choice[] = [];
    while (s.phase !== 'over') { const c = bot.choose(s, own); choices.push(c); s = apply(s, c); }
    return { s, choices };
  };
  it('same seed and same choices give the same round, also through a save', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const { s, choices } = play(seed);
      let t = newRound(seed, { ...DIFFICULTY.normal, years: 12 });
      for (const c of choices) t = JSON.parse(JSON.stringify(apply(t, c))) as State;
      expect(t).toEqual(s);
    }
  });
  it('apply leaves the old state alone and refuses illegal choices', () => {
    const s = round(); const copy = clone(s);
    apply(s, { t: 'next' }); expect(s).toEqual(copy);
    expect(isLegal(s, { t: 'pass' })).toBe(false);
    expect(() => apply(s, { t: 'pass' })).toThrow();
  });
  it('previews never change the round and never show an unlucky discovery', () => {
    const s = atMove(); const copy = clone(s);
    for (const action of allActions(s)) if (isLegal(s, { t: 'act', action })) {
      const p = previewOf(s, { t: 'act', action });
      if (action.a === 'forge') expect(p.trust).toBe(0);
    }
    expect(s).toEqual(copy);
  });
  it('values stay between 0 and 100 and at most one war is fought', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = newRound(seed, { ...DIFFICULTY.hard, years: 14 }); const own = { rng: seed };
      while (s.phase !== 'over') {
        step(s, BOTS[3]!.choose(s, own));
        for (const v of [s.trust, ...s.tension, ...s.empires.flatMap((e) => [e.appetite, e.strength])]) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100); }
        expect(s.gold).toBeGreaterThanOrEqual(0); expect(s.pledges.length).toBeLessThanOrEqual(PROMISE.max);
      }
    }
  });
  it('does not depend on the interface', () => {
    for (const dir of ['src/engine', 'src/bots']) for (const f of readdirSync(dir)) {
      const code = readFileSync(`${dir}/${f}`, 'utf8');
      expect(code).not.toMatch(/from '.*(ui\/|preact|texts\/)/); expect(code).not.toMatch(/Math\.random|Date\.now/);
    }
  });
});
