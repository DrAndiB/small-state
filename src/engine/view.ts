import { LAMP } from '../../config/balance.ts';
import { allLit, lampsOf } from './core.ts';
import { perform } from './actions.ts';
import { clone, congressScore, step } from './round.ts';
import type { AgendaId, Choice, EmpireIx, Lamps, RulerId, State } from './types.ts';
import { EMPIRES } from './types.ts';

/** What the player may know about an empire. The interface and the computer players both work from this. */
export interface EmpireView {
  ruler: RulerId;
  lamps: Lamps;
  /** the first lamp flickers: this court is close to wanting you */
  flicker: boolean;
  /** exact on easy, to the nearest 5 on normal, null on hard */
  appetite: number | null;
  strength: number | null;
  agenda: AgendaId | null;
  agendaTarget: EmpireIx | null;
  guaranteeUntil: number;
  road: boolean;
  married: boolean;
  debt: number;
  grievance: number;
  armed: boolean;
  roadClosedBy: EmpireIx | null;
  /** would this court sign your independence today? Hidden on hard. */
  signs: boolean | null;
  tell: boolean;
}

const blur = (s: State, v: number): number | null =>
  s.rules.preview === 'exact' ? v : s.rules.preview === 'direction' ? Math.round(v / 5) * 5 : null;

export function viewOf(s: State): EmpireView[] {
  return EMPIRES.map((e) => {
    const emp = s.empires[e]!;
    return {
      ruler: emp.ruler, lamps: lampsOf(s, e), flicker: emp.appetite >= LAMP.nearWants && emp.appetite < LAMP.wants, appetite: blur(s, emp.appetite), strength: blur(s, emp.strength),
      agenda: emp.agendaKnown ? emp.agenda : null,
      agendaTarget: emp.agendaKnown && emp.agenda === 'rival' ? emp.agendaTarget : null,
      guaranteeUntil: emp.guaranteeUntil, road: emp.road, married: emp.married, debt: emp.debt,
      grievance: emp.grievance, armed: emp.armed > 0,
      roadClosedBy: emp.road ? null : emp.roadClosedBy ?? null,
      signs: s.rules.preview === 'none' ? null : congressScore(s, e) >= 0,
      tell: s.notes.some((n) => n.key === `tell.${emp.ruler}`) || s.envoys.some((v) => v.from === e && (v.kind === 'swan' || !!v.terse)),
    };
  });
}

export interface Preview {
  gold: number;
  trust: number;
  empires: { appetite: number; strength: number; lamps: Lamps; changed: (keyof Lamps)[] }[];
  tension: [number, number, number];
  /** courts that would add a grievance to their file */
  grievances: EmpireIx[];
  /** roads that open or close */
  roads: { e: EmpireIx; open: boolean }[];
}

/** What a choice does if nobody finds out. The year's end is not played, only the deed itself. */
export function previewOf(s: State, c: Choice): Preview {
  const before = EMPIRES.map((e) => lampsOf(s, e));
  const t: State & { sure?: boolean } = clone(s);
  t.sure = true;
  if (c.t === 'envoy') t.envoys.push({ ...t.envoys[c.i]!, answer: undefined });
  if (c.t === 'act') perform(t, c.action, s.actionsLeft === 1); // the deed alone, without the year's end
  else step(t, c);
  return {
    gold: t.gold - s.gold,
    trust: t.trust - s.trust,
    roads: EMPIRES.filter((e) => t.empires[e]!.road !== s.empires[e]!.road).map((e) => ({ e, open: t.empires[e]!.road })),
    grievances: EMPIRES.filter((e) => t.empires[e]!.ruler === s.empires[e]!.ruler && t.empires[e]!.grievance > s.empires[e]!.grievance),
    tension: t.tension.map((x, i) => x - s.tension[i]!) as [number, number, number],
    empires: EMPIRES.map((e) => {
      const lamps = lampsOf(t, e);
      return {
        appetite: t.empires[e]!.appetite - s.empires[e]!.appetite,
        strength: t.empires[e]!.strength - s.empires[e]!.strength,
        lamps,
        changed: (['wants', 'free', 'unstopped'] as const).filter((k) => lamps[k] !== before[e]![k]),
      };
    }),
  };
}

export const danger = (s: State): EmpireIx[] => EMPIRES.filter((e) => allLit(lampsOf(s, e)));
