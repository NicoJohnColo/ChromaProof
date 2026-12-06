import { describe, expect, it } from 'vitest';
import {
  countThemeFailures,
  DEFAULT_PRESET,
  deriveDarkFromLight,
  generateThemeFromBrand,
  mapExtractedSwatchesToTheme,
} from './index';

describe('shared/theme derivation', () => {
  it('derives a passing Dark Mode palette from Light Mode tokens', () => {
    const dark = deriveDarkFromLight(DEFAULT_PRESET.tokens.light, 'srgb');
    const failures = countThemeFailures({ light: DEFAULT_PRESET.tokens.light, dark });
    expect(failures).toBe(0);
  });

  it('generates a fully passing Light & Dark theme from a single brand color', () => {
    for (const seed of ['#0EA5E9', '#E11D48', '#F59E0B', '#10B981']) {
      const generated = generateThemeFromBrand(seed, 'srgb');
      expect(countThemeFailures(generated)).toBe(0);
    }
  });

  it('maps extracted image swatches into an accessible theme', () => {
    const mapped = mapExtractedSwatchesToTheme(['#F6F3EC', '#1E293B', '#E11D48'], 'srgb');
    expect(countThemeFailures(mapped)).toBe(0);
  });
});
