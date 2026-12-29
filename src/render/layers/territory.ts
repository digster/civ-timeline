/**
 * Territory layer — the filled areas each civilization occupies.
 *
 * Redrawn every frame. Kept cheap by only considering civilizations alive at
 * the current year (see the loader's interval index): of ~110 civilizations,
 * only 10-25 are ever on screen at once.
 *
 * Every draw here goes through an explicit `Path2D` rather than the canvas
 * context's implicit current path — see geo/path2d.ts for why that matters.
 */
import type { Ring } from '../../data/schema';
import type { MappedCivilization } from '../../core/lifecycle';
import type { MapProjection } from '../../geo/projection';
import { shapesAt, centroid } from '../../geo/territory';
import { rgba, mixHex } from '../palette';

export interface TerritoryStyle {
  /** Fill opacity at full lifecycle alpha. */
  fillAlpha: number;
  /** Border opacity at full lifecycle alpha. */
  strokeAlpha: number;
  lineWidth: number;
}

export const DEFAULT_TERRITORY_STYLE: TerritoryStyle = {
  fillAlpha: 0.42,
  strokeAlpha: 0.95,
  lineWidth: 1.4,
};

/** Per-civilization visual overrides contributed by active events. */
export interface TerritoryOverride {
  /** Colour to blend the base fill toward (a conquest bleeding in). */
  colorMix?: { color: string; t: number };
  /** Extra opacity multiplier (a collapse fading out). */
  alphaScale?: number;
  /** Screen-space jitter phase (a war shaking the frontier). */
  shake?: number;
  /** Draw the fill as diagonal hatching (a religious/cultural conversion). */
  hatch?: number;
}

export type OverrideMap = Map<string, TerritoryOverride>;

/** Convert a lon/lat ring set into a GeoJSON polygon d3 can path. */
function toPolygon(rings: Ring[]): GeoJSON.Polygon {
  return {
    type: 'Polygon',
    // GeoJSON requires closed rings; our authored rings are open.
    coordinates: rings.map((ring) => [...ring, ring[0]]),
  };
}

export function drawTerritories(
  ctx: CanvasRenderingContext2D,
  projection: MapProjection,
  civs: MappedCivilization[],
  year: number,
  overrides: OverrideMap,
  selectedId: string | null,
  hoveredId: string | null,
  style: TerritoryStyle = DEFAULT_TERRITORY_STYLE,
): void {
  const focusId = hoveredId ?? selectedId;

  for (const civ of civs) {
    const shapes = shapesAt(civ, year);
    if (shapes.length === 0) continue;

    const override = overrides.get(civ.id);
    const baseColor = override?.colorMix
      ? mixHex(civ.color, override.colorMix.color, override.colorMix.t)
      : civ.color;

    // Dim everything except the focused civilization, so a selection reads
    // clearly without hiding the surrounding political context.
    const focusDim = focusId && focusId !== civ.id ? 0.32 : 1;

    for (const shape of shapes) {
      const alpha = shape.alpha * (override?.alphaScale ?? 1) * focusDim;
      if (alpha <= 0.004) continue;

      ctx.save();
      applyShapeTransform(ctx, projection, shape.rings, shape.scale, override?.shake ?? 0);

      const path = projection.toPath2D(toPolygon(shape.rings));

      if (override?.hatch) {
        const vp = projection.currentViewport;
        fillHatched(ctx, path, baseColor, alpha * style.fillAlpha, override.hatch, vp);
      } else {
        ctx.fillStyle = rgba(baseColor, alpha * style.fillAlpha);
        ctx.fill(path, 'evenodd');
      }

      ctx.strokeStyle = rgba(baseColor, alpha * style.strokeAlpha);
      ctx.lineWidth = civ.id === focusId ? style.lineWidth * 1.8 : style.lineWidth;
      ctx.lineJoin = 'round';

      // A soft outer glow lifts the territory off the dark ocean; only on the
      // focused civilization, since shadowBlur is expensive per shape.
      if (civ.id === focusId) {
        ctx.shadowColor = rgba(baseColor, 0.8);
        ctx.shadowBlur = 14;
      }
      ctx.stroke(path);

      ctx.restore();
    }
  }
}

/**
 * Scale a shape about its own projected centroid and apply war shake.
 * Done in screen space so the scale is visually uniform regardless of where on
 * the projection the territory sits.
 */
function applyShapeTransform(
  ctx: CanvasRenderingContext2D,
  projection: MapProjection,
  rings: Ring[],
  scale: number,
  shake: number,
): void {
  const needsScale = Math.abs(scale - 1) > 1e-4;
  if (!needsScale && shake === 0) return;

  const c = projection.project(centroid(rings));
  if (!c) return;

  ctx.translate(c[0], c[1]);
  if (needsScale) ctx.scale(scale, scale);
  if (shake !== 0) {
    // Deterministic per-frame offset; random() would strobe distractingly.
    ctx.translate(Math.sin(shake * 12) * 1.6, Math.cos(shake * 17) * 1.6);
  }
  ctx.translate(-c[0], -c[1]);
}

/**
 * Diagonal hatch fill, marking a civilization undergoing conversion.
 * The hatch is clipped to `path` and drawn only across that shape's bounding
 * region, so it can never bleed across the map.
 */
function fillHatched(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  color: string,
  alpha: number,
  intensity: number,
  viewport: { width: number; height: number },
): void {
  ctx.fillStyle = rgba(color, alpha * 0.6);
  ctx.fill(path, 'evenodd');

  ctx.save();
  ctx.clip(path, 'evenodd');

  // Hatch across the CSS-pixel viewport. ctx.canvas.width is in DEVICE pixels
  // and the context is already DPR-scaled, so using it would over-draw by the
  // DPR factor for no visible gain.
  const w = viewport.width;
  const h = viewport.height;
  const hatch = new Path2D();
  for (let x = -h; x < w; x += 7) {
    hatch.moveTo(x, 0);
    hatch.lineTo(x + h, h);
  }
  ctx.strokeStyle = rgba('#ffffff', Math.min(0.5, alpha * intensity));
  ctx.lineWidth = 1;
  ctx.stroke(hatch);
  ctx.restore();
}

/** Hit-test: which civilization is under this screen point, if any. */
export function pickCivilization(
  ctx: CanvasRenderingContext2D,
  projection: MapProjection,
  civs: MappedCivilization[],
  year: number,
  px: number,
  py: number,
): MappedCivilization | null {
  // Iterate in reverse so the last-drawn (topmost) territory wins.
  for (let i = civs.length - 1; i >= 0; i--) {
    const civ = civs[i];
    for (const shape of shapesAt(civ, year)) {
      if (shape.alpha < 0.05) continue;
      const path = projection.toPath2D(toPolygon(shape.rings));
      if (ctx.isPointInPath(path, px, py, 'evenodd')) return civ;
    }
  }
  return null;
}
