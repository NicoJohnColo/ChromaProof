import {
  smartFixLightness,
  smartFixTintedLightness,
  type GamutTarget,
} from '@/shared/color';
import {
  auditThemeMode,
  type AuditCheck,
  type ThemeModeTokens,
} from '@/shared/theme';

export function computeSingleCheckFix(
  check: AuditCheck,
  tokens: ThemeModeTokens,
  gamut: GamutTarget,
): string {
  if (check.kind === 'tinted-badge') {
    return smartFixTintedLightness(
      tokens[check.fgRole],
      tokens.surface,
      0.12,
      check.targetRatio,
      gamut,
    ).hex;
  }
  return smartFixLightness(
    tokens[check.fgRole],
    check.bgHex,
    check.targetRatio,
    gamut,
  ).hex;
}

export function computeModeSmartFixes(
  tokens: ThemeModeTokens,
  gamut: GamutTarget,
): ThemeModeTokens {
  const updated: ThemeModeTokens = { ...tokens };

  // Fix primary before onPrimary so button text is calibrated against the updated CTA fill.
  const firstPass = auditThemeMode(updated);
  const primaryCheck = firstPass.checks.find((c) => c.id === 'primary-on-surface');
  if (primaryCheck && !primaryCheck.passes) {
    updated.primary = smartFixLightness(
      updated.primary,
      updated.surface,
      primaryCheck.targetRatio,
      gamut,
    ).hex;
  }

  const report = auditThemeMode(updated);
  for (const check of report.checks) {
    if (check.passes || check.id === 'primary-on-surface') continue;
    if (check.kind === 'tinted-badge') {
      updated[check.fgRole] = smartFixTintedLightness(
        updated[check.fgRole],
        updated.surface,
        0.12,
        check.targetRatio,
        gamut,
      ).hex;
      continue;
    }

    updated[check.fgRole] = smartFixLightness(
      updated[check.fgRole],
      updated[check.bgRole],
      check.targetRatio,
      gamut,
    ).hex;
  }

  return updated;
}
