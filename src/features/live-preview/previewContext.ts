import { createContext, useCallback, useContext, type CSSProperties, type MouseEvent } from 'react';
import type { AuditCheck, PreviewScreen, ThemeMode, ThemeRole } from '@/shared/theme';

export interface PreviewContextValue {
  mode: ThemeMode;
  screen: PreviewScreen;
  auditOverlay: boolean;
  /** Inline `--pv-*` custom properties for the mini-website viewport. */
  cssVars: CSSProperties;
  checks: ReadonlyMap<string, AuditCheck>;
  /** Selects a token and opens its OKLCH editor. */
  edit: (role: ThemeRole) => void;
  /** Smart-fixes the failing audit check with the given id. */
  fix: (checkId: string) => void;
  navigate: (screen: PreviewScreen) => void;
}

const PreviewContext = createContext<PreviewContextValue | null>(null);

export const PreviewContextProvider = PreviewContext.Provider;

export function usePreview(): PreviewContextValue {
  const value = useContext(PreviewContext);
  if (!value) {
    throw new Error('usePreview must be used inside <PreviewProvider>');
  }
  return value;
}

/**
 * Returns props that make any element click-to-edit: clicking selects the given
 * token in the OKLCH editor. Innermost element wins (propagation is stopped).
 */
export function usePick() {
  const { edit } = usePreview();
  return useCallback(
    (role: ThemeRole) => ({
      'data-pick': role,
      onClick: (event: MouseEvent) => {
        event.stopPropagation();
        edit(role);
      },
    }),
    [edit],
  );
}
