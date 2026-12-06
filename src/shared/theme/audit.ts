import {
  compositeOver,
  measureContrast,
  oklabDeltaE,
  simulateCvd,
  type ContrastResult,
  type CvdMode,
} from '@/shared/color';
import type { ThemeModeTokens, ThemeRole } from './types';

/** Alpha used for tinted status badge backgrounds across preview & audit. */
export const BADGE_TINT_ALPHA = 0.12;

export interface AuditCheck {
  id: string;
  label: string;
  fgRole: ThemeRole;
  bgRole: ThemeRole;
  fgHex: string;
  bgHex: string;
  targetRatio: number;
  kind: 'text' | 'non-text' | 'tinted-badge';
  result: ContrastResult;
  passes: boolean;
}

export interface CvdCollisionWarning {
  id: string;
  label: string;
  roleA: ThemeRole;
  roleB: ThemeRole;
  deltaE: number;
}

export interface ModeAuditReport {
  checks: AuditCheck[];
  passCount: number;
  failCount: number;
  collisions: CvdCollisionWarning[];
}

export function auditThemeMode(
  tokens: ThemeModeTokens,
  cvdMode: CvdMode = 'none',
): ModeAuditReport {
  const tint = (role: ThemeRole) => compositeOver(tokens[role], tokens.surface, BADGE_TINT_ALPHA);

  const checks: AuditCheck[] = [
    buildCheck('text-on-bg', 'Text on background', 'text', 'bg', tokens.text, tokens.bg, 4.5, 'text'),
    buildCheck('text-on-surface', 'Text on surface', 'text', 'surface', tokens.text, tokens.surface, 4.5, 'text'),
    buildCheck('muted-on-bg', 'Muted text on background', 'muted', 'bg', tokens.muted, tokens.bg, 4.5, 'text'),
    buildCheck('muted-on-surface', 'Muted text on surface', 'muted', 'surface', tokens.muted, tokens.surface, 4.5, 'text'),
    buildCheck('onPrimary-on-primary', 'Primary button label', 'onPrimary', 'primary', tokens.onPrimary, tokens.primary, 4.5, 'text'),
    buildCheck('primary-on-surface', 'Primary on surface (UI)', 'primary', 'surface', tokens.primary, tokens.surface, 3.0, 'non-text'),
    buildCheck('success-badge', 'Success badge', 'success', 'surface', tokens.success, tint('success'), 4.5, 'tinted-badge'),
    buildCheck('warning-badge', 'Warning badge', 'warning', 'surface', tokens.warning, tint('warning'), 4.5, 'tinted-badge'),
    buildCheck('danger-badge', 'Danger badge', 'danger', 'surface', tokens.danger, tint('danger'), 4.5, 'tinted-badge'),
  ];

  const passCount = checks.filter((c) => c.passes).length;

  return {
    checks,
    passCount,
    failCount: checks.length - passCount,
    collisions: detectCvdCollisions(tokens, cvdMode),
  };
}

function buildCheck(
  id: string,
  label: string,
  fgRole: ThemeRole,
  bgRole: ThemeRole,
  fgHex: string,
  bgHex: string,
  targetRatio: number,
  kind: AuditCheck['kind'],
): AuditCheck {
  const result = measureContrast(fgHex, bgHex);
  return {
    id,
    label,
    fgRole,
    bgRole,
    fgHex,
    bgHex,
    targetRatio,
    kind,
    result,
    passes: result.ratio >= targetRatio,
  };
}

function detectCvdCollisions(
  tokens: ThemeModeTokens,
  cvdMode: CvdMode,
): CvdCollisionWarning[] {
  if (cvdMode === 'none') return [];

  const pairs: ReadonlyArray<[string, ThemeRole, ThemeRole, string]> = [
    ['success-vs-danger', 'success', 'danger', 'Success & Danger look alike'],
    ['success-vs-warning', 'success', 'warning', 'Success & Warning look alike'],
    ['warning-vs-danger', 'warning', 'danger', 'Warning & Danger look alike'],
  ];

  const warnings: CvdCollisionWarning[] = [];
  for (const [id, roleA, roleB, label] of pairs) {
    const deltaE = oklabDeltaE(
      simulateCvd(tokens[roleA], cvdMode),
      simulateCvd(tokens[roleB], cvdMode),
    );
    if (deltaE < 10) {
      warnings.push({ id, label, roleA, roleB, deltaE });
    }
  }
  return warnings;
}
