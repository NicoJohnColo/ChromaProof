import { formatOklch, hexToOklch } from '@/shared/color';
import type { ThemeMode, ThemeModeTokens, ThemeRole, ThemeTokens } from '@/shared/theme';

export type ExportFormat = 'tailwind' | 'css' | 'light-dark' | 'shadcn' | 'json';
export type ExportColorNotation = 'oklch' | 'hex';

const ROLE_ORDER: readonly ThemeRole[] = [
  'bg',
  'surface',
  'border',
  'text',
  'muted',
  'primary',
  'onPrimary',
  'success',
  'warning',
  'danger',
];

const CSS_VAR_NAME: Record<ThemeRole, string> = {
  bg: 'bg',
  surface: 'surface',
  border: 'border',
  text: 'text',
  muted: 'muted',
  primary: 'primary',
  onPrimary: 'on-primary',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

function formatColor(hex: string, notation: ExportColorNotation): string {
  return notation === 'hex' ? hex : formatOklch(hexToOklch(hex));
}

function formatCssBlock(tokens: ThemeModeTokens, notation: ExportColorNotation): string {
  return ROLE_ORDER.map((role) => {
    const hex = tokens[role];
    const value = formatColor(hex, notation);
    return notation === 'oklch'
      ? `  --color-${CSS_VAR_NAME[role]}: ${value}; /* ${hex} */`
      : `  --color-${CSS_VAR_NAME[role]}: ${value};`;
  }).join('\n');
}

export function formatThemeExport(
  tokens: ThemeTokens,
  format: ExportFormat,
  notation: ExportColorNotation = 'oklch',
): string {
  if (format === 'css') {
    return `:root {\n${formatCssBlock(tokens.light, notation)}\n}\n\n[data-theme="dark"] {\n${formatCssBlock(tokens.dark, notation)}\n}`;
  }

  if (format === 'light-dark') {
    const lines = ROLE_ORDER.map((role) => {
      const lightVal = formatColor(tokens.light[role], notation);
      const darkVal = formatColor(tokens.dark[role], notation);
      return `  --color-${CSS_VAR_NAME[role]}: light-dark(${lightVal}, ${darkVal});`;
    }).join('\n');
    return `:root {\n  color-scheme: light dark;\n${lines}\n}`;
  }

  if (format === 'tailwind') {
    const themeVars = ROLE_ORDER.map(
      (role) => `  --color-${CSS_VAR_NAME[role]}: ${formatColor(tokens.light[role], notation)};`,
    ).join('\n');
    const darkOverrides = ROLE_ORDER.map(
      (role) => `  --color-${CSS_VAR_NAME[role]}: ${formatColor(tokens.dark[role], notation)};`,
    ).join('\n');

    return `@import "tailwindcss";\n\n@theme {\n${themeVars}\n}\n\n.dark {\n${darkOverrides}\n}`;
  }

  if (format === 'json') {
    const mapMode = (modeTokens: ThemeModeTokens) =>
      Object.fromEntries(
        ROLE_ORDER.map((role) => [
          role,
          {
            hex: modeTokens[role],
            oklch: formatOklch(hexToOklch(modeTokens[role])),
          },
        ]),
      );
    return JSON.stringify(
      { light: mapMode(tokens.light), dark: mapMode(tokens.dark) },
      null,
      2,
    );
  }

  const mapShadcn = (modeTokens: ThemeModeTokens) =>
    [
      `  --background: ${formatColor(modeTokens.bg, notation)};`,
      `  --foreground: ${formatColor(modeTokens.text, notation)};`,
      `  --card: ${formatColor(modeTokens.surface, notation)};`,
      `  --card-foreground: ${formatColor(modeTokens.text, notation)};`,
      `  --primary: ${formatColor(modeTokens.primary, notation)};`,
      `  --primary-foreground: ${formatColor(modeTokens.onPrimary, notation)};`,
      `  --muted: ${formatColor(modeTokens.surface, notation)};`,
      `  --muted-foreground: ${formatColor(modeTokens.muted, notation)};`,
      `  --border: ${formatColor(modeTokens.border, notation)};`,
      `  --ring: ${formatColor(modeTokens.primary, notation)};`,
      `  --destructive: ${formatColor(modeTokens.danger, notation)};`,
    ].join('\n');

  return `:root {\n${mapShadcn(tokens.light)}\n}\n\n.dark {\n${mapShadcn(tokens.dark)}\n}`;
}

export interface TokenDiffEntry {
  mode: ThemeMode;
  role: ThemeRole;
  fromHex: string;
  toHex: string;
}

export function diffThemeTokens(
  before: ThemeTokens,
  after: ThemeTokens,
): TokenDiffEntry[] {
  const diffs: TokenDiffEntry[] = [];
  for (const mode of ['light', 'dark'] as const) {
    for (const role of ROLE_ORDER) {
      if (before[mode][role] !== after[mode][role]) {
        diffs.push({
          mode,
          role,
          fromHex: before[mode][role],
          toHex: after[mode][role],
        });
      }
    }
  }
  return diffs;
}
