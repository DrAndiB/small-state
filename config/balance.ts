// Every balancing number of the game lives here. Change, then run `npm run sim` to see what it does.
import type { BuildingId, Difficulty, RulerId, Rules } from '../src/engine/types.ts';

export const LENGTHS = [8, 12, 14] as const;

export const DIFFICULTY: Record<Exclude<Difficulty, 'custom'>, Omit<Rules, 'years'>> = {
  easy:   { difficulty: 'easy',   startGold: 45, growth: 0.6,  preview: 'exact',     caught: 0.7, warning: 1,   tell: 1,    revealed: 1 },
  normal: { difficulty: 'normal', startGold: 35, growth: 1.05, preview: 'direction', caught: 1.0, warning: 0.5, tell: 0.85, revealed: 0 },
  hard:   { difficulty: 'hard',   startGold: 25, growth: 1.0,  preview: 'none',      caught: 1.2, warning: 0,   tell: 0.4,  revealed: 0 },
};

/** What the custom mode offers. How much is shown also decides how often invasions are announced and rulers give themselves away. */
export const CUSTOM = {
  startGold: { from: 0, to: 100, step: 5 },
  growth: { from: 0.4, to: 1.6, step: 0.1 },
  caught: { from: 0, to: 2, step: 0.2 },
  like: { exact: 'easy', direction: 'normal', none: 'hard' },
} as const;

export const LAMP = {
  wants: 60,        // appetite at or above: wants you
  free: 40,         // strength at or above (and at peace): free hands
  nearWants: 46,    // from here the first lamp flickers
  trust: 30,        // below: nobody's guarantee is believed
};

export const START = { trust: 50, appetite: [26, 40], tension: [20, 50], tolls: 1 as const };

export const RULER: Record<RulerId, {
  strength: number; cap: number; drift: number; guaranteeTrust: number; tension: number;
}> = {
  ottoline: { strength: 62, cap: 72, drift: 9, guaranteeTrust: 50, tension: 1 },
  casimir:  { strength: 54, cap: 64, drift: 9, guaranteeTrust: 40, tension: 0 },
  radomir:  { strength: 72, cap: 86, drift: 4, guaranteeTrust: 48, tension: 4 },
  florian:  { strength: 60, cap: 70, drift: 5, guaranteeTrust: 55, tension: 2 },
  halvard:  { strength: 64, cap: 74, drift: 8, guaranteeTrust: 45, tension: 2 },
  isaura:   { strength: 52, cap: 62, drift: 6, guaranteeTrust: 30, tension: 0 },
  anselm:   { strength: 58, cap: 68, drift: 7, guaranteeTrust: 45, tension: 1 },
  sibylle:  { strength: 58, cap: 68, drift: 10, guaranteeTrust: 50, tension: 1 },
};

export const SPECIAL = {
  ottolineCalm: -20,        // appetite when she wins a war
  ottolineHungerPerWin: 4,  // extra yearly appetite afterwards
  casimirLimit: 48,         // debt above this makes invading cheaper than repaying
  casimirOverLimit: 18,     // yearly appetite above the limit
  casimirFriend: 1,         // yearly appetite while the debt is moderate
  casimirCap: 50,           // appetite cannot pass this while the debt is moderate
  casimirForgets: 10,       // how much debt he forgets per year
  radomirPerWall: 6,        // yearly appetite per fortress level
  radomirIdle: 2,           // yearly appetite per year without a war of his own
  radomirIdleMax: 8,
  radomirBored: -2,         // when you own little
  florianHighTrust: 65, florianHigh: -4,
  florianLowTrust: 50, florianLow: 9,
  florianPerGrievance: 3,
  halvardStall: 2,          // being kept waiting offends him twice as much, and he adds a grievance
  isauraRumour: 0.12,       // yearly chance that people ask about the boy's age
  isauraFalls: 0.6,         // chance that she falls in the year after
  anselmLastWord: 2,        // the second action of a year counts this much with him
  sibylleTreaty: 3,         // yearly appetite while a promise or a guarantee exists between you
};

export const AGENDA = {
  rivalFavour: 7,           // you do his rival a favour
  roadOpen: -2, roadClosed: 4,
  vanityGift: 1.6,          // gifts count this much more
  purseGold: 55, purse: 5,  // yearly appetite while you hold more gold than this
};

