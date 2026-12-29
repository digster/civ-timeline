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
import type { LonLat, Ring } from '../data/schema';
import { toGeometry } from './territory';

export interface Viewport {
  width: number;
  height: number;
}

export class MapProjection {
  readonly projection: GeoProjection;
  private viewport: Viewport = { width: 0, height: 0 };
  private camera: Camera | null = null;
  /** Outlines already projected for the current viewport and camera. */
  private outlines = new WeakMap<Ring[], Path2D>();

  constructor() {
    this.projection = geoNaturalEarth1();
  }

  /**
   * Re-fit the projection so the whole world fills the viewport, then apply the
   * camera. Called on resize and on any zoom/pan change.
   */
  update(viewport: Viewport, camera: Camera): void {
    const { width, height } = this.viewport;
    if (camera === this.camera && viewport.width === width && viewport.height === height) return;
    this.viewport = viewport;
    this.camera = camera;
    this.outlines = new WeakMap();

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

  /**
   * Build a standalone Path2D for a geometry, which can be filled, stroked or
   * clipped without touching the canvas context's implicit current path.
   */
  toPath2D(geometry: GeoJSON.GeoJSON | { type: 'Sphere' }): Path2D {
    const adapter = new Path2DContext();
    const generator = geoPath(this.projection, adapter as unknown as CanvasRenderingContext2D);
    generator(geometry as Parameters<GeoPath>[0]);
    return adapter.path;
  }

  /**
   * The outline of a set of lands. Kept for as long as the view stays put, since
   * most lands on the map at any moment are colonies at rest: the same rings,
   * frame after frame.
   */
  outlineOf(rings: Ring[]): Path2D {
    let path = this.outlines.get(rings);
    if (!path) {
      path = this.toPath2D(toGeometry(rings));
      this.outlines.set(rings, path);
    }
    return path;
  }

  get currentViewport(): Viewport { return this.viewport; }
}

/** At 1 the whole world is in view; there is nothing further out to see. */
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;

/** Clamp a camera to sane limits so the map cannot be lost off-screen. */
export function clampCamera(camera: Camera, viewport: Viewport): Camera {
  const scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, camera.scale));
  // Allowed pan grows with zoom; at scale 1 the map is fully framed so no pan.
  const maxX = (viewport.width * (scale - 1)) / 2;
  const maxY = (viewport.height * (scale - 1)) / 2;
  return {
    scale,
    // `|| 0` turns the -0 that comes out at the outermost zoom into a plain 0.
    x: Math.min(maxX, Math.max(-maxX, camera.x)) || 0,
    y: Math.min(maxY, Math.max(-maxY, camera.y)) || 0,
  };
}

/** Zoom by `factor` while the place under `point` stays where it is on screen. */
export function zoomAt(
  camera: Camera, viewport: Viewport, point: [number, number], factor: number,
): Camera {
  // Limit the scale first: correcting the pan for zoom that is then refused
  // would make the map slide at the limits.
  const scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, camera.scale * factor));
  const k = scale / camera.scale;
  const fromCentreX = point[0] - viewport.width / 2;
  const fromCentreY = point[1] - viewport.height / 2;
  return {
    scale,
    x: fromCentreX - k * (fromCentreX - camera.x),
    y: fromCentreY - k * (fromCentreY - camera.y),
  };
}
