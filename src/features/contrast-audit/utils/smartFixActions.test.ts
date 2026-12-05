import { describe, expect, it } from 'vitest';
import { auditThemeMode, THEME_PRESETS } from '@/shared/theme';
import { computeModeSmartFixes } from './smartFixActions';

describe('contrast-audit smartFixActions', () => {
  it('resolves all failing checks in Pastel Startup for both light and dark modes', () => {
    const broken = THEME_PRESETS.find((p) => p.id === 'pastel-broken');
    expect(broken).toBeDefined();

    const fixedLight = computeModeSmartFixes(broken!.tokens.light, 'srgb');
    const fixedDark = computeModeSmartFixes(broken!.tokens.dark, 'srgb');

    expect(auditThemeMode(fixedLight).failCount).toBe(0);
    expect(auditThemeMode(fixedDark).failCount).toBe(0);
  });
});
