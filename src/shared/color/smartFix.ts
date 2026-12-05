import { wcagContrast } from 'culori';
import { compositeOver } from './contrast';
import { clampOklchToGamut, hexToOklch, oklchToHex } from './oklch';
import type { GamutTarget, OklchColor, SmartFixResult } from './types';

function evaluateL(
  base: OklchColor,
  l: number,
  bgHex: string,
  gamut: GamutTarget,
): { hex: string; oklch: OklchColor; ratio: number; clamped: boolean } {
  const { color: mapped, clamped } = clampOklchToGamut({ ...base, l }, gamut);
  const hex = oklchToHex(mapped, gamut);
  const ratio = wcagContrast(hex, bgHex);
  return { hex, oklch: mapped, ratio, clamped };
}

function searchPole(
  base: OklchColor,
  startL: number,
  endL: number,
  bgHex: string,
  targetRatio: number,
  gamut: GamutTarget,
): SmartFixResult {
  const poleEval = evaluateL(base, endL, bgHex, gamut);
  if (poleEval.ratio < targetRatio) {
    return {
      hex: poleEval.hex,
      oklch: poleEval.oklch,
      ratio: Number(poleEval.ratio.toFixed(2)),
      clampedGamut: poleEval.clamped,
      reachedTarget: false,
    };
  }

  let low = startL;
  let high = endL;
  let best = poleEval;

  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    const candidate = evaluateL(base, mid, bgHex, gamut);
    if (candidate.ratio >= targetRatio) {
      best = candidate;
      high = mid;
    } else {
      low = mid;
    }
  }

  return {
    hex: best.hex,
    oklch: best.oklch,
    ratio: Number(best.ratio.toFixed(2)),
    clampedGamut: best.clamped,
    reachedTarget: true,
  };
}

/**
 * Nudges OKLCH Lightness (L) while preserving Hue (H) and maintaining
 * Chroma (C) inside the target gamut until foreground vs. background
 * meets `targetRatio`.
 */
export function smartFixLightness(
  fgHex: string,
  bgHex: string,
  targetRatio = 4.5,
  gamut: GamutTarget = 'srgb',
): SmartFixResult {
  const base = hexToOklch(fgHex);
  const currentRatio = wcagContrast(fgHex, bgHex);
  if (currentRatio >= targetRatio) {
    const { color: mapped, clamped } = clampOklchToGamut(base, gamut);
    return {
      hex: oklchToHex(mapped, gamut),
      oklch: mapped,
      ratio: Number(currentRatio.toFixed(2)),
      clampedGamut: clamped,
      reachedTarget: true,
    };
  }

  const lighterCandidate = searchPole(base, base.l, 1, bgHex, targetRatio, gamut);
  const darkerCandidate = searchPole(base, base.l, 0, bgHex, targetRatio, gamut);

  if (lighterCandidate.reachedTarget && darkerCandidate.reachedTarget) {
    const lighterDelta = Math.abs(lighterCandidate.oklch.l - base.l);
    const darkerDelta = Math.abs(darkerCandidate.oklch.l - base.l);
    return lighterDelta <= darkerDelta ? lighterCandidate : darkerCandidate;
  }

  if (lighterCandidate.reachedTarget) return lighterCandidate;
  if (darkerCandidate.reachedTarget) return darkerCandidate;

  return lighterCandidate.ratio >= darkerCandidate.ratio
    ? lighterCandidate
    : darkerCandidate;
}

/**
 * Solves lightness for foreground text sitting over an alpha-tinted surface
 * derived from that same foreground hue (e.g. 12% status badge backgrounds).
 */
export function smartFixTintedLightness(
  fgHex: string,
  surfaceHex: string,
  alpha = 0.12,
  targetRatio = 4.5,
  gamut: GamutTarget = 'srgb',
): SmartFixResult {
  let candidate = fgHex;
  let lastResult = smartFixLightness(
    candidate,
    compositeOver(candidate, surfaceHex, alpha),
    targetRatio,
    gamut,
  );

  for (let pass = 0; pass < 4; pass += 1) {
    candidate = lastResult.hex;
    const recomposited = compositeOver(candidate, surfaceHex, alpha);
    const nextResult = smartFixLightness(candidate, recomposited, targetRatio, gamut);
    if (nextResult.hex === candidate) {
      return nextResult;
    }
    lastResult = nextResult;
  }

  return lastResult;
}
