// Plays a whole round through the real interface in a phone-sized browser and takes screenshots.
//   npx tsx tools/play.ts --bot skilled --difficulty normal --seed 5 --shots .shots/normal
// A computer player decides; every decision is made by tapping the same buttons a person would.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { BOTS } from '../src/bots/bots.ts';
import { apply, newRound } from '../src/engine/index.ts';
import type { Choice, State } from '../src/engine/index.ts';
import { DIFFICULTY } from '../config/balance.ts';

const arg = (n: string, d: string): string => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]!; };
const difficulty = arg('difficulty', 'normal') as 'easy' | 'normal' | 'hard', seed = Number(arg('seed', '5')), years = Number(arg('years', '12'));
const shots = arg('shots', `.shots/${difficulty}`);
const bot = BOTS.find((b) => b.name === arg('bot', 'skilled'))!;
mkdirSync(shots, { recursive: true });

const server = await preview({ preview: { port: 4179, strictPort: true } });
const browser = await chromium.launch({ channel: 'msedge', args: ['--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: Number(arg('width', '393')), height: Number(arg('height', '800')) }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const problems: string[] = [];
page.on('pageerror', (e) => problems.push(`error: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });

const saved = async (): Promise<State> => page.evaluate(() => JSON.parse(localStorage.getItem('small-state.round')!).state);
const taken = new Set<string>();
const shot = async (name: string, once = true): Promise<void> => { if (once && taken.has(name)) return; taken.add(name); await page.waitForTimeout(1700); await page.screenshot({ path: `${shots}/${String(taken.size).padStart(2, '0')}-${name}.png` }); };
let taps = 0;
const tap = async (selector: string): Promise<void> => { await page.locator(selector).first().tap({ timeout: 20000 }); taps++; };
/** Nothing may be wider than the screen, cut off, or too small to hit. */
const inspect = async (where: string): Promise<void> => {
  const found = await page.evaluate(() => {
    const out: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth) out.push('page is wider than the screen');
    for (const b of document.querySelectorAll('button')) {
      const r = b.getBoundingClientRect(), scroller = b.closest('.list,.start,.over,.sheet');
      if (r.height < 43) out.push(`button only ${Math.round(r.height)} px high: ${b.textContent}`);
      if (!scroller && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1)) out.push(`button outside the screen: ${b.textContent}`);
      if (b.scrollWidth > b.clientWidth + 1) out.push(`text too wide: ${b.textContent}`);
    }
    if (/\[[a-zA-Z.]+\]|\{\w+\}|undefined|NaN/.test(document.body.innerText)) out.push(`missing text: ${document.body.innerText.match(/.{0,20}(\[[a-zA-Z.]+\]|\{\w+\}|undefined|NaN).{0,20}/)?.[0]}`);
    return out;
  });
  for (const f of found) if (!problems.includes(`${where}: ${f}`)) problems.push(`${where}: ${f}`);
};

await page.goto(`http://localhost:4179/?seed=${seed}`);
await tap(`[data-difficulty=${difficulty}]`);
await tap(`[data-years="${years}"]`);
await inspect('start'); await shot('start');
await tap('[data-go=new]');

let mirror = newRound(seed, { ...DIFFICULTY[difficulty], years });
const own = { rng: 99 };
const choices: Choice[] = [];
let reloaded = false;
for (;;) {
  const s = await saved();
  if (JSON.stringify(s) !== JSON.stringify(mirror)) { problems.push(`year ${s.year}: the interface and the engine disagree`); break; }
  const where = s.phase === 'envoys' ? `envoy-${s.envoys.find((v) => !v.answer)!.kind}` : s.phase;
  await inspect(`${where}, year ${s.year}`);
  if (s.war) await shot('map-at-war');
  if (s.empires.some((e) => e.armed)) await shot(`army-${s.phase}`);
  await shot(s.phase === 'envoys' ? 'envoy' : s.phase);
  if (s.phase === 'over') break;
  if (s.year === 3 && s.phase === 'move') { await tap(`[data-empire="${Math.max(0, s.empires.findIndex((e) => !e.road))}"]`); await inspect('empire sheet'); await shot('empire-sheet'); await tap('[data-go=close]'); }
  if (s.year === 5 && s.phase === 'move' && s.actionsLeft === 1 && !reloaded) { // phone call in the middle of a year
    reloaded = true; await page.reload(); await shot('resume'); await tap('[data-go=resume]');
    if (JSON.stringify(await saved()) !== JSON.stringify(s)) problems.push('the round changed when the app was closed');
  }
  const c = bot.choose(s, own);
  if (c.t === 'next') await tap('[data-go=next]');
  else if (c.t === 'pass') await tap('[data-go=pass]');
  else if (c.t === 'envoy') {
    await tap(`[data-answer=${c.answer}]`);
    if (difficulty !== 'hard') { await inspect(`envoy preview`); if (s.year === 2) await shot('envoy-preview'); await tap(`[data-answer=${c.answer}]`); }
  } else {
    const tab = { gift: 'diplomacy', guarantee: 'diplomacy', marriage: 'diplomacy', lend: 'diplomacy', tolls: 'valley', build: 'valley' }[c.action.a as string] ?? 'intrigue';
    await tap(`[data-tab=${tab}]`); await inspect(`tab ${tab}`); await shot(`tab-${tab}`);
    await tap(`[data-action=${c.action.a}]`);
    await page.locator(`[data-option]`).evaluateAll((all, want) => { const el = all.find((x) => x.getAttribute('data-option') === want); if (!el) throw new Error(`no option ${want}`); el.scrollIntoView({ block: 'center' }); el.setAttribute('data-now', '1'); }, JSON.stringify(c.action));
    await tap('[data-now="1"]'); await inspect(`option ${c.action.a}`); await shot(`do-${c.action.a}`);
    await tap('[data-go=do]');
  }
  choices.push(c); mirror = apply(mirror, c);
}
const log = await page.evaluate(() => JSON.parse(localStorage.getItem('small-state.log') ?? '[]') as { outcome: string; choices: unknown[] }[]);
if (log.length !== 1 || log[0]!.choices.length !== choices.length) problems.push('the round was not logged completely');
console.log(`${bot.name}, ${difficulty}, seed ${seed}: ${mirror.outcome} in year ${mirror.year}, ${choices.length} choices, ${taps} taps, ${taken.size} screenshots in ${shots}`);
console.log(problems.length ? `PROBLEMS\n- ${problems.join('\n- ')}` : 'No problems found.');
await browser.close(); await server.close();
process.exit(problems.length ? 1 : 0);
