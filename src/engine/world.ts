import { ACTION, AGENDA, DRIFT, INN, LAMP, RULER, SPECIAL, START, SUCCESSION, WAR } from '../../config/balance.ts';
import { appetite, atWar, friendlyDebt, has, note, others, PAIRS, pairIx, strength, tense, thirdOf, trust } from './core.ts';
import { drawEnvoys } from './envoys.ts';
import { between, chance, pick, rand } from './rng.ts';
import type { AgendaId, Empire, EmpireIx, RulerId, State } from './types.ts';
import { EMPIRES } from './types.ts';

export const RULERS: readonly RulerId[] = ['ottoline', 'casimir', 'radomir', 'florian'];
export const AGENDAS: readonly AgendaId[] = ['rival', 'road', 'vanity', 'purse'];

export function newEmpire(s: State, e: EmpireIx, ruler: RulerId): Empire {
  return {
    ruler, agenda: pick(s, AGENDAS), agendaTarget: pick(s, others(e)), agendaKnown: false,
    appetite: between(s, START.appetite[0]!, START.appetite[1]!), strength: RULER[ruler].strength + between(s, -5, 5),
    grievance: 0, guaranteeUntil: 0, road: true, married: false, debt: 0, armed: 0,
    conquests: 0, calmUntil: 0, idleYears: 0, spoiled: 0,
  };
}

/** What this court's appetite does by itself in a year, split by reason. */
export function yearlyDrift(s: State, e: EmpireIx): { d: number; why: string }[] {
  const emp = s.empires[e]!;
  const list: { d: number; why: string }[] = [];
  const add = (d: number, why: string): void => { if (d) list.push({ d, why }); };
  const S = SPECIAL;
  switch (emp.ruler) {
    case 'ottoline':
      if (emp.calmUntil < s.year) add(RULER.ottoline.drift + emp.conquests * S.ottolineHungerPerWin, 'ottoline');
      break;
    case 'casimir':
      if (friendlyDebt(emp.debt)) add(S.casimirFriend, 'casimirFriend');
      else if (emp.debt > S.casimirLimit) add(S.casimirOverLimit, 'casimirLimit');
      else add(RULER.casimir.drift, 'casimir');
      break;
    case 'radomir':
      add(s.fortress * S.radomirPerWall, 'radomirWalls');
      add(Math.min(S.radomirIdleMax, RULER.radomir.drift + emp.idleYears * S.radomirIdle), 'radomirIdle');
      if (!s.fortress && s.plots.filter(Boolean).length < 2) add(S.radomirBored, 'radomirBored');
      break;
    case 'florian':
      if (s.trust >= S.florianHighTrust) add(S.florianHigh, 'florianHigh');
      else add(s.trust < S.florianLowTrust ? S.florianLow : RULER.florian.drift, s.trust < S.florianLowTrust ? 'florianLow' : 'florian');
      add(emp.grievance * S.florianPerGrievance, 'florianPretext');
      break;
  }
  if (atWar(s, e)) add(DRIFT.war, 'busy');
  if (emp.road) { add(DRIFT.road, 'road'); if (has(s, 'warehouse')) add(DRIFT.warehouse, 'warehouse'); }
  if (emp.married) add(DRIFT.married, 'family');
  if (has(s, 'toll')) add(DRIFT.tollHouse, 'tollHouse');
  add(DRIFT.tolls[s.tolls]!, 'tolls');
  if (emp.ruler !== 'florian') add(emp.grievance * DRIFT.grievance, 'grievance');
  if (emp.agenda === 'road') add(emp.road ? AGENDA.roadOpen : AGENDA.roadClosed, 'agendaRoad');
  if (emp.agenda === 'purse' && s.gold > AGENDA.purseGold) add(AGENDA.purse, 'agendaPurse');
  return list.map((x) => (x.d > 0 ? { ...x, d: x.d * s.rules.growth * (1 + (DRIFT.escalation * (s.year - 1)) / (s.rules.years - 1)) } : x));
}

/**
 * Everything the empires do on their own. Runs at the start of a year and only then, so a player
 * always sees a war end before the choice that has to answer it.
 */
export function worldMove(s: State): void {
  const fighting = s.war ? [s.war.a, s.war.b] : [];
  if (s.war) fight(s);
  succession(s);
  for (const e of EMPIRES) {
    const emp = s.empires[e]!;
    if (!atWar(s, e) && !fighting.includes(e)) strength(s, e, Math.max(0, Math.min(DRIFT.recovery, RULER[emp.ruler].cap - emp.strength)), 'recovery');
    emp.idleYears = atWar(s, e) || fighting.includes(e) ? 0 : emp.idleYears + 1;
    for (const x of yearlyDrift(s, e)) appetite(s, e, x.d, x.why);
    emp.spoiled = Math.max(0, Math.round((emp.spoiled - ACTION.gift.forgets) * 100) / 100);
    if (emp.debt) emp.debt = Math.max(0, emp.debt - SPECIAL.casimirForgets);
    if (emp.grievance > 0 && s.year - (emp.grievedIn ?? 1) >= DRIFT.forgives) { emp.grievance -= 1; emp.grievedIn = s.year; note(s, 'grievance.fades', { e }); }
  }
  borders(s);
  inn(s);
  s.envoys = drawEnvoys(s);
  tells(s);
}

