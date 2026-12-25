import { RULER, START, SUCCESSION } from '../../config/balance.ts';
import { note, others } from './core.ts';
import { between, pick } from './rng.ts';
import type { AgendaId, Empire, EmpireIx, RulerId, State } from './types.ts';

export const RULERS: readonly RulerId[] = ['ottoline', 'casimir', 'radomir', 'florian', 'halvard', 'isaura', 'anselm', 'sibylle'];
export const AGENDAS: readonly AgendaId[] = ['rival', 'road', 'vanity', 'purse'];

export function newEmpire(s: State, e: EmpireIx, ruler: RulerId): Empire {
  return {
    ruler, agenda: pick(s, AGENDAS), agendaTarget: pick(s, others(e)), agendaKnown: false,
    appetite: between(s, START.appetite[0]!, START.appetite[1]!), strength: RULER[ruler].strength + between(s, -5, 5),
    grievance: 0, guaranteeUntil: 0, road: true, married: false, debt: 0, armed: 0,
    conquests: 0, calmUntil: 0, idleYears: 0, spoiled: 0,
  };
}

/** Someone who was not in the round takes over a throne. Whatever the old ruler felt, owed or promised is gone. */
export function crown(s: State, e: EmpireIx): void {
  const old = s.empires[e]!;
  const heir = pick(s, RULERS.filter((r) => !s.empires.some((x) => x.ruler === r)));
  s.empires[e] = { ...newEmpire(s, e, heir), appetite: SUCCESSION.appetite, strength: old.strength, road: old.road, ...(old.roadClosedBy !== undefined && { roadClosedBy: old.roadClosedBy }) };
  s.pledges = s.pledges.filter((p) => p.to !== e);
}

/** The boy is not eleven. Isaura falls, and nobody knows the heir. */
export function regentFalls(s: State, e: EmpireIx): void {
  crown(s, e);
  note(s, 'regent.fell', { e });
}
