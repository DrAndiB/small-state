import { ACTION, ENVOY, LAMP, PROMISE, RULER, SPECIAL } from '../../config/balance.ts';
import { grantGuarantee, lendTo, marry } from './actions.ts';
import { appetite, atWar, enemyOf, favour, gold, grieve, note, others, strength, tense, variantFor } from './core.ts';
import { breakPromises, pledge } from './promises.ts';
import { between, chance, pick, weighted } from './rng.ts';
import type { Answer, EmpireIx, Envoy, EnvoyKind, State } from './types.ts';
import { EMPIRES } from './types.ts';

const OFFERS: readonly EnvoyKind[] = ['subsidy', 'offerGuarantee', 'offerTrade', 'offerMarriage', 'swan'];
export const isOffer = (k: EnvoyKind): boolean => OFFERS.includes(k);
const PLEDGES: readonly EnvoyKind[] = ['lowTolls', 'noFortress', 'noGuarantee', 'subsidy'];

export const envoyCost = (v: Envoy): number =>
  v.kind === 'tribute' ? v.amount : v.kind === 'loan' ? ACTION.lend.cost : v.kind === 'offerGuarantee' ? ENVOY.guaranteeCost : 0;

/** Why an answer is impossible, or null. */
export function answerBlocked(s: State, v: Envoy, answer: Answer): string | null {
  if (answer === 'stall') return v.returned ? 'returned' : null;
  if (answer === 'refuse') return null;
  if (s.gold < envoyCost(v)) return 'gold';
  if (PLEDGES.includes(v.kind) && s.pledges.length >= PROMISE.max) return 'promises';
  return null;
}

export function drawEnvoys(s: State): Envoy[] {
  const stalled = s.envoys.filter((v) => v.answer === 'stall' && !isOffer(v.kind));
  return EMPIRES.map((e) => {
    const back = stalled.find((v) => v.from === e);
    const still = back && !(back.kind === 'passage' && enemyOf(s, e) !== back.target) && !(back.kind === 'noFortress' && s.fortress > 0);
    if (back && still) {
      return { ...back, answer: undefined, returned: true, amount: Math.round(back.amount * ENVOY.returnFactor), variant: variantFor(s, 'returned') };
    }
    return drawOne(s, e);
  });
}

function drawOne(s: State, e: EmpireIx): Envoy {
  const emp = s.empires[e]!;
  // Sibylle's tell: her letters get shorter
  const terse = emp.ruler === 'sibylle' && emp.appetite >= 50 && !atWar(s, e) && chance(s, s.rules.tell);
  const make = (kind: EnvoyKind, target?: EmpireIx, amount = 0): Envoy =>
    ({ from: e, kind, target, amount, returned: false, variant: variantFor(s, `${emp.ruler}.${kind}`), ...(terse && !isOffer(kind) && { terse }) });

  // Ottoline's tell: charm comes the year before the army, so only when she has an army to send
  const last = s.envoys.find((v) => v.from === e);
  if (emp.ruler === 'ottoline' && emp.appetite >= 50 && emp.strength >= LAMP.free && !atWar(s, e) && chance(s, s.rules.tell)) return make('swan', undefined, ENVOY.swanGold);

  const foe = enemyOf(s, e);
  const rivals = others(e);
  const friendly = emp.appetite < 42 && emp.grievance < 2;
  const hungry = emp.appetite >= 45;
  const openRivals = rivals.filter((r) => s.empires[r]!.road);
  const bound = (kind: string): boolean => s.pledges.some((p) => p.to === e && p.kind === kind);

  const paper = emp.ruler === 'sibylle' ? 2 : 1; // she would like it in writing

  const w: [EnvoyKind, number][] = [
    ['tribute', hungry ? 4 : 2],
    ['lowTolls', bound('lowTolls') ? 0 : (s.tolls === 2 ? 4 : s.tolls === 1 ? 2 : 1) * paper],
    ['noFortress', emp.ruler === 'radomir' || s.fortress > 0 || bound('noFortress') ? 0 : 2 * paper],
    ['noGuarantee', bound('noGuarantee') ? 0 : 2 * paper],
    ['closeRoad', openRivals.length ? 2 : 0],
    ['passage', foe !== null ? 7 : 0],
    ['loan', emp.ruler === 'casimir' ? 6 : foe !== null ? 2 : 0],
    ['subsidy', friendly && !bound('noGuarantee') ? 2 : 0],
    ['offerGuarantee', friendly && foe === null && emp.strength >= LAMP.free && emp.guaranteeUntil < s.year && s.trust >= RULER[emp.ruler].guaranteeTrust ? (emp.ruler === 'isaura' ? 8 : 3) : 0],
    ['offerTrade', !emp.road ? 4 : 1],
    ['offerMarriage', friendly && !emp.married && s.empires.filter((x) => x.married).length < ACTION.marriage.max ? 1 : 0],
  ];
  // nobody travels a week to repeat last year's sentence (a stalled demand does come back, see drawEnvoys)
  const kind = weighted(s, w.map(([k, n]) => [k, last?.kind === k ? n * ENVOY.repeat : n]));
  switch (kind) {
    case 'tribute': return make(kind, undefined, between(s, ENVOY.tribute[0]!, ENVOY.tribute[1]!) + Math.floor(s.year / 3) * 2);
    case 'noGuarantee': case 'subsidy': return make(kind, pick(s, rivals), kind === 'subsidy' ? ENVOY.subsidyGold : 0);
    case 'closeRoad': return make(kind, pick(s, openRivals));
    case 'passage': return make(kind, foe!);
    case 'loan': return make(kind, undefined, ACTION.lend.cost);
    case 'offerTrade': return make(kind, undefined, ENVOY.tradeGold);
    default: return make(kind);
  }
}

