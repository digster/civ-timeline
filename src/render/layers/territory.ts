/**
 * Territory layer — the filled areas each civilization occupies.
 *
 * Redrawn every frame. Kept cheap by only considering civilizations alive at
 * the current year (see the loader's interval index): of ~200 civilizations,
 * only 10-45 are ever on screen at once.
 *
 * Every draw here goes through an explicit `Path2D` rather than the canvas
 * context's implicit current path — see geo/path2d.ts for why that matters.
 */
import { tremble, type CivOverride } from '../../core/eventState';
import type { Ring } from '../../data/schema';
import type { MapProjection } from '../../geo/projection';
import type { SceneItem } from '../../geo/scene';
import { centroid, type RenderShape } from '../../geo/territory';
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

export function drawTerritories(
  ctx: CanvasRenderingContext2D,
  projection: MapProjection,
  scene: readonly SceneItem[],
  year: number,
  overrides: ReadonlyMap<string, CivOverride>,
  focusId: string | null,
  /** Erases whatever has been painted so far outside the coastline. */
  clipToLand: () => void,
  style: TerritoryStyle = DEFAULT_TERRITORY_STYLE,
): void {
  // Outlines are loose shapes that spill into the sea, so land powers go first,
  // are cut to the coast together, and the seafarers are then drawn on top.
  const paint = (items: readonly SceneItem[]) =>
    paintScene(ctx, projection, items, year, overrides, focusId, style);
  paint(scene.filter((item) => !item.civ.maritime));
  clipToLand();
  paint(scene.filter((item) => item.civ.maritime));
}

function paintScene(
  ctx: CanvasRenderingContext2D,
  projection: MapProjection,
  scene: readonly SceneItem[],
  year: number,
  overrides: ReadonlyMap<string, CivOverride>,
  focusId: string | null,
  style: TerritoryStyle,
): void {
  ctx.lineJoin = 'round';
  for (const { civ, shapes } of scene) {
    const override = overrides.get(civ.id);
    const baseColor = override?.colorMix
      ? mixHex(civ.color, override.colorMix.color, override.colorMix.t)
      : civ.color;

    // Dim everything except the focused civilization, so a selection reads
    // clearly without hiding the surrounding political context.
    const focusDim = focusId && focusId !== civ.id ? 0.32 : 1;

    const focused = civ.id === focusId;
    const offset = tremble(year, override?.shake ?? 0);
    ctx.lineWidth = focused ? style.lineWidth * 1.8 : style.lineWidth;

    for (const group of groupAlike(shapes)) {
      const alpha = Math.min(1, group.alpha * (override?.alphaScale ?? 1) * focusDim);
      if (alpha <= 0.004) continue;

      let path = projection.outlineOf(group.lands[0]);
      if (group.lands.length > 1) {
        path = new Path2D(path);
        for (let i = 1; i < group.lands.length; i++) path.addPath(projection.outlineOf(group.lands[i]));
      }

      // Most lands just sit there. Saving and restoring the whole canvas state
      // for each would cost more than painting them.
      const special = focused || group.scale !== 1 || offset[0] !== 0 || offset[1] !== 0;
      if (special) {
        ctx.save();
        applyShapeTransform(ctx, projection, group.lands[0], group.scale, offset);
      }

      ctx.fillStyle = baseColor;
      if (override?.hatch) {
        fillHatched(ctx, path, alpha * style.fillAlpha, override.hatch, projection.currentViewport);
      } else {
        ctx.globalAlpha = alpha * style.fillAlpha;
        ctx.fill(path);
      }

      // A soft outer glow lifts the territory off the dark ocean; only on the
      // focused civilization, since shadowBlur is expensive per shape.
      if (focused) {
        ctx.shadowColor = rgba(baseColor, 0.8);
        ctx.shadowBlur = 14;
      }
      ctx.strokeStyle = baseColor;
      ctx.globalAlpha = alpha * style.strokeAlpha;
      ctx.stroke(path);
      if (special) ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * Combine shapes that are drawn alike. The fill is translucent, so neighbouring
 * provinces of one state would otherwise show a darker seam where they overlap;
 * as a single path their union is filled once.
 */
function groupAlike(shapes: readonly RenderShape[]): Group[] {
  const groups: Group[] = [];
  for (const { rings, alpha, scale } of shapes) {
    const alike = groups.find((g) => g.alpha === alpha && g.scale === 1 && scale === 1);
    if (alike) alike.lands.push(rings);
    else groups.push({ lands: [rings], alpha, scale });
  }
  return groups;
}

interface Group { lands: Ring[][]; alpha: number; scale: number }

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
  [dx, dy]: [number, number],
): void {
  if (Math.abs(scale - 1) > 1e-4) {
    const c = projection.project(centroid(rings));
    if (c) {
      ctx.translate(c[0], c[1]);
      ctx.scale(scale, scale);
      ctx.translate(-c[0], -c[1]);
    }
  }
  ctx.translate(dx, dy);
}

/**
 * Diagonal hatch fill, marking a civilization undergoing conversion.
 * The hatch is clipped to `path` and drawn only across that shape's bounding
 * region, so it can never bleed across the map.
 */
function fillHatched(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  alpha: number,
  intensity: number,
  viewport: { width: number; height: number },
): void {
  ctx.globalAlpha = alpha * 0.6;
  ctx.fill(path);

  ctx.save();
  ctx.clip(path);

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
  ctx.strokeStyle = '#ffffff';
  ctx.globalAlpha = Math.min(0.5, alpha * intensity);
  ctx.lineWidth = 1;
  ctx.stroke(hatch);
  ctx.restore();
}
