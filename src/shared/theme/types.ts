export type ThemeMode = 'light' | 'dark';
export type PreviewViewMode = ThemeMode | 'split';
export type PreviewScreen = 'landing' | 'dashboard' | 'login' | 'pricing';
export type PreviewViewport = 'desktop' | 'mobile';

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

export type RoleGroup = 'Surfaces' | 'Text' | 'Brand' | 'Status';

export interface RoleMeta {
  role: ThemeRole;
  label: string;
  group: RoleGroup;
  description: string;
}

export const THEME_ROLE_META: readonly RoleMeta[] = [
  { role: 'bg', label: 'Background', group: 'Surfaces', description: 'Page canvas behind everything' },
  { role: 'surface', label: 'Surface', group: 'Surfaces', description: 'Cards, navbars, inputs & panels' },
  { role: 'border', label: 'Border', group: 'Surfaces', description: 'Dividers & input strokes' },
  { role: 'text', label: 'Text', group: 'Text', description: 'Headings & body copy' },
  { role: 'muted', label: 'Muted text', group: 'Text', description: 'Captions, hints & metadata' },
  { role: 'primary', label: 'Primary', group: 'Brand', description: 'CTAs, active states & focus rings' },
  { role: 'onPrimary', label: 'On primary', group: 'Brand', description: 'Label color inside primary buttons' },
  { role: 'success', label: 'Success', group: 'Status', description: 'Positive badges & confirmations' },
  { role: 'warning', label: 'Warning', group: 'Status', description: 'Caution badges & pending states' },
  { role: 'danger', label: 'Danger', group: 'Status', description: 'Errors & destructive actions' },
];

export interface PreviewScreenMeta {
  id: PreviewScreen;
  label: string;
  path: string;
  shortcut: string;
}

export const PREVIEW_SCREENS: readonly PreviewScreenMeta[] = [
  { id: 'landing', label: 'Landing', path: '/', shortcut: '1' },
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', shortcut: '2' },
  { id: 'login', label: 'Login', path: '/login', shortcut: '3' },
  { id: 'pricing', label: 'Pricing', path: '/pricing', shortcut: '4' },
];

/** Preview zoom bounds: placed screens scale on the canvas (40%–160%). */
export const PREVIEW_ZOOM_MIN = 0.4;
export const PREVIEW_ZOOM_MAX = 1.6;
export const PREVIEW_ZOOM_STEP = 0.1;
