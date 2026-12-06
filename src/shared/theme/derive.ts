import {
  hexToOklch,
  measureContrast,
  normalizeHex,
  oklchToHex,
  smartFixLightness,
  smartFixTintedLightness,
  type GamutTarget,
} from '@/shared/color';
import { BADGE_TINT_ALPHA } from './audit';
import { computeModeSmartFixes, computeThemeSmartFixes } from './fixes';
import type { ThemeModeTokens, ThemeTokens } from './types';

function pickOnColor(bgHex: string, lightInk = '#FFFFFF', darkInk = '#09090B'): string {
  const lightRatio = measureContrast(lightInk, bgHex).ratio;
  const darkRatio = measureContrast(darkInk, bgHex).ratio;
  return lightRatio >= darkRatio ? lightInk : darkInk;
}

/**
 * Derives an accessible Dark Mode palette from Light Mode tokens.
 * Preserves brand hue while elevating dark surfaces and attenuating chroma so
 * saturated accents stay crisp without neon halation on dark backgrounds.
 */
export function deriveDarkFromLight(
  light: ThemeModeTokens,
  gamut: GamutTarget = 'srgb',
): ThemeModeTokens {
  const bgOklch = hexToOklch(light.bg);
  const textOklch = hexToOklch(light.text);
  const mutedOklch = hexToOklch(light.muted);
  const primaryOklch = hexToOklch(light.primary);

  const surfaceHue = bgOklch.c > 0.002 ? bgOklch.h : primaryOklch.h;
  const darkBg = oklchToHex({ l: 0.141, c: Math.min(bgOklch.c, 0.006), h: surfaceHue }, gamut);
  const darkSurface = oklchToHex({ l: 0.21, c: Math.min(bgOklch.c + 0.002, 0.008), h: surfaceHue }, gamut);
  const darkBorder = oklchToHex({ l: 0.28, c: Math.min(bgOklch.c + 0.003, 0.012), h: surfaceHue }, gamut);
  const darkText = oklchToHex({ l: 0.982, c: Math.min(textOklch.c, 0.006), h: textOklch.h }, gamut);
  const darkMuted = oklchToHex({ l: 0.715, c: Math.min(mutedOklch.c, 0.018), h: mutedOklch.h }, gamut);

  const darkPrimaryChroma =
    primaryOklch.c > 0.02
      ? Math.min(0.18, Math.max(0.06, primaryOklch.c * 0.74))
      : primaryOklch.c;
  const darkPrimary = oklchToHex(
    { l: 0.695, c: darkPrimaryChroma, h: primaryOklch.h },
    gamut,
  );
  const darkOnPrimary = pickOnColor(darkPrimary, '#FAFAFA', '#09090B');

  const deriveStatus = (hex: string, fallbackHue: number): string => {
    const o = hexToOklch(hex);
    const h = o.c > 0.02 ? o.h : fallbackHue;
    const c = Math.min(0.185, Math.max(0.12, o.c * 0.85));
    const seed = oklchToHex({ l: 0.76, c, h }, gamut);
    return smartFixTintedLightness(seed, darkSurface, BADGE_TINT_ALPHA, 4.5, gamut).hex;
  };

  return computeModeSmartFixes(
    {
      bg: darkBg,
      surface: darkSurface,
      border: darkBorder,
      text: darkText,
      muted: darkMuted,
      primary: darkPrimary,
      onPrimary: darkOnPrimary,
      success: deriveStatus(light.success, 148),
      warning: deriveStatus(light.warning, 75),
      danger: deriveStatus(light.danger, 25),
    },
    gamut,
  );
}

/**
 * Generates a full Light & Dark accessible theme from a single brand color,
 * subtly tinting neutrals toward the brand hue and harmonizing status colors.
 */
export function generateThemeFromBrand(
  brandInput: string,
  gamut: GamutTarget = 'srgb',
): ThemeTokens {
  const brandHex = normalizeHex(brandInput) ?? '#4F46E5';
  const brand = hexToOklch(brandHex);

  const neutralC = Math.min(0.01, brand.c * 0.045);
  const lightSurface = '#FFFFFF';
  const lightBg = oklchToHex({ l: 0.985, c: neutralC * 0.6, h: brand.h }, gamut);
  const lightBorder = oklchToHex({ l: 0.905, c: neutralC * 0.9, h: brand.h }, gamut);
  const lightText = oklchToHex({ l: 0.145, c: neutralC, h: brand.h }, gamut);
  const lightMuted = smartFixLightness(
    oklchToHex({ l: 0.45, c: Math.min(0.024, brand.c * 0.09), h: brand.h }, gamut),
    lightSurface,
    4.5,
    gamut,
  ).hex;

  const lightPrimary =
    measureContrast(brandHex, lightSurface).ratio >= 3.0
      ? brandHex
      : smartFixLightness(brandHex, lightSurface, 3.0, gamut).hex;
  const lightOnPrimary = pickOnColor(lightPrimary, '#FFFFFF', '#09090B');

  const solveLightStatus = (hue: number, chroma: number): string =>
    smartFixTintedLightness(
      oklchToHex({ l: 0.48, c: chroma, h: hue }, gamut),
      lightSurface,
      BADGE_TINT_ALPHA,
      4.5,
      gamut,
    ).hex;

  const light: ThemeModeTokens = {
    bg: lightBg,
    surface: lightSurface,
    border: lightBorder,
    text: lightText,
    muted: lightMuted,
    primary: lightPrimary,
    onPrimary: lightOnPrimary,
    success: solveLightStatus(148, 0.16),
    warning: solveLightStatus(72, 0.16),
    danger: solveLightStatus(25, 0.2),
  };

  const dark = deriveDarkFromLight(light, gamut);
  return computeThemeSmartFixes({ light, dark }, gamut).tokens;
}

/**
 * Maps extracted image swatches into a complete, accessible Light & Dark theme by
 * selecting the strongest vibrant swatch as the primary brand color.
 */
export function mapExtractedSwatchesToTheme(
  swatches: readonly string[],
  gamut: GamutTarget = 'srgb',
): ThemeTokens {
  if (swatches.length === 0) {
    return generateThemeFromBrand('#4F46E5', gamut);
  }

  let bestHex = swatches[0]!;
  let bestScore = -1;

  for (const hex of swatches) {
    const o = hexToOklch(hex);
    const score = o.c * (1 - Math.abs(o.l - 0.52) * 0.55);
    if (score > bestScore) {
      bestScore = score;
      bestHex = hex;
    }
  }

  const generated = generateThemeFromBrand(bestHex, gamut);

  // If the image has a soft light backdrop tint, preserve its subtle warmth/coolness on light.bg.
  const lightTint = swatches.find((hex) => {
    const o = hexToOklch(hex);
    return o.l >= 0.88 && o.c <= 0.06;
  });
  if (lightTint) {
    const o = hexToOklch(lightTint);
    generated.light.bg = oklchToHex({ l: 0.982, c: Math.min(o.c, 0.015), h: o.h }, gamut);
  }

  return computeThemeSmartFixes(generated, gamut).tokens;
}
