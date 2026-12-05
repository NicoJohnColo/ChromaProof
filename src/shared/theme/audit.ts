import {
  compositeOver,
  measureContrast,
  oklabDeltaE,
  simulateCvd,
  type ContrastResult,
  type CvdMode,
} from '@/shared/color';
import type { ThemeModeTokens, ThemeRole } from './types';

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
  const checks: AuditCheck[] = [
    buildCheck('text-on-bg', 'Primary Text / App BG', 'text', 'bg', tokens.text, tokens.bg, 4.5, 'text'),
    buildCheck('text-on-surface', 'Primary Text / Card', 'text', 'surface', tokens.text, tokens.surface, 4.5, 'text'),
    buildCheck('muted-on-surface', 'Muted Text / Card', 'muted', 'surface', tokens.muted, tokens.surface, 4.5, 'text'),
    buildCheck('onPrimary-on-primary', 'Button Label / Primary CTA', 'onPrimary', 'primary', tokens.onPrimary, tokens.primary, 4.5, 'text'),
    buildCheck('primary-on-surface', 'Primary Focus / Card', 'primary', 'surface', tokens.primary, tokens.surface, 3.0, 'non-text'),
    buildCheck('success-badge', 'Success Pill (12% Tint)', 'success', 'surface', tokens.success, compositeOver(tokens.success, tokens.surface, 0.12), 4.5, 'tinted-badge'),
    buildCheck('warning-badge', 'Warning Pill (12% Tint)', 'warning', 'surface', tokens.warning, compositeOver(tokens.warning, tokens.surface, 0.12), 4.5, 'tinted-badge'),
    buildCheck('danger-badge', 'Danger Pill (12% Tint)', 'danger', 'surface', tokens.danger, compositeOver(tokens.danger, tokens.surface, 0.12), 4.5, 'tinted-badge'),
  ];

  const passCount = checks.filter((c) => c.passes).length;
  const failCount = checks.length - passCount;
  const collisions = detectCvdCollisions(tokens, cvdMode);

  return { checks, passCount, failCount, collisions };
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
    ['success-vs-danger', 'success', 'danger', 'Success & Danger badges appear too similar'],
    ['success-vs-warning', 'success', 'warning', 'Success & Warning badges appear too similar'],
    ['warning-vs-danger', 'warning', 'danger', 'Warning & Danger badges appear too similar'],
  ];

  const warnings: CvdCollisionWarning[] = [];
  for (const [id, roleA, roleB, label] of pairs) {
    const simA = simulateCvd(tokens[roleA], cvdMode);
    const simB = simulateCvd(tokens[roleB], cvdMode);
    const deltaE = oklabDeltaE(simA, simB);
    if (deltaE < 10) {
      warnings.push({ id, label, roleA, roleB, deltaE });
    }
  }
  return warnings;
}
