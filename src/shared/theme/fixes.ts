import {
  smartFixLightness,
  smartFixTintedLightness,
  type GamutTarget,
} from '@/shared/color';
import { auditThemeMode, BADGE_TINT_ALPHA, type AuditCheck } from './audit';
import type { ThemeModeTokens, ThemeTokens } from './types';

/** Returns the Smart-Fixed HEX for a single failing check (H & C preserved, L nudged). */
export function computeSingleCheckFix(
  check: AuditCheck,
  tokens: ThemeModeTokens,
  gamut: GamutTarget,
): string {
  if (check.kind === 'tinted-badge') {
    return smartFixTintedLightness(
      tokens[check.fgRole],
      tokens.surface,
      BADGE_TINT_ALPHA,
      check.targetRatio,
      gamut,
    ).hex;
  }
  return smartFixLightness(tokens[check.fgRole], check.bgHex, check.targetRatio, gamut).hex;
}

/** Fixes every failing check in one mode. Primary is fixed first so its label is solved against the new fill. */
export function computeModeSmartFixes(
  tokens: ThemeModeTokens,
  gamut: GamutTarget,
): ThemeModeTokens {
  const updated: ThemeModeTokens = { ...tokens };

  const primaryCheck = auditThemeMode(updated).checks.find((c) => c.id === 'primary-on-surface');
  if (primaryCheck && !primaryCheck.passes) {
    updated.primary = smartFixLightness(
      updated.primary,
      updated.surface,
      primaryCheck.targetRatio,
      gamut,
    ).hex;
  }

  for (const check of auditThemeMode(updated).checks) {
    if (check.passes || check.id === 'primary-on-surface') continue;
    updated[check.fgRole] = computeSingleCheckFix(check, updated, gamut);
  }

  return updated;
}

export function countThemeFailures(tokens: ThemeTokens): number {
  return auditThemeMode(tokens.light).failCount + auditThemeMode(tokens.dark).failCount;
}

/** Fixes both modes at once (single undo step when committed together). */
export function computeThemeSmartFixes(
  tokens: ThemeTokens,
  gamut: GamutTarget,
): { tokens: ThemeTokens; fixedCount: number } {
  const before = countThemeFailures(tokens);
  const next: ThemeTokens = {
    light: computeModeSmartFixes(tokens.light, gamut),
    dark: computeModeSmartFixes(tokens.dark, gamut),
  };
  return { tokens: next, fixedCount: before - countThemeFailures(next) };
}