export function answerEnvoy(s: State, v: Envoy, answer: Answer): void {
  v.answer = answer;
  const e = v.from;
  const emp = s.empires[e]!;
  if (answer === 'stall') {
    appetite(s, e, ENVOY.stallAppetite * (emp.ruler === 'halvard' ? SPECIAL.halvardStall : 1), 'stalled');
    if (emp.ruler === 'halvard') grieve(s, e, true);
    return;
  }

  if (answer === 'refuse') {
    const worse = v.returned ? ENVOY.returnRefuse : 1;
    if (v.kind === 'swan') appetite(s, e, ENVOY.swanRefuse, 'giftRefused');
    else if (v.kind === 'subsidy') appetite(s, e, ENVOY.subsidyRefuse, 'offerRefused');
    else if (isOffer(v.kind)) appetite(s, e, ENVOY.tradeRefuse, 'offerRefused');
    else appetite(s, e, (v.kind === 'tribute' ? ENVOY.tributeRefuse : ENVOY.demandRefuse) * worse, 'demandRefused');
    return;
  }

  gold(s, -envoyCost(v), `envoy.${v.kind}`);
  if (!isOffer(v.kind)) for (const o of others(e)) appetite(s, o, ENVOY.onlookers, 'onlookers');
  const promise = (kind: 'lowTolls' | 'noFortress' | 'noGuarantee', target?: EmpireIx): void => {
    pledge(s, { kind, to: e, target, until: s.year + PROMISE[kind] - 1 });
  };
  switch (v.kind) {
    case 'tribute': appetite(s, e, ENVOY.tributeAccept, 'tribute'); break;
    case 'lowTolls': s.tolls = 0; promise('lowTolls'); appetite(s, e, ENVOY.demandAccept, 'demandMet'); break;
    case 'noFortress': promise('noFortress'); appetite(s, e, ENVOY.demandAccept, 'demandMet'); break;
    case 'noGuarantee':
      dropGuarantee(s, v.target!); promise('noGuarantee', v.target); appetite(s, e, ENVOY.demandAccept, 'demandMet'); break;
    case 'subsidy':
      dropGuarantee(s, v.target!); gold(s, v.amount, 'subsidy'); promise('noGuarantee', v.target); break;
    case 'closeRoad':
      s.empires[v.target!]!.road = false;
      s.empires[v.target!]!.roadClosedBy = e;
      appetite(s, v.target!, ENVOY.closeRoadTarget, 'roadClosed');
      appetite(s, e, ENVOY.demandAccept, 'demandMet');
      note(s, 'road.closed', { e: v.target });
      break;
    case 'passage':
      strength(s, v.target!, ENVOY.passageStrength, 'passage');
      appetite(s, v.target!, ENVOY.passageTarget, 'passage');
      grieve(s, v.target!);
      appetite(s, e, ENVOY.passageAccept, 'demandMet');
      break;
    case 'loan': lendTo(s, e, 'loan'); break;
    case 'offerGuarantee': grantGuarantee(s, e, ACTION.guarantee.others - 1); break;
    case 'offerTrade':
      emp.road = true; gold(s, v.amount, 'trade'); favour(s, e, 0.5);
      for (const o of others(e)) tense(s, e, o, 3);
      break;
    case 'offerMarriage': marry(s, e, 'marriage'); break;
    case 'swan': gold(s, v.amount, 'swan'); break;
  }
}

/** Giving up a guarantee because another court asked is not a broken promise, only a loss. */
function dropGuarantee(s: State, target: EmpireIx): void {
  const emp = s.empires[target]!;
  if (emp.guaranteeUntil >= s.year) { emp.guaranteeUntil = 0; note(s, 'guarantee.dropped', { e: target }); }
}

/** Accepting this envoy would break these promises. */
export const envoyBreaks = (s: State, v: Envoy) =>
  v.kind === 'offerGuarantee' ? s.pledges.filter((p) => p.kind === 'noGuarantee' && p.target === v.from) : [];
export { breakPromises };
