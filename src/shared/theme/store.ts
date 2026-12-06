import { create } from 'zustand';
import type { CvdMode, GamutTarget } from '@/shared/color';
import { DEFAULT_PRESET, THEME_PRESETS } from './presets';
import { PREVIEW_ZOOM_MAX, PREVIEW_ZOOM_MIN, PREVIEW_ZOOM_STEP } from './types';
import type {
  PreviewScreen,
  PreviewViewMode,
  ThemeMode,
  ThemeModeTokens,
  ThemeRole,
  ThemeTokens,
} from './types';

const STORAGE_KEY = 'chromaproof:v1:tokens';
const SHARE_PREFIX = '#theme=';
const MAX_HISTORY = 30;

function cloneTokens(tokens: ThemeTokens): ThemeTokens {
  return { light: { ...tokens.light }, dark: { ...tokens.dark } };
}

function withDefaults(partial: Partial<ThemeTokens>): ThemeTokens | null {
  if (!partial.light || !partial.dark) return null;
  return {
    light: { ...DEFAULT_PRESET.tokens.light, ...partial.light },
    dark: { ...DEFAULT_PRESET.tokens.dark, ...partial.dark },
  };
}

function decodeThemeShareHash(hash: string): Partial<ThemeTokens> {
  const binary = atob(decodeURIComponent(hash.slice(SHARE_PREFIX.length)));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)) as Partial<ThemeTokens>;
}

export function encodeThemeShareHash(tokens: ThemeTokens): string {
  const bytes = new TextEncoder().encode(JSON.stringify(tokens));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `${SHARE_PREFIX}${encodeURIComponent(btoa(binary))}`;
}

function loadInitialTokens(): ThemeTokens {
  if (typeof window === 'undefined') return cloneTokens(DEFAULT_PRESET.tokens);
  try {
    if (window.location.hash.startsWith(SHARE_PREFIX)) {
      const shared = withDefaults(decodeThemeShareHash(window.location.hash));
      if (shared) return shared;
    }
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = withDefaults(JSON.parse(stored) as Partial<ThemeTokens>);
      if (parsed) return parsed;
    }
  } catch {
    // Malformed hash or storage payload: fall back to the default preset
  }
  return cloneTokens(DEFAULT_PRESET.tokens);
}

function findMatchingPresetId(tokens: ThemeTokens): string | null {
  const matches = (a: ThemeModeTokens, b: ThemeModeTokens) =>
    (Object.keys(a) as ThemeRole[]).every((role) => a[role] === b[role]);
  return (
    THEME_PRESETS.find(
      (preset) =>
        matches(preset.tokens.light, tokens.light) && matches(preset.tokens.dark, tokens.dark),
    )?.id ?? null
  );
}

function persistTokens(tokens: ThemeTokens): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    if (window.location.hash.startsWith(SHARE_PREFIX)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  } catch {
    // Storage may be unavailable (private mode)
  }
}

export interface ThemeStoreState {
  tokens: ThemeTokens;
  activePresetId: string | null;
  selectedRole: ThemeRole;
  editingMode: ThemeMode;
  previewMode: PreviewViewMode;
  activeScreen: PreviewScreen;
  previewZoom: number;
  previewViewResetTick: number;
  studioDark: boolean;
  cvdMode: CvdMode;
  gamutTarget: GamutTarget;
  auditOverlay: boolean;
  exportModalOpen: boolean;
  auditDrawerOpen: boolean;
  tokenEditorOpen: boolean;
  past: ThemeTokens[];
  future: ThemeTokens[];

  setToken: (mode: ThemeMode, role: ThemeRole, hex: string) => void;
  replaceModeTokens: (mode: ThemeMode, next: ThemeModeTokens) => void;
  replaceTokens: (next: ThemeTokens) => void;
  applyPreset: (presetId: string) => void;
  selectRole: (role: ThemeRole) => void;
  /** Selects a role in a mode and opens the token editor popover. */
  editToken: (mode: ThemeMode, role: ThemeRole) => void;
  setTokenEditorOpen: (open: boolean) => void;
  setEditingMode: (mode: ThemeMode) => void;
  setPreviewMode: (mode: PreviewViewMode) => void;
  setActiveScreen: (screen: PreviewScreen) => void;
  setPreviewZoom: (zoom: number) => void;
  stepPreviewZoom: (direction: 1 | -1) => void;
  resetPreviewView: () => void;
  toggleStudioDark: () => void;
  setCvdMode: (mode: CvdMode) => void;
  setGamutTarget: (target: GamutTarget) => void;
  toggleAuditOverlay: () => void;
  setAuditOverlay: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  setAuditDrawerOpen: (open: boolean) => void;
  undo: () => void;
  redo: () => void;
}

