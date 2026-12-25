// Rewriting the texts inside the game: tap a sentence, change it, export the changes as JSON.
// The changes stay on this device until `npm run texts -- <file>` puts them into texts/en.
import { useEffect, useState } from 'preact/hooks';
import { share } from './store.ts';
import { Sheet } from './sheet.tsx';
import { edits, everyLine, original, rewrite, shown, t, watch } from './text.ts';

const gaps = (text: string): string[] => [...new Set(text.match(/\{\w+\}/g) ?? [])];

/** the lines a tapped element shows, longest first */
function linesIn(el: Element | null): string[] {
  for (let at = el, up = 0; at && up < 7; at = at.parentElement, up++) {
    const text = at.textContent ?? '';
    const found = [...shown].filter(([s]) => s.length > 1 && text.includes(s)).sort((a, b) => b[0].length - a[0].length).map(([, path]) => path);
    if (found.length) return [...new Set(found)].slice(0, 12);
  }
  return [];
}

function Line({ path, onDone }: { path: string; onDone: () => void }) {
  const [text, setText] = useState(edits[path] ?? original(path) ?? '');
  const old = original(path) ?? '', missing = gaps(old).filter((g) => !text.includes(g));
  return <div class="line-edit">
    <small>{path}</small>
    <textarea value={text} rows={5} onInput={(ev) => setText(ev.currentTarget.value)} />
    {missing.length > 0 && <p class="warn">{t('edit.missing', { list: missing.join(' ') })}</p>}
    {text !== old && <p class="hint">{t('edit.original')}: {old}</p>}
    <div class="row two"><button disabled={text === old} onClick={() => setText(old)}>{t('edit.undo')}</button><button class="main" data-go="save-text" onClick={() => { rewrite(path, text.trim() || null); onDone(); }}>{t('edit.save')}</button></div>
  </div>;
}

/** `onChange` draws the whole game again, so that a new sentence shows at once. */
export function TextEditor({ onChange, onClose }: { onChange: () => void; onClose: () => void }) {
  const [tapping, setTapping] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [exported, setExported] = useState(false);
  useEffect(() => { watch(true); onChange(); return () => watch(false); }, []);
  useEffect(() => {
    if (!tapping || picked.length) return;
    const tap = (ev: Event): void => {
      const el = ev.target as Element;
      if (el.closest('.editor')) return;
      ev.preventDefault(); ev.stopPropagation();
      const found = linesIn(el);
      if (found.length) setPicked(found);
    };
    document.addEventListener('click', tap, true);
    return () => document.removeEventListener('click', tap, true);
  }, [tapping, picked]);
  const done = (): void => { setPicked([]); onChange(); };

  if (tapping && !picked.length) return <div class="editor tapping"><button class="main" onClick={() => setTapping(false)}>{t('edit.stop')}</button></div>;
  if (picked.length) return <div class="editor"><Sheet onClose={() => setPicked([])}>
    {picked.length === 1 ? <Line key={picked[0]} path={picked[0]!} onDone={done} />
      : <><h2>{t('edit.which')}</h2>{picked.map((p) => <button key={p} class="plain" onClick={() => setPicked([p])}><small>{p}</small>{edits[p] ?? original(p)}</button>)}</>}
  </Sheet></div>;
  const words = search.trim().toLowerCase(), changed = Object.keys(edits);
  const hits = words.length < 2 ? changed.map((p): [string, string] => [p, edits[p]!]) : everyLine().filter(([p, v]) => `${p} ${v}`.toLowerCase().includes(words)).slice(0, 60);
  return <div class="editor"><Sheet onClose={onClose}>
    <h2>{t('edit.title')}</h2><p>{t('edit.how')}</p>
    <button class="plain" data-go="tap-texts" onClick={() => setTapping(true)}>{t('edit.start')}</button>
    <input type="search" placeholder={t('edit.search')} value={search} onInput={(ev) => setSearch(ev.currentTarget.value)} />
    {words.length > 1 && !hits.length && <p class="hint">{t('edit.none')}</p>}
    {hits.map(([p, v]) => <button key={p} class="plain" data-text={p} onClick={() => setPicked([p])}><small>{p}</small>{v}</button>)}
    {changed.length > 0 && <button class="plain" data-go="export-texts" onClick={() => void share(t('edit.title'), JSON.stringify(edits, null, 1)).then(setExported)}><b>{exported ? t('edit.copied') : `${t('edit.export')} (${changed.length})`}</b></button>}
  </Sheet></div>;
}