function fight(s: State): void {
  const war = s.war!;
  const { a, b } = war;
  war.years += 1;
  const lossA = between(s, WAR.loss[0]!, WAR.loss[1]!);
  const lossB = between(s, WAR.loss[0]!, WAR.loss[1]!);
  const A = s.empires[a]!, B = s.empires[b]!;
  const weaker = A.strength <= B.strength ? a : b;
  strength(s, a, -lossA - (weaker === a ? WAR.weakerLoss : 0), 'war');
  strength(s, b, -lossB - (weaker === b ? WAR.weakerLoss : 0), 'war');
  const lead = A.strength - B.strength;
  const winner = lead > 0 ? a : b;
  const loser = winner === a ? b : a;
  if (Math.abs(lead) >= WAR.decisive || (s.empires[loser]!.strength <= WAR.collapse && Math.abs(lead) >= WAR.decisive / 2)) {
    s.war = null;
    const W = s.empires[winner]!;
    W.conquests += 1;
    strength(s, winner, Math.max(0, Math.min(WAR.winnerStrength, RULER[W.ruler].cap - W.strength)), 'victory');
    if (W.ruler === 'ottoline') { W.calmUntil = s.year; appetite(s, winner, SPECIAL.ottolineCalm, 'ottolineCalm'); }
    else appetite(s, winner, WAR.winnerAppetite, 'victory');
    appetite(s, loser, WAR.loserAppetite, 'defeat');
    s.tension[pairIx(a, b)] = WAR.after;
    tense(s, winner, thirdOf(a, b), WAR.envy);
    note(s, 'war.won', { e: winner, f: loser });
  } else if (A.strength < LAMP.free && B.strength < LAMP.free) {
    s.war = null;
    s.tension[pairIx(a, b)] = WAR.after;
    note(s, 'war.exhausted', { e: a, f: b });
  } else note(s, 'war.goes', { e: winner, f: loser });
}

function succession(s: State): void {
  if (s.successionDone || s.year < SUCCESSION.from || !chance(s, SUCCESSION.chance)) return;
  const e = pick(s, EMPIRES);
  if (atWar(s, e)) return;
  const old = s.empires[e]!;
  const heir = RULERS.find((r) => !s.empires.some((x) => x.ruler === r));
  if (!heir) return;
  s.successionDone = true;
  note(s, 'ruler.died', { e, what: old.ruler });
  s.empires[e] = { ...newEmpire(s, e, heir), appetite: SUCCESSION.appetite, strength: old.strength, road: old.road };
  s.pledges = s.pledges.filter((p) => p.to !== e);
  s.envoys = s.envoys.filter((v) => v.from !== e);
}

function borders(s: State): void {
  for (const [a, b] of PAIRS) {
    if (s.war && pairIx(s.war.a, s.war.b) === pairIx(a, b)) continue;
    tense(s, a, b, between(s, WAR.drift[0]!, WAR.drift[1]!) + RULER[s.empires[a]!.ruler].tension + RULER[s.empires[b]!.ruler].tension);
  }
  if (s.war) return;
  const ready = PAIRS.filter(([a, b]) => s.tension[pairIx(a, b)] >= WAR.threshold
    && s.empires[a]!.strength >= LAMP.free && s.empires[b]!.strength >= LAMP.free)
    .sort((x, y) => s.tension[pairIx(...y)] - s.tension[pairIx(...x)]);
  if (ready.length && chance(s, WAR.chance)) {
    const [a, b] = ready[0]!;
    s.war = { a, b, years: 0 };
    for (const e of [a, b]) {
      const emp = s.empires[e]!;
      if (emp.armed) { emp.armed = 0; note(s, 'invasion.off', { e }); }
    }
    note(s, 'war.starts', { e: a, f: b });
  }
}

function inn(s: State): void {
  if (!has(s, 'inn')) return;
  if (s.year > s.innYear && (s.year - s.innYear) % INN.every === 0 && s.secrets.length < ACTION.gather.hand) {
    const about = pick(s, EMPIRES);
    s.secrets.push({ id: s.nextSecret++, about });
    note(s, 'inn.secret', { e: about });
  }
  if (chance(s, INN.leak * s.rules.caught)) {
    const e = pick(s, EMPIRES);
    trust(s, INN.leakTrust, 'innLeak');
    appetite(s, e, INN.leakAppetite, 'innLeak');
    note(s, 'inn.leak', { e });
  }
}

/** Rulers give themselves away before they come. Ottoline does it through her envoy (see envoys.ts). */
function tells(s: State): void {
  for (const e of EMPIRES) {
    const emp = s.empires[e]!;
    if (atWar(s, e) || emp.ruler === 'ottoline') continue;
    // Casimir's compliments follow his debt: they start when one more loan would be too many
    if (emp.ruler === 'casimir' ? emp.debt + ACTION.lend.debt <= SPECIAL.casimirLimit : emp.appetite < 50) continue;
    if (emp.ruler === 'radomir' && !s.fortress) continue;
    if (chance(s, s.rules.tell)) note(s, `tell.${emp.ruler}`, { e });
  }
  if (!s.notes.length) note(s, rand(s) < 0.5 ? 'quiet.court' : 'quiet.valley');
}
