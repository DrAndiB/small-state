import type { ComponentChildren } from 'preact';
import { useEffect } from 'preact/hooks';
import { effect } from './sound.ts';
import { t } from './text.ts';

/** A sheet of paper that comes up from below. A tap beside it closes it. */
export function Sheet({ children, onClose, colour, cls = '' }: { children: ComponentChildren; onClose: () => void; colour?: string; cls?: string }) {
  useEffect(() => effect('page'), []);
  return <div class="veil" onClick={onClose}><div class={`sheet ${cls}`} style={{ '--c': colour }} onClick={(ev) => ev.stopPropagation()}>{children}<button class="main" data-go="close" onClick={onClose}>{t('sheet.close')}</button></div></div>;
}
