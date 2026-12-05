import {
  differenceEuclidean,
  filterDeficiencyDeuter,
  filterDeficiencyProt,
  filterDeficiencyTrit,
  formatHex,
  parse,
} from 'culori';
import { normalizeHex } from './oklch';
import type { CvdMode } from './types';

const deuterFilter = filterDeficiencyDeuter(1);
const protFilter = filterDeficiencyProt(1);
const tritFilter = filterDeficiencyTrit(1);
const oklabDistance = differenceEuclidean('oklab');

export function simulateCvd(hex: string, mode: CvdMode): string {
  const normalized = normalizeHex(hex) ?? hex;
  if (mode === 'none') return normalized;

  const parsed = parse(normalized);
  if (!parsed) return normalized;

  const transform =
    mode === 'deuteranopia'
      ? deuterFilter
      : mode === 'protanopia'
        ? protFilter
        : tritFilter;

  return formatHex(transform(parsed)).toUpperCase();
}

/**
 * Perceptual distance in OKLab scaled to [0, 100+].
 * Values under ~10 indicate colors that can become difficult to distinguish.
 */
export function oklabDeltaE(hexA: string, hexB: string): number {
  return Number((oklabDistance(hexA, hexB) * 100).toFixed(1));
}
