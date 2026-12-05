export interface OklchColor {
  /** Perceived lightness in range [0, 1] */
  l: number;
  /** Chroma in range [0, 0.4] */
  c: number;
  /** Hue angle in degrees [0, 360) */
  h: number;
}

export type GamutTarget = 'srgb' | 'p3';

export type CvdMode = 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';

export type WcagLevel = 'AAA' | 'AA' | 'AA-Large' | 'Fail';

export interface ContrastResult {
  ratio: number;
  apcaLc: number;
  wcagLevel: WcagLevel;
  passesAA: boolean;
  passesAAA: boolean;
  passesNonText: boolean;
}

export interface SmartFixResult {
  hex: string;
  oklch: OklchColor;
  ratio: number;
  clampedGamut: boolean;
  reachedTarget: boolean;
}
