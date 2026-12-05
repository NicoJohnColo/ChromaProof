import { describe, expect, it } from 'vitest';
import { auditThemeMode, DEFAULT_PRESET, THEME_PRESETS } from './index';

describe('shared/theme audit', () => {
  it('passes all default checks for Gallery Neutral + Indigo in both modes', () => {
    const lightReport = auditThemeMode(DEFAULT_PRESET.tokens.light);
    const darkReport = auditThemeMode(DEFAULT_PRESET.tokens.dark);

    expect(lightReport.failCount).toBe(0);
    expect(darkReport.failCount).toBe(0);
  });

  it('flags intentional low-contrast checks in Pastel Startup preset', () => {
    const broken = THEME_PRESETS.find((p) => p.id === 'pastel-broken');
    expect(broken).toBeDefined();

    const lightReport = auditThemeMode(broken!.tokens.light);
    expect(lightReport.failCount).toBeGreaterThan(0);
  });
});
