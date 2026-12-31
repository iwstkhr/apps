import { describe, expect, it } from 'vitest';
import { findThemePreset, THEME_PRESETS, type ThemePalette } from './theme-presets';

describe('findThemePreset', () => {
  it('配色の設定を返す', () => {
    expect(findThemePreset('mint').id).toBe('mint');
  });

  it('未知の配色なら既定を返す', () => {
    expect(findThemePreset('unknown' as ThemePalette)).toBe(THEME_PRESETS[0]);
  });
});
