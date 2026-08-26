/**
 * Colour handling for territory fills.
 *
 * Each region owns a hue family, so neighbouring civilizations of the same
 * culture area read as related while remaining individually distinguishable.
 * All values are tuned for the dark cartographic ground: high chroma, mid-to-
 * high lightness, so a translucent fill still separates from #070d1a ocean.
 */
import type { Region } from '../data/schema';

/** Base hues (HSL degrees) per region. */
export const REGION_HUES: Record<Region, number> = {
  'near-east': 32,       // amber
  'egypt-nile': 48,      // gold
  europe: 210,           // blue
  'islamic-world': 158,  // teal-green
  'south-asia': 24,      // burnt orange
  'east-asia': 352,      // crimson
  steppe: 268,           // violet
  'southeast-asia': 178, // cyan
  africa: 96,            // olive-green
  americas: 314,         // magenta
  oceania: 192,          // sky
};

/**
 * Deterministically derive a distinct colour for a civilization within its
 * region family. Spreading by index keeps sibling polities apart without
 * hand-assigning 80 hex values.
 */
export function civColor(region: Region, indexInRegion: number): string {
  const baseHue = REGION_HUES[region];
  // Fan out +/- 22 degrees around the family hue.
  const spread = ((indexInRegion * 37) % 45) - 22;
  const hue = (baseHue + spread + 360) % 360;
  // Alternate lightness/saturation so adjacent indices differ on two axes.
  const light = 58 + ((indexInRegion % 3) * 7);
  const sat = 62 + ((indexInRegion % 2) * 12);
  return hslToHex(hue, sat, light);
}

export function hslToHex(h: number, s: number, l: number): string {
  const sN = s / 100;
  const lN = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sN * Math.min(lN, 1 - lN);
  const f = (n: number) => {
    const val = lN - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(255 * val);
  };
  const toHex = (v: number) => v.toString(16).padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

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
