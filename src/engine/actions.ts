import { ACTION, AGENDA, BUILDING, FORTRESS, LAMP, RULER } from '../../config/balance.ts';
import { appetite, atWar, discovered, enemyOf, favour, gold, grieve, has, holdsGuarantee, neutral, note, others, strength, tense, trust } from './core.ts';
import { breakPromises } from './promises.ts';
import { rand } from './rng.ts';
import { regentFalls } from './rulers.ts';
import type { Action, BuildingId, EmpireIx, State, TollLevel } from './types.ts';
import { EMPIRES } from './types.ts';

export const BUILDINGS: readonly BuildingId[] = ['toll', 'warehouse', 'inn', 'chancery', 'opera', 'fortress'];

export function costOf(s: State, a: Action): number {
  switch (a.a) {
    case 'gift': return ACTION.gift.cost;
    case 'guarantee': return ACTION.guarantee.cost;
    case 'marriage': return ACTION.marriage.cost;
    case 'lend': return ACTION.lend.cost;
    case 'gather': return ACTION.gather.cost;
    case 'forge': return ACTION.forge.cost;
    case 'rebels': return ACTION.rebels.cost;
    case 'build': return BUILDING[a.b].cost;
    case 'fair': return ACTION.fair.perRoad * s.empires.filter((e) => e.road).length;
    case 'post': return ACTION.post.cost;
    case 'doctorate': return ACTION.doctorate.cost;
    case 'neutrality': return ACTION.neutrality.cost;
    default: return 0;
  }
}

/** Why a court would not vouch for you, or null. All of it is on the player's screen, so nobody has to waste a move to find out. */
export function guaranteeRefusal(s: State, e: EmpireIx): string | null {
  const emp = s.empires[e]!;
  if (emp.appetite >= LAMP.wants) return 'wants';
  if (emp.grievance >= ACTION.guarantee.grievances) return 'offended';
  return s.trust < RULER[emp.ruler].guaranteeTrust ? 'distrust' : null;
}

/** Why an action is impossible right now, or null. Only uses what the player can see. */
export function blocked(s: State, a: Action): string | null {
  if (s.gold < costOf(s, a)) return 'gold';
  switch (a.a) {
    case 'guarantee':
      if (s.trust < LAMP.trust) return 'trust';
      if (atWar(s, a.e)) return 'war';
      if (s.empires[a.e]!.guaranteeUntil > s.year) return 'already';
      return neutral(s) ? 'neutral' : guaranteeRefusal(s, a.e);
    case 'marriage':
      if (s.empires[a.e]!.married) return 'already';
      if (s.empires.filter((e) => e.married).length >= ACTION.marriage.max) return 'relatives';
      return null;
    case 'gather': return s.secrets.length >= ACTION.gather.hand ? 'hand' : null;
    case 'sell': {
      const card = s.secrets.find((x) => x.id === a.secret);
      return !card || card.about === a.to ? 'secret' : null;
    }
    case 'blackmail': return s.secrets.some((x) => x.id === a.secret) ? null : 'secret';
    case 'forge': return a.from === a.to ? 'same' : s.war && atWar(s, a.from) && enemyOf(s, a.from) === a.to ? 'war' : null;
    case 'tolls': return a.level === s.tolls ? 'already' : null;
    case 'build':
      if (a.b === 'fortress' && has(s, 'fortress')) return s.fortress >= FORTRESS.max ? 'max' : null;
      if (has(s, a.b)) return 'already';
      return s.plots.includes(null) ? null : 'plots';
    case 'fair': return !s.charters.includes('fair') ? 'charter' : !s.empires.some((e) => e.road) ? 'roads' : lately(s, s.fairIn, ACTION.fair.pause) ? 'lately' : null;
    case 'post': return !s.charters.includes('post') ? 'charter' : s.secrets.length >= ACTION.gather.hand ? 'hand' : null;
    case 'doctorate': return !s.charters.includes('university') ? 'charter' : s.empires[a.e]!.doctor ? 'already' : null;
    case 'neutrality': return !s.charters.includes('neutrality') ? 'charter' : lately(s, s.neutralIn, ACTION.neutrality.pause) ? 'lately' : s.trust < ACTION.neutrality.trust ? 'neutralTrust' : null;
    default: return null;
  }
}

/** some things can't be done again at once */
const lately = (s: State, year: number, pause: number): boolean => year > 0 && s.year - year < pause;

