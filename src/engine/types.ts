// The vocabulary of the rules. Nothing in src/engine may import from the interface or use the browser.

export type EmpireIx = 0 | 1 | 2;
export const EMPIRES: readonly EmpireIx[] = [0, 1, 2];

export type RulerId = 'ottoline' | 'casimir' | 'radomir' | 'florian' | 'halvard' | 'isaura' | 'anselm' | 'sibylle';
export type AgendaId = 'rival' | 'road' | 'vanity' | 'purse';
export type BuildingId = 'toll' | 'warehouse' | 'inn' | 'chancery' | 'opera' | 'fortress';
export type TollLevel = 0 | 1 | 2;
/** A right the country gains when it rises in standing. Each one unlocks an action. */
export type CharterId = 'fair' | 'post' | 'university' | 'neutrality';
export type Difficulty = 'easy' | 'normal' | 'hard' | 'custom';
export type Phase = 'news' | 'charter' | 'envoys' | 'move' | 'reckoning' | 'congress' | 'over';
export type Outcome = 'independent' | 'protectorate' | 'annexed';

export interface Rules {
  difficulty: Difficulty;
  years: number;
  startGold: number;
  /** multiplies every yearly rise in appetite */
  growth: number;
  /** what the player is shown of the empires and of the effect of an action */
  preview: 'exact' | 'direction' | 'none';
  /** multiplies the chance that a lie or plot is discovered */
  caught: number;
  /** chance that an empire announces an invasion a year ahead instead of coming at once */
  warning: number;
  /** chance that a ruler's tell shows in a year when it could */
  tell: number;
  /** agendas revealed at the start */
  revealed: number;
}

export interface Empire {
  ruler: RulerId;
  /** hidden second motive, drawn per round */
  agenda: AgendaId;
  /** the empire an agenda of 'rival' is aimed at */
  agendaTarget: EmpireIx;
  agendaKnown: boolean;
  appetite: number;
  strength: number;
  grievance: number;
  /** the year of the last offence, or of the last one forgiven */
  grievedIn?: number;
  /** last year in which this empire's guarantee of you counts; 0 = none */
  guaranteeUntil: number;
  road: boolean;
  /** the court that asked for the road to be closed */
  roadClosedBy?: EmpireIx;
  married: boolean;
  debt: number;
  /** year in which it announced an invasion; 0 = none */
  armed: number;
  /** wars won outright */
  conquests: number;
  calmUntil: number;
  idleYears: number;
  /** gifts it still remembers; they make the next one worth less */
  spoiled: number;
  /** Isaura: the year in which people began to ask about the boy's age */
  rumour?: number;
  /** holds an honorary doctorate from your university */
  doctor?: boolean;
}

export interface War { a: EmpireIx; b: EmpireIx; years: number }
export interface Secret { id: number; about: EmpireIx }

export type PromiseKind = 'lowTolls' | 'noFortress' | 'noGuarantee';
export interface Pledge { kind: PromiseKind; to: EmpireIx; target?: EmpireIx; until: number }

export type EnvoyKind =
  | 'tribute' | 'lowTolls' | 'noFortress' | 'noGuarantee' | 'closeRoad' | 'passage' | 'loan'
  | 'subsidy' | 'offerGuarantee' | 'offerTrade' | 'offerMarriage' | 'swan';
export type Answer = 'accept' | 'refuse' | 'stall';

export interface Envoy {
  from: EmpireIx;
  kind: EnvoyKind;
  target?: EmpireIx;
  amount: number;
  /** a demand that was stalled last year and cannot be stalled again */
  returned: boolean;
  variant: number;
  /** Sibylle's tell: a letter of few words */
  terse?: boolean;
  answer?: Answer;
}

export type Action =
  | { a: 'gift'; e: EmpireIx }
  | { a: 'guarantee'; e: EmpireIx }
  | { a: 'marriage'; e: EmpireIx }
  | { a: 'lend'; e: EmpireIx }
  | { a: 'gather'; e: EmpireIx }
  | { a: 'sell'; secret: number; to: EmpireIx }
  | { a: 'blackmail'; secret: number }
  | { a: 'forge'; from: EmpireIx; to: EmpireIx }
  | { a: 'rebels'; e: EmpireIx }
  | { a: 'tolls'; level: TollLevel }
  | { a: 'build'; b: BuildingId }
  | { a: 'fair' }
  | { a: 'post' }
  | { a: 'doctorate'; e: EmpireIx }
  | { a: 'neutrality' };

export type Choice =
  | { t: 'next' }
  | { t: 'envoy'; i: number; answer: Answer }
  | { t: 'act'; action: Action }
  | { t: 'pass' }
  | { t: 'charter'; c: CharterId };

/** One line of news or reckoning. The interface turns the key into text. */
export interface Note {
  key: string;
  e?: EmpireIx;
  f?: EmpireIx;
  n?: number;
  what?: string;
  variant: number;
}

/** Why a value moved. Kept for the current year so the map can always explain itself. */
export interface Change { who: EmpireIx | 'you'; what: 'appetite' | 'strength' | 'trust' | 'gold'; d: number; why: string }

export interface Lamps { wants: boolean; free: boolean; unstopped: boolean }

export interface YearRecord {
  year: number;
  lamps: Lamps[];
  gold: number;
  trust: number;
  answers: { from: EmpireIx; kind: EnvoyKind; answer: Answer }[];
  actions: Action[];
  events: string[];
  charter?: CharterId;
  /** the two empires at war at the end of this year */
  war?: [EmpireIx, EmpireIx];
  /** what moved each court's appetite in this year, by reason */
  why?: Record<string, number>[];
}

export interface State {
  v: number;
  seed: number;
  rng: number;
  rules: Rules;
  year: number;
  phase: Phase;
  gold: number;
  trust: number;
  tolls: TollLevel;
  empires: Empire[];
  /** tension on the borders 0-1, 0-2, 1-2 */
  tension: [number, number, number];
  war: War | null;
  secrets: Secret[];
  nextSecret: number;
  pledges: Pledge[];
  plots: (BuildingId | null)[];
  fortress: number;
  /** 0 county, 1 duchy, 2 principality */
  standing: 0 | 1 | 2;
  charters: CharterId[];
  /** last year of a fair, and of a declared neutrality; 0 = never */
  fairIn: number;
  neutralIn: number;
  innYear: number;
  lied: boolean;
  successionDone: boolean;
  envoys: Envoy[];
  actionsLeft: number;
  notes: Note[];
  changes: Change[];
  seen: Record<string, number>;
  history: YearRecord[];
  signatures: boolean[];
  outcome: Outcome | null;
  annexedBy: EmpireIx | null;
}
