import { formatOklch, hexToOklch } from '@/shared/color';
import type { ThemeModeTokens, ThemeRole, ThemeTokens } from '@/shared/theme';

export type ExportFormat = 'css' | 'tailwind' | 'shadcn';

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

function formatCssBlock(tokens: ThemeModeTokens): string {
  return ROLE_ORDER.map((role) => {
    const hex = tokens[role];
    const oklch = formatOklch(hexToOklch(hex));
    return `  --color-${CSS_VAR_NAME[role]}: ${oklch}; /* ${hex} */`;
  }).join('\n');
}

export function formatThemeExport(tokens: ThemeTokens, format: ExportFormat): string {
  if (format === 'css') {
    return `:root {\n${formatCssBlock(tokens.light)}\n}\n\n[data-theme="dark"] {\n${formatCssBlock(tokens.dark)}\n}`;
  }

  if (format === 'tailwind') {
    const themeVars = ROLE_ORDER.map(
      (role) => `  --color-${CSS_VAR_NAME[role]}: ${formatOklch(hexToOklch(tokens.light[role]))};`,
    ).join('\n');
    const darkOverrides = ROLE_ORDER.map(
      (role) => `  --color-${CSS_VAR_NAME[role]}: ${formatOklch(hexToOklch(tokens.dark[role]))};`,
    ).join('\n');

    return `@import "tailwindcss";\n\n@theme {\n${themeVars}\n}\n\n.dark {\n${darkOverrides}\n}`;
  }

  const mapShadcn = (modeTokens: ThemeModeTokens) =>
    [
      `  --background: ${formatOklch(hexToOklch(modeTokens.bg))};`,
      `  --foreground: ${formatOklch(hexToOklch(modeTokens.text))};`,
      `  --card: ${formatOklch(hexToOklch(modeTokens.surface))};`,
      `  --card-foreground: ${formatOklch(hexToOklch(modeTokens.text))};`,
      `  --primary: ${formatOklch(hexToOklch(modeTokens.primary))};`,
      `  --primary-foreground: ${formatOklch(hexToOklch(modeTokens.onPrimary))};`,
      `  --muted: ${formatOklch(hexToOklch(modeTokens.surface))};`,
      `  --muted-foreground: ${formatOklch(hexToOklch(modeTokens.muted))};`,
      `  --border: ${formatOklch(hexToOklch(modeTokens.border))};`,
      `  --ring: ${formatOklch(hexToOklch(modeTokens.primary))};`,
      `  --destructive: ${formatOklch(hexToOklch(modeTokens.danger))};`,
    ].join('\n');

  return `:root {\n${mapShadcn(tokens.light)}\n}\n\n.dark {\n${mapShadcn(tokens.dark)}\n}`;
}
