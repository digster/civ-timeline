/**
 * Colour arithmetic for the canvas. The colours themselves are chosen at build
 * time; see scripts/colors.ts.
 */

/** Parse "#rrggbb" into [r, g, b]. */
export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Build an rgba() string from a hex colour and an alpha. */
export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

/** Linear blend between two hex colours; used when a conquest recolours land. */
export function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const m = (x: number, y: number) => Math.round(x + (y - x) * t);
  const toHex = (v: number) => v.toString(16).padStart(2, '0');
  return `#${toHex(m(ar, br))}${toHex(m(ag, bg))}${toHex(m(ab, bb))}`;
}
