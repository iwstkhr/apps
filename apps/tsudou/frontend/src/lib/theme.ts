import { useCallback, useEffect, useState } from 'react';
import { readStored, writeStored } from './storage';
import { PALETTE_KEY, readThemePalette, THEME_PRESETS, type ThemePalette } from './theme-presets';

/**
 * Switch between light and dark. The choice is remembered in localStorage,
 * and 「システム」 follows the OS setting (prefers-color-scheme).
 *
 * To avoid a flash on first render, the inline script in index.html also
 * reads the same key and decides <html data-theme> and theme-color first. When changing keys or values,
 * update it as well.
 */

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_KEY = 'tsudou:theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

export function readThemePreference(): ThemePreference {
  const saved = readStored(THEME_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}

function systemPrefersDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches;
}

export function resolveTheme(preference: ThemePreference, prefersDark: boolean): ResolvedTheme {
  if (preference === 'system') return prefersDark ? 'dark' : 'light';
  return preference;
}

function applyTheme(theme: ResolvedTheme, palette: ThemePalette): void {
  const preset = THEME_PRESETS.find((entry) => entry.id === palette) ?? THEME_PRESETS[0];
  document.documentElement.dataset.palette = palette;
  document.documentElement.dataset.theme = theme;
  // Color of the browser UI (address bar and the title bar after installation). Matches the header background
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', preset[theme]);
}

export function useTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(readThemePreference);

  const [palette, setPaletteState] = useState<ThemePalette>(readThemePalette);

  useEffect(() => {
    applyTheme(resolveTheme(preference, systemPrefersDark()), palette);
    if (preference !== 'system' || typeof window.matchMedia !== 'function') return;

    const media = window.matchMedia(DARK_QUERY);
    const onChange = (e: MediaQueryListEvent) =>
      applyTheme(resolveTheme('system', e.matches), palette);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [preference, palette]);

  // When storage is unavailable, the choice is only not remembered next time, so write failures are ignored
  const setPreference = useCallback((next: ThemePreference) => {
    writeStored(THEME_KEY, next === 'system' ? null : next);
    setPreferenceState(next);
  }, []);

  const setPalette = useCallback((next: ThemePalette) => {
    writeStored(PALETTE_KEY, next === 'default' ? null : next);
    setPaletteState(next);
  }, []);

  return { preference, setPreference, palette, setPalette };
}
