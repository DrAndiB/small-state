import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import envoys from '../texts/en/envoys.json';
import news from '../texts/en/news.json';
import reasons from '../texts/en/reasons.json';
import rulers from '../texts/en/rulers.json';
import ui from '../texts/en/ui.json';
import { DIFFICULTY } from '../config/balance.ts';
import { newRound } from '../src/engine/index.ts';
import { drawEnvoys } from '../src/engine/envoys.ts';
import { AGENDAS, RULERS } from '../src/engine/rulers.ts';
import { envoyText } from '../src/ui/text.ts';

const code = (dir: string): string => readdirSync(dir).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
const engine = code('src/engine');
const all = (text: string, re: RegExp): string[] => [...new Set([...text.matchAll(re)].map((m) => m[1]!))];

describe('texts', () => {
  it('has news for every note the engine writes', () => {
    const keys = all(engine, /note\(s, '([\w.]+)'/g).concat(['casimir', 'radomir', 'florian', 'anselm', 'isaura'].map((r) => `tell.${r}`), ['quiet.court', 'quiet.valley', 'congress.signs', 'congress.declines']);
    expect(keys.length).toBeGreaterThan(30);
    expect(keys.filter((k) => !(k in news))).toEqual([]);
  });
  it('has a reason for every change the engine makes', () => {
    const keys = all(engine, /\b(?:appetite|strength|trust|gold)\(s, [^;]*?'(\w+)'\)/g).concat(all(engine, /why: '(\w+)'/g), all(engine, /add\([^;]*?'(\w+)'\)/g));
    expect(keys.length).toBeGreaterThan(40);
    expect(keys.filter((k) => k !== 'chancery' && !(k in reasons))).toEqual([]);
  });
  it('has envoy lines of at most two sentences for every ruler and occasion', () => {
    const kinds = Object.keys(envoys.ottoline).sort();
    for (const r of RULERS) {
      expect(Object.keys(envoys[r]).sort()).toEqual(kinds); expect(rulers[r].name).toBeTruthy();
      for (const [kind, lines] of Object.entries(envoys[r])) for (const line of lines) {
        expect(line.split(/[.?!](?:\s|$)/).filter(Boolean).length, line).toBeLessThanOrEqual(2);
        if (['noGuarantee', 'closeRoad', 'passage', 'subsidy'].includes(kind)) expect(line).toContain('{rival}');
      }
    }
  });
  it('never names a price of nothing, and fills every gap in an envoy line', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) {
      const s = newRound(seed, { ...DIFFICULTY.normal, years: 12 });
      for (const e of s.empires) { e.appetite = seed % 60; e.grievance = 0; }
      for (const v of drawEnvoys(s)) for (let variant = 0; variant < 3; variant++) {
        seen.add(v.kind);
        const line = envoyText(s, { ...v, variant });
        expect(line).not.toMatch(/\b0\b|[{}[\]]|undefined/);
      }
    }
    for (const kind of ['tribute', 'loan', 'subsidy', 'offerGuarantee']) expect(seen).toContain(kind);
  });
  it('has every interface text', () => {
    const keys = all(code('src/ui'), /\bt\('([\w.]+)'/g);
    expect(keys.filter((k) => !(k in ui))).toEqual([]);
    for (const k of ['war', 'weak', 'hungry', 'trust']) expect(ui).toHaveProperty([`lost.flaw.${k}`]);
    for (const k of all(readFileSync('src/engine/round.ts', 'utf8'), /what: '(\w+)', d:/g)) expect(ui).toHaveProperty([`points.${k}`]);
    for (const a of AGENDAS) expect(ui).toHaveProperty([`agenda.${a}`]);
    for (const k of Object.keys(envoys.ottoline).filter((x) => x !== 'returned')) expect(ui).toHaveProperty([`deal.${k}`]);
  });
});