export function allActions(s: State): Action[] {
  const list: Action[] = [];
  for (const e of EMPIRES) {
    list.push({ a: 'gift', e }, { a: 'guarantee', e }, { a: 'marriage', e }, { a: 'lend', e }, { a: 'gather', e }, { a: 'rebels', e });
    for (const f of others(e)) list.push({ a: 'forge', from: e, to: f });
  }
  for (const c of s.secrets) {
    list.push({ a: 'blackmail', secret: c.id });
    for (const f of others(c.about)) list.push({ a: 'sell', secret: c.id, to: f });
  }
  for (const level of [0, 1, 2] as TollLevel[]) list.push({ a: 'tolls', level });
  for (const b of BUILDINGS) list.push({ a: 'build', b });
  if (s.charters.includes('fair')) list.push({ a: 'fair' });
  if (s.charters.includes('post')) list.push({ a: 'post' });
  if (s.charters.includes('university')) for (const e of EMPIRES) list.push({ a: 'doctorate', e });
  if (s.charters.includes('neutrality')) list.push({ a: 'neutrality' });
  return list;
}
export const legalActions = (s: State): Action[] => allActions(s).filter((a) => !blocked(s, a));

export function grantGuarantee(s: State, e: EmpireIx, others_: number): void {
  s.empires[e]!.guaranteeUntil = s.year + ACTION.guarantee.years - 1;
  breakPromises(s, { kind: 'noGuarantee', target: e });
  for (const o of others(e)) appetite(s, o, others_, 'guaranteeOffence');
  favour(s, e);
}

export function marry(s: State, e: EmpireIx, why: string): void {
  s.empires[e]!.married = true;
  appetite(s, e, ACTION.marriage.appetite, why);
  for (const o of others(e)) appetite(s, o, ACTION.marriage.others, 'marriageEnvy');
  favour(s, e);
}

export function lendTo(s: State, e: EmpireIx, why: string): void {
  const emp = s.empires[e]!;
  emp.debt += ACTION.lend.debt;
  strength(s, e, ACTION.lend.strength, 'loan');
  appetite(s, e, ACTION.lend.appetite, why);
  favour(s, e, 0.5);
  const foe = enemyOf(s, e);
  if (foe !== null && discovered(s, ACTION.lend.found)) {
    appetite(s, foe, ACTION.lend.foundAppetite, 'loanFound');
    note(s, 'found.loan', { e: foe, f: e });
  }
}

/** `last`: this is the second action of the year, the one Anselm remembers. */
export function perform(s: State & { lastWord?: boolean }, a: Action, last = false): void {
  if (last) s.lastWord = true;
  deed(s, a);
  delete s.lastWord;
}

