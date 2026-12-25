import { set, useSettings } from './settings.ts';
import type { Settings } from './settings.ts';
import { Sheet } from './sheet.tsx';
import { Survive } from './start.tsx';
import { t } from './text.ts';

const SWITCHES = ['music', 'sound', 'hints', 'tilt'] as const;

export function Menu({ onClose, onLeave, onTexts }: { onClose: () => void; onLeave?: (() => void) | undefined; onTexts: () => void }) {
  const now = useSettings();
  return (
    <Sheet onClose={onClose}>
      <h2>{t('menu.title')}</h2>
      {SWITCHES.map((k) => <button key={k} class="switch" role="switch" aria-checked={now[k]} data-switch={k}
        onClick={() => set({ [k]: !now[k], ...(k === 'hints' && !now.hints && { heard: [] }) } as Partial<Settings>)}><span>{t(`menu.${k}`)}</span><b class={now[k] ? 'on' : ''}>{t(now[k] ? 'menu.on' : 'menu.off')}</b></button>)}
      <button class="plain" data-go="texts" onClick={onTexts}>{t('menu.texts')}</button>
      {onLeave && <button class="plain" data-go="leave" onClick={onLeave}>{t('menu.leave')}</button>}
      {onLeave && <div class="rules"><Survive /></div>}
    </Sheet>
  );
}
