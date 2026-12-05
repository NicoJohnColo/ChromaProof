import type { CvdMode, GamutTarget } from '@/shared/color';

export type ThemeMode = 'light' | 'dark';
export type PreviewViewMode = ThemeMode | 'split';

export type ThemeRole =
  | 'bg'
  | 'surface'
  | 'border'
  | 'text'
  | 'muted'
  | 'primary'
  | 'onPrimary'
  | 'success'
  | 'warning'
  | 'danger';

export type ThemeModeTokens = Record<ThemeRole, string>;

export interface ThemeTokens {
  light: ThemeModeTokens;
  dark: ThemeModeTokens;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  tokens: ThemeTokens;
}

export interface RoleMeta {
  role: ThemeRole;
  label: string;
  group: 'Surfaces' | 'Typography' | 'Brand & Actions' | 'Status';
  description: string;
}

export const THEME_ROLE_META: readonly RoleMeta[] = [
  { role: 'bg', label: 'App BG', group: 'Surfaces', description: 'Outer page canvas' },
  { role: 'surface', label: 'Card Surface', group: 'Surfaces', description: 'Cards, inputs & panels' },
  { role: 'border', label: 'Border', group: 'Surfaces', description: 'Dividers & input strokes' },
  { role: 'text', label: 'Primary Text', group: 'Typography', description: 'Headings & body copy' },
  { role: 'muted', label: 'Muted Text', group: 'Typography', description: 'Captions & metadata' },
  { role: 'primary', label: 'Primary CTA', group: 'Brand & Actions', description: 'Buttons, active nav & focus' },
  { role: 'onPrimary', label: 'On Primary', group: 'Brand & Actions', description: 'Text inside primary CTA' },
  { role: 'success', label: 'Success', group: 'Status', description: 'Passing badges & alerts' },
  { role: 'warning', label: 'Warning', group: 'Status', description: 'Caution badges & alerts' },
  { role: 'danger', label: 'Danger', group: 'Status', description: 'Error badges & destructive states' },
];

export interface StudioPreferences {
  previewMode: PreviewViewMode;
  studioDark: boolean;
  cvdMode: CvdMode;
  gamutTarget: GamutTarget;
  auditOverlay: boolean;
}
