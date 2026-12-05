import { create } from 'zustand';
import type { CvdMode, GamutTarget } from '@/shared/color';
import { DEFAULT_PRESET, THEME_PRESETS } from './presets';
import type {
  PreviewViewMode,
  ThemeMode,
  ThemeModeTokens,
  ThemeRole,
  ThemeTokens,
} from './types';

const STORAGE_KEY = 'chromaproof:v1:tokens';
const MAX_HISTORY = 30;

function cloneTokens(tokens: ThemeTokens): ThemeTokens {
  return {
    light: { ...tokens.light },
    dark: { ...tokens.dark },
  };
}

function decodeThemeShareHash(hash: string): Partial<ThemeTokens> | null {
  const encoded = hash.slice('#theme='.length);
  const binary = atob(decodeURIComponent(encoded));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const json = new TextDecoder().decode(bytes);
  return JSON.parse(json) as Partial<ThemeTokens>;
}

function loadInitialTokens(): ThemeTokens {
  if (typeof window === 'undefined') {
    return cloneTokens(DEFAULT_PRESET.tokens);
  }
  try {
    const hash = window.location.hash;
    if (hash.startsWith('#theme=')) {
      const decoded = decodeThemeShareHash(hash);
      if (decoded?.light && decoded.dark) {
        return {
          light: { ...DEFAULT_PRESET.tokens.light, ...decoded.light },
          dark: { ...DEFAULT_PRESET.tokens.dark, ...decoded.dark },
        };
      }
    }
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<ThemeTokens>;
      if (parsed.light && parsed.dark) {
        return {
          light: { ...DEFAULT_PRESET.tokens.light, ...parsed.light },
          dark: { ...DEFAULT_PRESET.tokens.dark, ...parsed.dark },
        };
      }
    }
  } catch {
    // Ignore malformed hash or storage payloads and fall back cleanly
  }
  return cloneTokens(DEFAULT_PRESET.tokens);
}

function findMatchingPresetId(tokens: ThemeTokens): string | null {
  for (const preset of THEME_PRESETS) {
    const lightMatch = (Object.keys(preset.tokens.light) as ThemeRole[]).every(
      (role) => preset.tokens.light[role] === tokens.light[role],
    );
    const darkMatch = (Object.keys(preset.tokens.dark) as ThemeRole[]).every(
      (role) => preset.tokens.dark[role] === tokens.dark[role],
    );
    if (lightMatch && darkMatch) return preset.id;
  }
  return null;
}

function persistTokens(tokens: ThemeTokens): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    if (window.location.hash.startsWith('#theme=')) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
  } catch {
    // Storage might be disabled in private browsing contexts
  }
}

export function encodeThemeShareHash(tokens: ThemeTokens): string {
  const json = JSON.stringify(tokens);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return `#theme=${encodeURIComponent(btoa(binary))}`;
}

export interface ThemeStoreState {
  tokens: ThemeTokens;
  activePresetId: string | null;
  selectedRole: ThemeRole;
  editingMode: ThemeMode;
  previewMode: PreviewViewMode;
  studioDark: boolean;
  cvdMode: CvdMode;
  gamutTarget: GamutTarget;
  auditOverlay: boolean;
  exportModalOpen: boolean;
  past: ThemeTokens[];
  future: ThemeTokens[];

  setToken: (mode: ThemeMode, role: ThemeRole, hex: string) => void;
  replaceModeTokens: (mode: ThemeMode, next: ThemeModeTokens) => void;
  applyPreset: (presetId: string) => void;
  selectRole: (role: ThemeRole) => void;
  setEditingMode: (mode: ThemeMode) => void;
  setPreviewMode: (mode: PreviewViewMode) => void;
  toggleStudioDark: () => void;
  setCvdMode: (mode: CvdMode) => void;
  setGamutTarget: (target: GamutTarget) => void;
  toggleAuditOverlay: () => void;
  setExportModalOpen: (open: boolean) => void;
  undo: () => void;
  redo: () => void;
}

const initialTokens = loadInitialTokens();

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  tokens: initialTokens,
  activePresetId: findMatchingPresetId(initialTokens),
  selectedRole: 'primary',
  editingMode: 'light',
  previewMode: 'split',
  studioDark: false,
  cvdMode: 'none',
  gamutTarget: 'srgb',
  auditOverlay: true,
  exportModalOpen: false,
  past: [],
  future: [],

  setToken: (mode, role, hex) => {
    const current = get().tokens;
    if (current[mode][role] === hex) return;
    const next: ThemeTokens = {
      ...cloneTokens(current),
      [mode]: { ...current[mode], [role]: hex },
    };
    persistTokens(next);
    set((state) => ({
      tokens: next,
      activePresetId: null,
      past: [...state.past.slice(-(MAX_HISTORY - 1)), cloneTokens(current)],
      future: [],
    }));
  },

  replaceModeTokens: (mode, nextModeTokens) => {
    const current = get().tokens;
    const next: ThemeTokens = {
      ...cloneTokens(current),
      [mode]: { ...nextModeTokens },
    };
    persistTokens(next);
    set((state) => ({
      tokens: next,
      activePresetId: null,
      past: [...state.past.slice(-(MAX_HISTORY - 1)), cloneTokens(current)],
      future: [],
    }));
  },

  applyPreset: (presetId) => {
    const preset = THEME_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    const current = get().tokens;
    const next = cloneTokens(preset.tokens);
    persistTokens(next);
    set((state) => ({
      tokens: next,
      activePresetId: preset.id,
      past: [...state.past.slice(-(MAX_HISTORY - 1)), cloneTokens(current)],
      future: [],
    }));
  },

  selectRole: (selectedRole) => set({ selectedRole }),
  setEditingMode: (editingMode) =>
    set((state) => ({
      editingMode,
      previewMode: state.previewMode === 'split' ? 'split' : editingMode,
    })),
  setPreviewMode: (previewMode) =>
    set((state) => ({
      previewMode,
      editingMode: previewMode === 'split' ? state.editingMode : previewMode,
    })),
  toggleStudioDark: () => set((state) => ({ studioDark: !state.studioDark })),
  setCvdMode: (cvdMode) => set({ cvdMode }),
  setGamutTarget: (gamutTarget) => set({ gamutTarget }),
  toggleAuditOverlay: () => set((state) => ({ auditOverlay: !state.auditOverlay })),
  setExportModalOpen: (exportModalOpen) => set({ exportModalOpen }),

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
}));
