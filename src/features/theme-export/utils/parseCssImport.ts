import { formatHex, parse } from 'culori';
import type { GamutTarget } from '@/shared/color';
import {
  DEFAULT_PRESET,
  deriveDarkFromLight,
  type ThemeModeTokens,
  type ThemeRole,
  type ThemeTokens,
} from '@/shared/theme';

export interface ParsedCssImport {
  tokens: ThemeTokens;
  matchedCount: number;
  derivedDark: boolean;
}

const VAR_ROLE_MAP: Record<string, ThemeRole> = {
  bg: 'bg',
  background: 'bg',
  'color-bg': 'bg',
  'color-background': 'bg',
  surface: 'surface',
  card: 'surface',
  'color-surface': 'surface',
  'color-card': 'surface',
  border: 'border',
  'color-border': 'border',
  text: 'text',
  foreground: 'text',
  'card-foreground': 'text',
  'color-text': 'text',
  'color-foreground': 'text',
  muted: 'muted',
  'muted-foreground': 'muted',
  'color-muted': 'muted',
  primary: 'primary',
  'color-primary': 'primary',
  'on-primary': 'onPrimary',
  onprimary: 'onPrimary',
  'primary-foreground': 'onPrimary',
  'color-on-primary': 'onPrimary',
  success: 'success',
  'color-success': 'success',
  warning: 'warning',
  'color-warning': 'warning',
  danger: 'danger',
  destructive: 'danger',
  'color-danger': 'danger',
  'color-destructive': 'danger',
};

function parseCssColorToHex(rawValue: string): string | null {
  const cleaned = rawValue.replace(/\/\*[\s\S]*?\*\//g, '').trim();
  if (!cleaned) return null;

  const direct = parse(cleaned);
  if (direct) return formatHex(direct).toUpperCase();

  // Support shadcn bare HSL triplet syntax like "222.2 84% 4.9%" or "222.2 84% 4.9% / 1"
  if (/^-?\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%(\s*\/\s*[\d.%]+)?$/.test(cleaned)) {
    const hslParsed = parse(`hsl(${cleaned})`);
    if (hslParsed) return formatHex(hslParsed).toUpperCase();
  }

  return null;
}

function parseDeclarations(
  body: string,
  target: ThemeModeTokens,
): number {
  let hits = 0;
  const declRegex = /--([a-zA-Z0-9_-]+)\s*:\s*([^;}\n]+);?/g;
  let match: RegExpExecArray | null = declRegex.exec(body);

  while (match) {
    const rawName = (match[1] ?? '').toLowerCase();
    const rawVal = match[2] ?? '';
    const role = VAR_ROLE_MAP[rawName];
    if (role) {
      const hex = parseCssColorToHex(rawVal);
      if (hex) {
        target[role] = hex;
        hits += 1;
      }
    }
    match = declRegex.exec(body);
  }

  return hits;
}

/**
 * Parses pasted CSS custom properties, Tailwind v4 `@theme` blocks, or `shadcn/ui`
 * `:root` / `.dark` variables into Light & Dark ChromaProof tokens.
 */
export function parseCssTokens(
  cssInput: string,
  gamut: GamutTarget = 'srgb',
): ParsedCssImport {
  const light: ThemeModeTokens = { ...DEFAULT_PRESET.tokens.light };
  const dark: ThemeModeTokens = { ...DEFAULT_PRESET.tokens.dark };

  const darkBlockRegex =
    /(?:\.dark|\[data-theme\s*=\s*["']dark["']\])\s*\{([\s\S]*?)\}/gi;
  const lightBlockRegex = /(?::root|@theme(?:\s+inline)?)\s*\{([\s\S]*?)\}/gi;

  let lightHits = 0;
  let darkHits = 0;

  let m: RegExpExecArray | null = lightBlockRegex.exec(cssInput);
  while (m) {
    lightHits += parseDeclarations(m[1] ?? '', light);
    m = lightBlockRegex.exec(cssInput);
  }

  m = darkBlockRegex.exec(cssInput);
  while (m) {
    darkHits += parseDeclarations(m[1] ?? '', dark);
    m = darkBlockRegex.exec(cssInput);
  }

  // Fallback: if user pasted raw declarations without :root / .dark selectors
  if (lightHits === 0 && darkHits === 0) {
    lightHits = parseDeclarations(cssInput, light);
  }

  const derivedDark = lightHits > 0 && darkHits === 0;
  const finalDark = derivedDark ? deriveDarkFromLight(light, gamut) : dark;

  return {
    tokens: { light, dark: finalDark },
    matchedCount: lightHits + darkHits,
    derivedDark,
  };
}
