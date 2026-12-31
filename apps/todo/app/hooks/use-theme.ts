import { useEffect, useState } from 'react';
import { readStored, writeStored } from '~/lib/storage';
import {
  APPEARANCE_KEY,
  type Appearance,
  DEFAULT_THEME,
  THEME_KEY,
  type Theme,
  toAppearance,
  toTheme,
} from '~/lib/themes';

/** Saves this browser's color settings separately from the data. A choice applies even when it cannot be saved. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [appearance, setAppearance] = useState<Appearance>('system');
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    setTheme(toTheme(readStored(THEME_KEY)));
    setAppearance(toAppearance(readStored(APPEARANCE_KEY)));
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    document.documentElement.dataset.theme = theme;
    writeStored(THEME_KEY, theme);
  }, [theme, restored]);

  useEffect(() => {
    if (!restored) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      document.documentElement.dataset.mode =
        appearance === 'system' ? (media.matches ? 'dark' : 'light') : appearance;
    };
    apply();
    media.addEventListener('change', apply);
    writeStored(APPEARANCE_KEY, appearance);
    return () => media.removeEventListener('change', apply);
  }, [appearance, restored]);

  return { theme, setTheme, appearance, setAppearance };
}
