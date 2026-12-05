import type { CSSProperties } from 'react';
import { compositeOver, simulateCvd, type CvdMode } from '@/shared/color';
import type { ThemeModeTokens } from '@/shared/theme';

export function buildPreviewCssVars(
  tokens: ThemeModeTokens,
  cvdMode: CvdMode,
): CSSProperties {
  const map = (hex: string) => simulateCvd(hex, cvdMode);

  const surface = map(tokens.surface);
  const success = map(tokens.success);
  const warning = map(tokens.warning);
  const danger = map(tokens.danger);

  return {
    '--pv-bg': map(tokens.bg),
    '--pv-surface': surface,
    '--pv-border': map(tokens.border),
    '--pv-text': map(tokens.text),
    '--pv-muted': map(tokens.muted),
    '--pv-primary': map(tokens.primary),
    '--pv-on-primary': map(tokens.onPrimary),
    '--pv-success': success,
    '--pv-success-tint': compositeOver(success, surface, 0.12),
    '--pv-warning': warning,
    '--pv-warning-tint': compositeOver(warning, surface, 0.12),
    '--pv-danger': danger,
    '--pv-danger-tint': compositeOver(danger, surface, 0.12),
  } as CSSProperties;
}
