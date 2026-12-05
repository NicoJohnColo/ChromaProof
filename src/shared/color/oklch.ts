import {
  clampChroma,
  converter,
  formatHex,
  inGamut,
  parse,
} from 'culori';
import type { GamutTarget, OklchColor } from './types';

const toOklch = converter('oklch');
const inSrgb = inGamut('rgb');
const inP3 = inGamut('p3');

const clampUnit = (value: number): number => Math.min(1, Math.max(0, value));

const normalizeHue = (hue: number | undefined): number => {
  if (hue === undefined || Number.isNaN(hue)) return 0;
  const wrapped = hue % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
};

export function normalizeHex(input: string): string | null {
  const parsed = parse(input.trim());
  if (!parsed) return null;
  return formatHex(parsed).toUpperCase();
}

export function isValidHex(input: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(input.trim());
}

export function isFullHex(input: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(input.trim());
}

export function hexToOklch(hex: string): OklchColor {
  const parsed = toOklch(hex);
  if (!parsed) {
    return { l: 0, c: 0, h: 0 };
  }
  return {
    l: clampUnit(parsed.l ?? 0),
    c: Math.max(0, parsed.c ?? 0),
    h: normalizeHue(parsed.h),
  };
}

export function isInGamut(color: OklchColor, gamut: GamutTarget = 'srgb'): boolean {
  const candidate = {
    mode: 'oklch' as const,
    l: clampUnit(color.l),
    c: Math.max(0, color.c),
    h: normalizeHue(color.h),
  };
  return gamut === 'p3' ? inP3(candidate) : inSrgb(candidate);
}

export function clampOklchToGamut(
  color: OklchColor,
  gamut: GamutTarget = 'srgb',
): { color: OklchColor; clamped: boolean } {
  const normalized: OklchColor = {
    l: clampUnit(color.l),
    c: Math.max(0, color.c),
    h: normalizeHue(color.h),
  };

  if (isInGamut(normalized, gamut)) {
    return { color: normalized, clamped: false };
  }

  const mapped = clampChroma(
    { mode: 'oklch', ...normalized },
    'oklch',
    gamut === 'p3' ? 'p3' : 'rgb',
  );

  return {
    color: {
      l: clampUnit(mapped.l ?? normalized.l),
      c: Math.max(0, mapped.c ?? 0),
      h: normalizeHue(mapped.h ?? normalized.h),
    },
    clamped: true,
  };
}

export function oklchToHex(color: OklchColor, gamut: GamutTarget = 'srgb'): string {
  const { color: mapped } = clampOklchToGamut(color, gamut);
  return formatHex({
    mode: 'oklch',
    l: mapped.l,
    c: mapped.c,
    h: mapped.h,
  }).toUpperCase();
}

export function formatOklch(color: OklchColor): string {
  const lPct = (clampUnit(color.l) * 100).toFixed(1);
  const cVal = Math.max(0, color.c).toFixed(3);
  const hVal = Math.round(normalizeHue(color.h));
  return `oklch(${lPct}% ${cVal} ${hVal})`;
}
