import { describe, expect, it } from 'vitest';
import {
  compositeOver,
  formatOklch,
  hexToOklch,
  isInGamut,
  measureContrast,
  oklabDeltaE,
  oklchToHex,
  simulateCvd,
  smartFixLightness,
} from './index';

describe('shared/color engine', () => {
  it('converts between HEX and OKLCH cleanly', () => {
    const oklch = hexToOklch('#4F46E5');
    expect(oklch.l).toBeGreaterThan(0.49);
    expect(oklch.l).toBeLessThan(0.53);
    expect(oklch.c).toBeGreaterThan(0.2);
    expect(Math.round(oklch.h)).toBe(277);
    expect(formatOklch(oklch)).toMatch(/^oklch\(/);
    expect(oklchToHex(oklch)).toBe('#4F46E5');
  });

  it('measures WCAG contrast & APCA Lc accurately for Gallery Neutral + Indigo', () => {
    const primaryTextLight = measureContrast('#09090B', '#FAFAFA');
    expect(primaryTextLight.ratio).toBeGreaterThan(19);
    expect(primaryTextLight.passesAAA).toBe(true);

    const ctaLight = measureContrast('#FFFFFF', '#4F46E5');
    expect(ctaLight.ratio).toBeGreaterThan(6.2);
    expect(ctaLight.passesAA).toBe(true);
    expect(ctaLight.apcaLc).toBeLessThan(-60);

    const ctaDark = measureContrast('#09090B', '#818CF8');
    expect(ctaDark.ratio).toBeGreaterThan(6.5);
    expect(ctaDark.apcaLc).toBeGreaterThan(40);
  });

  it('nudges Lightness while preserving Hue to fix failing contrast', () => {
    const original = hexToOklch('#9CA3AF');
    const fixed = smartFixLightness('#9CA3AF', '#FFFFFF', 4.5, 'srgb');

    expect(fixed.reachedTarget).toBe(true);
    expect(fixed.ratio).toBeGreaterThanOrEqual(4.5);
    expect(isInGamut(fixed.oklch, 'srgb')).toBe(true);
    expect(Math.abs(fixed.oklch.h - original.h)).toBeLessThan(2);
  });

  it('composites translucent fills before measuring contrast', () => {
    const tintedBg = compositeOver('#166534', '#FFFFFF', 0.12);
    expect(tintedBg).not.toBe('#FFFFFF');
    const result = measureContrast('#166534', tintedBg);
    expect(result.ratio).toBeGreaterThan(4.5);
  });

  it('simulates CVD and computes OKLab delta-E distance', () => {
    const red = '#DC2626';
    const green = '#16A34A';
    const normalDistance = oklabDeltaE(red, green);
    const deuterDistance = oklabDeltaE(
      simulateCvd(red, 'deuteranopia'),
      simulateCvd(green, 'deuteranopia'),
    );
    expect(deuterDistance).toBeLessThan(normalDistance);
  });
});
