// All words come from texts/<language>/*.json. No sentence belongs in the code.
import envoys from '../../texts/en/envoys.json';
import news from '../../texts/en/news.json';
import reasons from '../../texts/en/reasons.json';
import rulers from '../../texts/en/rulers.json';
import ui from '../../texts/en/ui.json';
import { envoyCost } from '../engine/index.ts';
import type { EmpireIx, Envoy, Note, RulerId, State } from '../engine/index.ts';

type Params = Record<string, string | number | undefined>;
const fill = (text: string, p: Params): string => text.replace(/\{(\w+)\}/g, (all, k: string) => (p[k] === undefined ? all : String(p[k])));
const choose = (list: string[], variant: number): string => list[variant % list.length]!;

export const t = (key: string, p: Params = {}): string => fill((ui as Record<string, string>)[key] ?? `[${key}]`, p);
export const reason = (key: string): string => (reasons as Record<string, string>)[key] ?? `[${key}]`;
export const ruler = (id: RulerId) => rulers[id];
export const landOf = (s: State, e: EmpireIx): string => rulers[s.empires[e]!.ruler].land;
export const rulerOf = (s: State, e: EmpireIx) => rulers[s.empires[e]!.ruler];

/** the sum an envoy talks about: what you would pay, otherwise what you would get */
export const goldIn = (v: Envoy): number => envoyCost(v) || v.amount;

export function envoyText(s: State, v: Envoy): string {
  const own = envoys[s.empires[v.from]!.ruler] as Record<string, string[]>;
  const list = v.returned ? own.returned! : own[v.kind];
  if (!list) return `[${s.empires[v.from]!.ruler}.${v.kind}]`;
  return fill(choose(list, v.variant), { n: goldIn(v), rival: v.target === undefined ? '' : landOf(s, v.target) });
}

export function noteText(s: State, n: Note): string {
  const list = (news as Record<string, string[]>)[n.key];
  if (!list) return `[${n.key}]`;
  return fill(choose(list, n.variant), {
    e: n.e === undefined ? '' : landOf(s, n.e), f: n.f === undefined ? '' : landOf(s, n.f),
    eRuler: n.e === undefined ? '' : rulerOf(s, n.e).name, n: n.n,
    what: n.key === 'ruler.died' ? rulers[n.what as RulerId].name : n.what,
  });
}
