import { APCAcontrast, sRGBtoY } from 'apca-w3';
import { converter, formatHex, wcagContrast } from 'culori';
import type { ContrastResult, WcagLevel } from './types';

const toRgb = converter('rgb');

function hexToRgb255(hex: string): [number, number, number] {
  const rgb = toRgb(hex);
  if (!rgb) return [0, 0, 0];
  return [
    Math.round(Math.min(1, Math.max(0, rgb.r)) * 255),
    Math.round(Math.min(1, Math.max(0, rgb.g)) * 255),
    Math.round(Math.min(1, Math.max(0, rgb.b)) * 255),
  ];
}

export function compositeOver(fgHex: string, bgHex: string, alpha: number): string {
  const fg = toRgb(fgHex);
  const bg = toRgb(bgHex);
  if (!fg || !bg) return bgHex.toUpperCase();

  const a = Math.min(1, Math.max(0, alpha));
  const inv = 1 - a;

  return formatHex({
    mode: 'rgb',
    r: fg.r * a + bg.r * inv,
    g: fg.g * a + bg.g * inv,
    b: fg.b * a + bg.b * inv,
  }).toUpperCase();
}

export function classifyWcag(ratio: number): WcagLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA-Large';
  return 'Fail';
}

export function measureContrast(fgHex: string, bgHex: string): ContrastResult {
  const ratio = Number(wcagContrast(fgHex, bgHex).toFixed(2));
  const apcaLc = Number(
    APCAcontrast(sRGBtoY(hexToRgb255(fgHex)), sRGBtoY(hexToRgb255(bgHex))).toFixed(1),
  );

  return {
    ratio,
    apcaLc,
    wcagLevel: classifyWcag(ratio),
    passesAA: ratio >= 4.5,
    passesAAA: ratio >= 7,
    passesNonText: ratio >= 3,
  };
}
