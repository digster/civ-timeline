/**
 * Map projection and camera.
 *
 * WHY NATURAL EARTH: Mercator — the web default — inflates area with latitude,
 * shrinking equatorial Africa, India and Mesoamerica while bloating Europe and
 * Siberia. For a map whose entire subject is the relative reach of civilizations,
 * that distortion would actively misinform. geoNaturalEarth1 is a compromise
 * projection that keeps continental areas broadly honest and shapes recognisable.
 */
import { geoNaturalEarth1, geoPath, type GeoProjection, type GeoPath } from 'd3-geo';
import { Path2DContext } from './path2d';
import type { Camera } from '../core/store';
import type { LonLat } from '../data/schema';

export interface Viewport {
  width: number;
  height: number;
}

export class MapProjection {
  readonly projection: GeoProjection;
  private viewport: Viewport = { width: 0, height: 0 };
  private camera: Camera = { scale: 1, x: 0, y: 0 };

  constructor() {
    this.projection = geoNaturalEarth1();
  }

  /**
   * Re-fit the projection so the whole world fills the viewport, then apply the
   * camera. Called on resize and on any zoom/pan change.
   */
  update(viewport: Viewport, camera: Camera): void {
    this.viewport = viewport;
    this.camera = camera;

    // fitExtent sizes the projection to the sphere; multiplying the resulting
    // scale by camera.scale zooms about the map centre.
    this.projection.fitExtent(
      [[0, 0], [viewport.width, viewport.height]],
      { type: 'Sphere' },
    );

    const baseScale = this.projection.scale();
    const [tx, ty] = this.projection.translate();
    this.projection.scale(baseScale * camera.scale);
    // Keep the viewport centre fixed while zooming, then apply the pan offset.
    this.projection.translate([
      viewport.width / 2 + (tx - viewport.width / 2) * camera.scale + camera.x,
      viewport.height / 2 + (ty - viewport.height / 2) * camera.scale + camera.y,
    ]);
  }

  /** Project a lon/lat to screen pixels, or null if it falls off the globe. */
  project(point: LonLat): [number, number] | null {
    const p = this.projection(point);
    return p ? [p[0], p[1]] : null;
  }

  /** Inverse-project screen pixels back to lon/lat, or null if off the globe. */
  invert(px: [number, number]): LonLat | null {
    const p = this.projection.invert?.(px);
    if (!p) return null;
    // Points beside the globe still invert, wrapped round to somewhere on the
    // far side. Projecting back exposes them: they do not return to `px`.
    const back = this.project([p[0], p[1]]);
    if (!back || Math.hypot(back[0] - px[0], back[1] - px[1]) > 1) return null;
    return [p[0], p[1]];
  }

  /** A d3 path generator bound to a canvas context (for direct painting). */
  pathFor(context: CanvasRenderingContext2D): GeoPath {
    return geoPath(this.projection, context);
  }

  /**
   * Build a standalone Path2D for a geometry. Preferred over `pathFor` for
   * anything that will be filled, stroked, clipped or hit-tested, because it
   * never touches the canvas context's implicit current path.
   */
  toPath2D(geometry: GeoJSON.GeoJSON | { type: 'Sphere' }): Path2D {
    const adapter = new Path2DContext();
    const generator = geoPath(this.projection, adapter as unknown as CanvasRenderingContext2D);
    generator(geometry as Parameters<GeoPath>[0]);
    return adapter.path;
  }

  get currentViewport(): Viewport { return this.viewport; }
  get currentCamera(): Camera { return this.camera; }
}

/** Clamp a camera to sane limits so the map cannot be lost off-screen. */
export function clampCamera(camera: Camera, viewport: Viewport): Camera {
  const scale = Math.min(8, Math.max(1, camera.scale));
  // Allowed pan grows with zoom; at scale 1 the map is fully framed so no pan.
  const maxX = (viewport.width * (scale - 1)) / 2;
  const maxY = (viewport.height * (scale - 1)) / 2;
  return {
    scale,
    x: Math.min(maxX, Math.max(-maxX, camera.x)),
    y: Math.min(maxY, Math.max(-maxY, camera.y)),
  };
}
