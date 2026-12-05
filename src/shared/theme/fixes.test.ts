import { describe, expect, it } from 'vitest';
import {
  auditThemeMode,
  computeModeSmartFixes,
  computeThemeSmartFixes,
  countThemeFailures,
  THEME_PRESETS,
} from './index';

describe('shared/theme smart fixes', () => {
  const broken = THEME_PRESETS.find((p) => p.id === 'pastel-broken')!;

  it('resolves every failing check in Pastel Startup for both modes', () => {
    expect(auditThemeMode(computeModeSmartFixes(broken.tokens.light, 'srgb')).failCount).toBe(0);
    expect(auditThemeMode(computeModeSmartFixes(broken.tokens.dark, 'srgb')).failCount).toBe(0);
  });

  it('fixes both modes together and reports the fixed count', () => {
    const before = countThemeFailures(broken.tokens);
    const { tokens, fixedCount } = computeThemeSmartFixes(broken.tokens, 'srgb');

    expect(before).toBeGreaterThan(0);
    expect(countThemeFailures(tokens)).toBe(0);
    expect(fixedCount).toBe(before);
  });
});
