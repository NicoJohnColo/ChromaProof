import { useCallback, useMemo, type ReactNode } from 'react';
import {
  auditThemeMode,
  computeSingleCheckFix,
  useThemeStore,
  type AuditCheck,
  type ThemeMode,
  type ThemeModeTokens,
} from '@/shared/theme';
import { showToast } from '@/shared/ui';
import { PreviewContextProvider, type PreviewContextValue } from '../previewContext';
import { buildPreviewCssVars } from '../utils/buildPreviewCssVars';

export interface PreviewProviderProps {
  mode: ThemeMode;
  overrideTokens?: ThemeModeTokens;
  children: ReactNode;
}

export function PreviewProvider({ mode, overrideTokens, children }: PreviewProviderProps) {
  const storeTokens = useThemeStore((s) => s.tokens[mode]);
  const tokens = overrideTokens ?? storeTokens;
  const cvdMode = useThemeStore((s) => s.cvdMode);
  const auditOverlay = useThemeStore((s) => s.auditOverlay);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const screen = useThemeStore((s) => s.activeScreen);

  const setToken = useThemeStore((s) => s.setToken);
  const editToken = useThemeStore((s) => s.editToken);
  const setEditingMode = useThemeStore((s) => s.setEditingMode);
  const setActiveScreen = useThemeStore((s) => s.setActiveScreen);

  const cssVars = useMemo(() => buildPreviewCssVars(tokens, cvdMode), [tokens, cvdMode]);

  const checks = useMemo<ReadonlyMap<string, AuditCheck>>(
    () => new Map(auditThemeMode(tokens).checks.map((check) => [check.id, check])),
    [tokens],
  );

  const edit = useCallback((role: Parameters<PreviewContextValue['edit']>[0]) => editToken(mode, role), [editToken, mode]);

  const fix = useCallback(
    (checkId: string) => {
      const check = checks.get(checkId);
      if (!check || check.passes) return;
      setEditingMode(mode);
      setToken(mode, check.fgRole, computeSingleCheckFix(check, tokens, gamutTarget));
      showToast(`Fixed ${check.label.toLowerCase()}`, 'success');
    },
    [checks, gamutTarget, mode, setEditingMode, setToken, tokens],
  );

  const value = useMemo<PreviewContextValue>(
    () => ({
      mode,
      screen,
      auditOverlay,
      cssVars,
      checks,
      edit,
      fix,
      navigate: setActiveScreen,
    }),
    [mode, screen, auditOverlay, cssVars, checks, edit, fix, setActiveScreen],
  );

  return <PreviewContextProvider value={value}>{children}</PreviewContextProvider>;
}
