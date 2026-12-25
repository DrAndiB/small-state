import { PROMISE, TRUST } from '../../config/balance.ts';
import { appetite, grieve, note, trust } from './core.ts';
import type { EmpireIx, Pledge, PromiseKind, State } from './types.ts';

/** Which open promises a deed would break. The interface asks this to warn before a tap. */
export function brokenBy(s: State, deed: { kind: PromiseKind; target?: EmpireIx }): Pledge[] {
  return s.pledges.filter((p) => p.kind === deed.kind && (p.kind !== 'noGuarantee' || p.target === deed.target));
}

export function breakPromises(s: State, deed: { kind: PromiseKind; target?: EmpireIx }): void {
  for (const p of brokenBy(s, deed)) {
    s.pledges = s.pledges.filter((x) => x !== p);
    s.lied = true;
    trust(s, TRUST.broken, 'brokenPromise');
    grieve(s, p.to);
    appetite(s, p.to, PROMISE.brokenAppetite * (s.empires[p.to]!.ruler === 'halvard' ? PROMISE.halvardShare : 1), 'brokenPromise');
    note(s, 'promise.broken', { e: p.to, what: p.kind, f: p.target });
  }
}

export function pledge(s: State, p: Pledge): void {
  s.pledges = s.pledges.filter((x) => !(x.kind === p.kind && x.to === p.to && x.target === p.target));
  s.pledges.push(p);
}

/** Called at the end of a year: promises that ran their course are rewarded. */
export function settlePromises(s: State): void {
  for (const p of s.pledges.filter((x) => x.until <= s.year)) {
    trust(s, TRUST.kept, 'keptPromise');
    appetite(s, p.to, PROMISE.keptAppetite, 'keptPromise');
    note(s, 'promise.kept', { e: p.to, what: p.kind, f: p.target });
  }
  s.pledges = s.pledges.filter((x) => x.until > s.year);
}
