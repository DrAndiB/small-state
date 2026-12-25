// Puts the changes exported by the text editor of the game into texts/en.
//   npm run texts -- changes.json
import { readFileSync, writeFileSync } from 'node:fs';
const changes = JSON.parse(readFileSync(process.argv[2]!, 'utf8').replace(/^\uFEFF/, '')) as Record<string, string>;
const gaps = (s: string): string => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join(' ');
const books: Record<string, unknown> = {};
let done = 0;
for (const [path, text] of Object.entries(changes)) {
  const [book, ...rest] = path.split('/') as [string, ...string[]], last = rest.pop()!;
  if (!/^\w+$/.test(book)) throw new Error(`not a text file: ${path}`);
  books[book] ??= JSON.parse(readFileSync(`texts/en/${book}.json`, 'utf8'));
  const home = rest.reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], books[book]) as Record<string, unknown> | undefined;
  const old = home?.[last];
  if (typeof old !== 'string') { console.log(`no longer there, skipped: ${path}`); continue; }
  if (gaps(old) !== gaps(text)) console.log(`check the words in brackets: ${path}\n  before: ${old}\n  now:    ${text}`);
  home![last] = text; done++;
}
for (const [book, content] of Object.entries(books)) writeFileSync(`texts/en/${book}.json`, `${JSON.stringify(content, null, 2)}\n`);
console.log(`${done} texts changed in ${Object.keys(books).join(', ')}.`);
