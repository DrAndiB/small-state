// All words come from texts/<language>/*.json. No sentence belongs in the code.
// Every line is found by its path, for example "envoys/ottoline/swan/0". The text editor (edit.tsx) replaces lines by path.
import congress from '../../texts/en/congress.json';
import envoys from '../../texts/en/envoys.json';
import historian from '../../texts/en/historian.json';
import news from '../../texts/en/news.json';
import reasons from '../../texts/en/reasons.json';
import rulers from '../../texts/en/rulers.json';
import ui from '../../texts/en/ui.json';
import { envoyCost } from '../engine/index.ts';
import type { EmpireIx, Envoy, Note, RulerId, State } from '../engine/index.ts';

const BOOKS: Record<string, unknown> = { ui, news, envoys, rulers, reasons, congress, historian };
const EDITS = 'small-state.texts';
type Params = Record<string, string | number | undefined>;

const stored = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(EDITS) ?? '{}') as Record<string, string>; } catch { return {}; } };
/** lines the player has rewritten, by path */
export const edits: Record<string, string> = typeof localStorage === 'undefined' ? {} : stored();
export function rewrite(path: string, text: string | null): void {
  if (text === null || text === original(path)) delete edits[path]; else edits[path] = text;
  localStorage.setItem(EDITS, JSON.stringify(edits));
}

/** what is on the screen now, and where it comes from; only filled while texts are being edited */
export const shown = new Map<string, string>();
let watching = false;
export const watch = (on: boolean): void => { watching = on; shown.clear(); };

const dig = (path: string[]): unknown => path.reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], BOOKS);
export const original = (path: string): string | undefined => dig(path.split('/')) as string | undefined;
/** every line there is, by path */
export function everyLine(): [string, string][] {
  const out: [string, string][] = [];
  const walk = (o: unknown, path: string): void => { if (typeof o === 'string') out.push([path, edits[path] ?? o]); else for (const [k, v] of Object.entries(o as object)) walk(v, path ? `${path}/${k}` : k); };
  walk(BOOKS, '');
  return out;
}

export const fill = (text: string, p: Params): string => text.replace(/\{(\w+)\}/g, (all, k: string) => (p[k] === undefined ? all : String(p[k])));
export function line(path: string[], p: Params = {}): string {
  const id = path.join('/'), raw = edits[id] ?? dig(path);
  if (typeof raw !== 'string') return `[${path.slice(1).join('.')}]`;
  const out = fill(raw, p);
  if (watching) shown.set(out, id);
  return out;
}
/** one version out of a list, chosen by count */
export function oneOf(path: string[], variant: number, p: Params = {}): string {
  const list = dig(path);
  return Array.isArray(list) ? line([...path, `${variant % list.length}`], p) : `[${path.slice(1).join('.')}]`;
}

export const t = (key: string, p: Params = {}): string => line(['ui', key], p);
export const reason = (key: string): string => line(['reasons', key]);
type Card = Record<'name' | 'plate' | 'land' | 'character' | 'how' | 'tell', string>;
export const ruler = (id: RulerId): Card => new Proxy({} as Card, { get: (_, k: string) => line(['rulers', id, k]) });
export const landOf = (s: State, e: EmpireIx): string => ruler(s.empires[e]!.ruler).land;
export const rulerOf = (s: State, e: EmpireIx): Card => ruler(s.empires[e]!.ruler);

/** the sum an envoy talks about: what you would pay, otherwise what you would get */
export const goldIn = (v: Envoy): number => envoyCost(v) || v.amount;

export function envoyText(s: State, v: Envoy): string {
  return oneOf(['envoys', v.terse ? 'sibylleTerse' : s.empires[v.from]!.ruler, v.returned ? 'returned' : v.kind], v.variant, { n: goldIn(v), rival: v.target === undefined ? '' : landOf(s, v.target) });
}

export const congressText = (s: State, e: EmpireIx): string => oneOf(['congress', s.empires[e]!.ruler, s.signatures[e] ? 'signs' : 'declines'], s.seed + e);

export function noteText(s: State, n: Note): string {
  return oneOf(['news', n.key], n.variant, {
    e: n.e === undefined ? '' : landOf(s, n.e), f: n.f === undefined ? '' : landOf(s, n.f),
    eRuler: n.e === undefined ? '' : rulerOf(s, n.e).name, n: n.n,
    what: n.key === 'ruler.died' ? ruler(n.what as RulerId).name : n.what,
  });
}