function clampZoom(zoom: number): number {
  const clamped = Math.min(PREVIEW_ZOOM_MAX, Math.max(PREVIEW_ZOOM_MIN, zoom));
  return Math.round(clamped * 100) / 100;
}

const initialTokens = loadInitialTokens();

export const useThemeStore = create<ThemeStoreState>((set, get) => {
  const commit = (next: ThemeTokens) => {
    const current = get().tokens;
    persistTokens(next);
    set((state) => ({
      tokens: next,
      activePresetId: findMatchingPresetId(next),
      past: [...state.past.slice(-(MAX_HISTORY - 1)), cloneTokens(current)],
      future: [],
    }));
  };

  const modeState = (state: ThemeStoreState, editingMode: ThemeMode) => ({
    editingMode,
    previewMode: state.previewMode === 'split' ? ('split' as const) : editingMode,
  });

  return {
    tokens: initialTokens,
    activePresetId: findMatchingPresetId(initialTokens),
    selectedRole: 'primary',
    editingMode: 'light',
    previewMode: 'light',
    activeScreen: 'landing',
    previewZoom: 1,
    previewViewResetTick: 0,
    studioDark: false,
    cvdMode: 'none',
    gamutTarget: 'srgb',
    auditOverlay: false,
    exportModalOpen: false,
    auditDrawerOpen: false,
    tokenEditorOpen: false,
    past: [],
    future: [],

    setToken: (mode, role, hex) => {
      const current = get().tokens;
      if (current[mode][role] === hex) return;
      commit({ ...cloneTokens(current), [mode]: { ...current[mode], [role]: hex } });
    },

    replaceModeTokens: (mode, nextModeTokens) => {
      commit({ ...cloneTokens(get().tokens), [mode]: { ...nextModeTokens } });
    },

    replaceTokens: (next) => commit(cloneTokens(next)),

    applyPreset: (presetId) => {
      const preset = THEME_PRESETS.find((item) => item.id === presetId);
      if (preset) commit(cloneTokens(preset.tokens));
    },

    selectRole: (selectedRole) => set({ selectedRole }),

    editToken: (mode, role) =>
      set((state) => ({ ...modeState(state, mode), selectedRole: role, tokenEditorOpen: true })),

    setTokenEditorOpen: (tokenEditorOpen) => set({ tokenEditorOpen }),

    setEditingMode: (mode) => set((state) => modeState(state, mode)),

    setPreviewMode: (previewMode) =>
      set((state) => ({
        previewMode,
        editingMode: previewMode === 'split' ? state.editingMode : previewMode,
      })),

    setActiveScreen: (activeScreen) => set({ activeScreen }),
    setPreviewZoom: (zoom) => set({ previewZoom: clampZoom(zoom) }),
    stepPreviewZoom: (direction) =>
      set((state) => ({ previewZoom: clampZoom(state.previewZoom + direction * PREVIEW_ZOOM_STEP) })),
    resetPreviewView: () =>
      set((state) => ({ previewZoom: 1, previewViewResetTick: state.previewViewResetTick + 1 })),
    toggleStudioDark: () => set((state) => ({ studioDark: !state.studioDark })),
    setCvdMode: (cvdMode) => set({ cvdMode }),
    setGamutTarget: (gamutTarget) => set({ gamutTarget }),
    toggleAuditOverlay: () => set((state) => ({ auditOverlay: !state.auditOverlay })),
    setAuditOverlay: (auditOverlay) => set({ auditOverlay }),
    setExportModalOpen: (exportModalOpen) => set({ exportModalOpen }),
    setAuditDrawerOpen: (auditDrawerOpen) => set({ auditDrawerOpen }),

    undo: () => {
      const { past, tokens, future } = get();
      const previous = past[past.length - 1];
      if (!previous) return;
      persistTokens(previous);
      set({
        tokens: previous,
        activePresetId: findMatchingPresetId(previous),
        past: past.slice(0, -1),
        future: [cloneTokens(tokens), ...future.slice(0, MAX_HISTORY - 1)],
      });
    },

    redo: () => {
      const { past, tokens, future } = get();
      const next = future[0];
      if (!next) return;
      persistTokens(next);
      set({
        tokens: next,
        activePresetId: findMatchingPresetId(next),
        past: [...past.slice(-(MAX_HISTORY - 1)), cloneTokens(tokens)],
        future: future.slice(1),
      });
    },
  };
});
