declare module 'apca-w3' {
  export function APCAcontrast(txtY: number, bgY: number, places?: number): number;
  export function sRGBtoY(rgb: readonly [number, number, number]): number;
  export function displayP3toY(rgb: readonly [number, number, number]): number;
  export function alphaBlend(
    rgbaFG: [number, number, number, number],
    rgbBG: readonly [number, number, number],
    round?: boolean,
  ): [number, number, number, number, boolean?];
}
