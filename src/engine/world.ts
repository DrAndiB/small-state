import { ACTION, AGENDA, DRIFT, INN, LAMP, RULER, SPECIAL, SUCCESSION, WAR } from '../../config/balance.ts';
import { appetite, atWar, friendlyDebt, has, holdsGuarantee, note, PAIRS, pairIx, strength, tense, thirdOf, trust } from './core.ts';
import { drawEnvoys } from './envoys.ts';
import { between, chance, pick, rand } from './rng.ts';
import { crown, regentFalls } from './rulers.ts';
import type { EmpireIx, RulerId, State } from './types.ts';
import { EMPIRES } from './types.ts';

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
    case 'halvard': add(RULER.halvard.drift, 'halvard'); break;
    case 'isaura': add(RULER.isaura.drift, 'isaura'); break;
    case 'anselm': add(RULER.anselm.drift, 'anselm'); break;
    case 'sibylle': // what is not in writing is permitted
      if (holdsGuarantee(s, e) || s.pledges.some((x) => x.to === e)) add(S.sibylleTreaty, 'sibylleTreaty');
      else add(RULER.sibylle.drift, 'sibylle');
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
  regency(s);
  for (const e of EMPIRES) {
    const emp = s.empires[e]!;
    if (!atWar(s, e) && !fighting.includes(e)) strength(s, e, Math.max(0, Math.min(DRIFT.recovery, RULER[emp.ruler].cap - emp.strength)), 'recovery');
    emp.idleYears = atWar(s, e) || fighting.includes(e) ? 0 : emp.idleYears + 1;
    for (const x of yearlyDrift(s, e)) appetite(s, e, x.d, x.why);
    emp.spoiled = Math.max(0, Math.round((emp.spoiled - ACTION.gift.forgets) * 100) / 100);
    if (emp.debt) emp.debt = Math.max(0, emp.debt - SPECIAL.casimirForgets);
    if (emp.grievance > 0 && emp.ruler !== 'sibylle' && s.year - (emp.grievedIn ?? 1) >= DRIFT.forgives) { emp.grievance -= 1; emp.grievedIn = s.year; note(s, 'grievance.fades', { e }); }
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
  const old = s.empires[e]!.ruler;
  s.successionDone = true;
  crown(s, e);
  note(s, 'ruler.died', { e, what: old });
}

/** People ask how old the boy is. The next year they may get an answer. */
function regency(s: State): void {
  for (const e of EMPIRES) {
    const emp = s.empires[e]!;
    if (emp.ruler !== 'isaura') continue;
    if (emp.rumour) {
      if (chance(s, SPECIAL.isauraFalls)) regentFalls(s, e); else delete emp.rumour;
    } else if (s.year >= SUCCESSION.from && chance(s, SPECIAL.isauraRumour)) {
      emp.rumour = s.year;
      if (chance(s, s.rules.tell)) note(s, 'tell.isaura', { e });
    }
  }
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

const TELLS: readonly RulerId[] = ['casimir', 'radomir', 'florian', 'anselm'];
/** Rulers give themselves away before they come. */
function tells(s: State): void {
  for (const e of EMPIRES) {
    const emp = s.empires[e]!;
    // Ottoline and Sibylle do it by letter, Halvard by appointment, Isaura when people ask about birthdays
    if (atWar(s, e) || !TELLS.includes(emp.ruler)) continue;
    // Casimir's compliments follow his debt: they start when one more loan would be too many
    if (emp.ruler === 'casimir' ? emp.debt + ACTION.lend.debt <= SPECIAL.casimirLimit : emp.appetite < 50) continue;
    if (emp.ruler === 'radomir' && !s.fortress) continue;
    if (chance(s, s.rules.tell)) note(s, `tell.${emp.ruler}`, { e });
  }
  if (!s.notes.length) note(s, rand(s) < 0.5 ? 'quiet.court' : 'quiet.valley');
}