function deed(s: State, a: Action): void {
  gold(s, -costOf(s, a), `cost.${a.a}`);
  switch (a.a) {
    case 'gift': {
      const emp = s.empires[a.e]!;
      const d = ACTION.gift.appetite * ACTION.gift.spoils ** emp.spoiled * (emp.agenda === 'vanity' ? AGENDA.vanityGift : 1);
      appetite(s, a.e, d, emp.spoiled >= 1 ? 'giftRepeated' : 'gift');
      emp.spoiled += 1;
      if (!emp.road) { emp.road = true; note(s, 'road.reopened', { e: a.e }); }
      favour(s, a.e, 0.5);
      note(s, 'did.gift', { e: a.e });
      break;
    }
    case 'guarantee': grantGuarantee(s, a.e, ACTION.guarantee.others); note(s, 'did.guarantee', { e: a.e }); break;
    case 'marriage': marry(s, a.e, 'marriage'); note(s, 'did.marriage', { e: a.e }); break;
    case 'lend': lendTo(s, a.e, 'loan'); note(s, 'did.lend', { e: a.e }); break;
    case 'gather': {
      const emp = s.empires[a.e]!;
      emp.agendaKnown = true;
      s.secrets.push({ id: s.nextSecret++, about: a.e });
      note(s, 'did.gather', { e: a.e, what: emp.agenda, f: emp.agenda === 'rival' ? emp.agendaTarget : undefined });
      if (discovered(s, ACTION.gather.found)) {
        appetite(s, a.e, ACTION.gather.foundAppetite, 'spyFound');
        trust(s, ACTION.gather.foundTrust, 'spyFound');
        note(s, 'found.spy', { e: a.e });
      }
      break;
    }
    case 'sell': {
      const card = s.secrets.find((x) => x.id === a.secret)!;
      s.secrets = s.secrets.filter((x) => x !== card);
      gold(s, ACTION.sell.gold, 'secretSold');
      tense(s, card.about, a.to, ACTION.sell.tension);
      note(s, 'did.sell', { e: card.about, f: a.to });
      if (s.empires[card.about]!.ruler === 'isaura') { regentFalls(s, card.about); break; } // there is only one secret in Corvane
      if (discovered(s, ACTION.sell.found)) {
        appetite(s, card.about, ACTION.sell.foundAppetite, 'saleFound');
        trust(s, ACTION.sell.foundTrust, 'saleFound');
        s.lied = true;
        note(s, 'found.sale', { e: card.about });
      }
      break;
    }
    case 'blackmail': {
      const card = s.secrets.find((x) => x.id === a.secret)!;
      s.secrets = s.secrets.filter((x) => x !== card);
      appetite(s, card.about, ACTION.blackmail.appetite, 'blackmail');
      trust(s, ACTION.blackmail.trust, 'blackmail');
      grieve(s, card.about);
      note(s, 'did.blackmail', { e: card.about });
      break;
    }
    case 'forge':
      if (discovered(s, ACTION.forge.found, true)) {
        trust(s, ACTION.forge.foundTrust, 'forgeryFound');
        appetite(s, a.from, ACTION.forge.foundAppetite, 'forgeryFound');
        appetite(s, a.to, ACTION.forge.foundAppetite, 'forgeryFound');
        s.lied = true;
        note(s, 'found.forgery', { e: a.from, f: a.to });
      } else {
        tense(s, a.from, a.to, ACTION.forge.tension);
        note(s, 'did.forge', { e: a.from, f: a.to });
      }
      break;
    case 'rebels':
      strength(s, a.e, ACTION.rebels.strength, 'rebels');
      note(s, 'did.rebels', { e: a.e });
      if (discovered(s, ACTION.rebels.found)) {
        appetite(s, a.e, ACTION.rebels.foundAppetite, 'rebelsFound');
        trust(s, ACTION.rebels.foundTrust, 'rebelsFound');
        grieve(s, a.e);
        s.lied = true;
        note(s, 'found.rebels', { e: a.e });
      }
      break;
    case 'tolls':
      s.tolls = a.level;
      if (a.level > 0) breakPromises(s, { kind: 'lowTolls' });
      note(s, 'did.tolls', { n: a.level });
      break;
    case 'build':
      if (a.b === 'fortress') { s.fortress += 1; breakPromises(s, { kind: 'noFortress' }); }
      if (!has(s, a.b)) s.plots[s.plots.indexOf(null)] = a.b;
      if (a.b === 'inn') s.innYear = s.year;
      note(s, 'did.build', { what: a.b, n: s.fortress });
      break;
    case 'fair':
      s.fairIn = s.year;
      for (const e of EMPIRES) if (s.empires[e]!.road) appetite(s, e, ACTION.fair.appetite, 'fair');
      trust(s, ACTION.fair.trust, 'fair');
      note(s, 'did.fair');
      break;
    case 'post': {
      for (const emp of s.empires) emp.agendaKnown = true;
      const about = [...EMPIRES]; about.splice(Math.floor(rand(s) * 3), 1);
      for (const e of about) if (s.secrets.length < ACTION.gather.hand) s.secrets.push({ id: s.nextSecret++, about: e });
      note(s, 'did.post');
      if (discovered(s, ACTION.post.found)) {
        for (const e of EMPIRES) appetite(s, e, ACTION.post.foundAppetite, 'postFound');
        trust(s, ACTION.post.foundTrust, 'postFound');
        s.lied = true;
        note(s, 'found.post');
      }
      break;
    }
    case 'doctorate':
      s.empires[a.e]!.doctor = true;
      appetite(s, a.e, ACTION.doctorate.appetite * (s.empires[a.e]!.agenda === 'vanity' ? AGENDA.vanityGift : 1), 'doctorate');
      favour(s, a.e, 0.5);
      note(s, 'did.doctorate', { e: a.e });
      break;
    case 'neutrality':
      s.neutralIn = s.year;
      for (const emp of s.empires) emp.guaranteeUntil = 0;
      note(s, 'did.neutrality');
      break;
  }
}

export const guaranteeActive = holdsGuarantee;