export const DRIFT = {
  road: -2, warehouse: -2, married: -2, tollHouse: 1,
  tolls: [-2, 0, 3],
  war: -9,                  // busy elsewhere
  grievance: 1,
  forgives: 2,              // a court drops one grievance after this many years without a new one
  recovery: 7,              // strength per peaceful year
  escalation: 1.5,          // rises in appetite grow by this share between the first year and the last
};

export const WAR = {
  threshold: 65, chance: 0.75,
  drift: [0, 8],            // yearly rise in tension
  loss: [7, 13],            // strength lost by both sides per year
  weakerLoss: 5,            // extra loss of the weaker side
  decisive: 26,             // a lead this large wins outright
  collapse: 14,             // or the other side this weak
  winnerStrength: 22, winnerAppetite: 14,
  loserAppetite: -14,
  after: 15,                // tension after a war
  envy: 8,                  // rise in tension between the winner and the third empire
};

export const INCOME = { base: 10, tolls: [2, 7, 13], road: 3, tollHouse: 13, warehouse: 3, operaCost: 5 };

export const TRUST = {
  recovery: 2, recoveryTo: 60, chanceryPenalty: 1, opera: 3,
  kept: 4, broken: -15,
};

export const PROMISE = { max: 3, lowTolls: 2, noFortress: 4, noGuarantee: 3, brokenAppetite: 14, keptAppetite: -3, halvardShare: 0.5 };

export const ACTION = {
  gift:      { cost: 18, appetite: -11, spoils: 0.45, forgets: 0.25 }, // each remembered gift makes the next one worth less
  guarantee: { cost: 10, years: 2, grievances: 2, others: 3 }, // refused by a court that wants you, or holds this many grievances
  marriage:  { cost: 25, appetite: -14, others: 4, max: 2 },
  lend:      { cost: 20, debt: 24, strength: 12, appetite: -5, found: 0.25, foundAppetite: 9 },
  gather:    { cost: 6, hand: 3, found: 0.2, foundAppetite: 6, foundTrust: -3 },
  sell:      { gold: 22, tension: 22, found: 0.35, foundAppetite: 10, foundTrust: -6 },
  blackmail: { appetite: -18, trust: -3 },
  forge:     { cost: 8, tension: 36, found: 0.28, foundAppetite: 8, foundTrust: -15 },
  rebels:    { cost: 18, strength: -18, found: 0.3, foundAppetite: 14, foundTrust: -8 },
  // unlocked by the charters
  fair:       { perRoad: 12, appetite: -8, trust: 4, pause: 2 },            // pause: years until it can be done again
  post:       { cost: 8, found: 0.2, foundAppetite: 5, foundTrust: -8 },
  doctorate:  { cost: 20, appetite: -6 },
  neutrality: { cost: 25, trust: 55, years: 2, pause: 3 },
};

export const BUILDING: Record<BuildingId, { cost: number }> = {
  toll: { cost: 20 }, warehouse: { cost: 40 }, inn: { cost: 22 },
  chancery: { cost: 22 }, opera: { cost: 28 }, fortress: { cost: 35 },
};
export const FORTRESS = { max: 2, siegeGold: 15, invaderStrength: -22, invaderAppetite: -22, radomirAppetite: -34 };
export const INN = { every: 2, leak: 0.18, leakTrust: -5, leakAppetite: 5 };
export const CHANCERY = 0.4; // chance of discovery is multiplied by this

export const ENVOY = {
  tribute: [10, 20], tributeAccept: -6, tributeRefuse: 7,
  onlookers: 2,             // giving in to one court whets the appetite of the other two
  stallAppetite: 4, returnFactor: 1.5, returnRefuse: 1.6,
  demandAccept: -6, demandRefuse: 6,
  closeRoadTarget: 6,
  passageStrength: -10, passageTarget: 10, passageAccept: -12,
  subsidyGold: 20, subsidyRefuse: 1,
  guaranteeCost: 8, tradeGold: 6, tradeRefuse: 3,
  swanGold: 12, swanRefuse: 5,
  repeat: 0,                // how likely a court is to ask for the same thing two years running
};

export const SUCCESSION = { chance: 0.04, from: 4, appetite: 38 };

export const CONGRESS = { sign: 12, guarantee: 10, married: 10, doctor: 12, friendlyDebt: 8, grievance: 9, armed: 100 };
