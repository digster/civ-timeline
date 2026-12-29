/**
 * Map projection and camera.
 *
 * WHY NATURAL EARTH: Mercator — the web default — inflates area with latitude,
 * shrinking equatorial Africa, India and Mesoamerica while bloating Europe and
 * Siberia. For a map whose entire subject is the relative reach of civilizations,
 * that distortion would actively misinform. geoNaturalEarth1 is a compromise
 * projection that keeps continental areas broadly honest and shapes recognisable.
 */
import {
  geoNaturalEarth1, geoNaturalEarth1Raw, geoPath, type GeoProjection, type GeoPath,
} from 'd3-geo';
import { Path2DContext } from './path2d';
import type { Camera } from '../core/store';
import type { LonLat, Ring } from '../data/schema';

const RADIANS = Math.PI / 180;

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
      path = new Path2D();
      for (const points of this.projectRings(rings)) {
        path.moveTo(points[0], points[1]);
        for (let i = 2; i < points.length; i += 2) path.lineTo(points[i], points[i + 1]);
        path.closePath();
      }
      this.outlines.set(rings, path);
    }
    return path;
  }

  /**
   * Project rings vertex by vertex, each into a flat [x0, y0, x1, y1, ...].
   *
   * This skips d3's own path machinery, which treats every edge as an arc on a
   * sphere and checks it against the edge of the map. Territories need neither:
   * their edges are short and no ring crosses the date line. It is several times
   * faster, and they are redrawn on every frame.
   */
  projectRings(rings: Ring[]): Float64Array[] {
    const k = this.projection.scale();
    const [tx, ty] = this.projection.translate();
    return rings.map((ring) => {
      const points = new Float64Array(ring.length * 2);
      for (let i = 0; i < ring.length; i++) {
        const [x, y] = geoNaturalEarth1Raw(ring[i][0] * RADIANS, ring[i][1] * RADIANS);
        points[2 * i] = tx + k * x;
        points[2 * i + 1] = ty - k * y;
      }
      return points;
    });
  }

  get currentViewport(): Viewport { return this.viewport; }
}

/** At 1 the whole world is in view; there is nothing further out to see. */
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 8;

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

/** Share of the free space that a fitted group of places may fill. */
const FIT = 0.72;
/** Never zoom in as if a group were smaller than this share of the map's width. */
const MIN_SPREAD = 0.1;

/**
 * The camera that frames a group of places, given as points on screen under
 * `camera`. `left` is how much of the view is covered on that side by the list.
 */
export function fitCamera(
  camera: Camera, viewport: Viewport, points: readonly (readonly [number, number])[], left = 0,
): Camera {
  if (points.length === 0) return camera;
  const { width, height } = viewport;
  // Undo the camera: offsets from the middle of the view at scale 1.
  const places = points
    .map(([x, y]) => [
      (x - width / 2 - camera.x) / camera.scale, (y - height / 2 - camera.y) / camera.scale,
    ])
    .sort((a, b) => a[0] - b[0]);

  // Polynesia lies on both edges of the map. Rather than frame the whole world
  // for that, frame the larger side.
  let group = places;
  for (let i = 1; i < places.length; i++) {
    if (places[i][0] - places[i - 1][0] > width / 2) {
      group = i > places.length / 2 ? places.slice(0, i) : places.slice(i);
      break;
    }
  }

  const xs = group.map((p) => p[0]);
  const ys = group.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const spread = MIN_SPREAD * width;
  const scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.min(
    ((width - left) * FIT) / Math.max(x1 - x0, spread),
    (height * FIT) / Math.max(y1 - y0, spread),
  )));
  return clampCamera(
    { scale, x: left / 2 - ((x0 + x1) / 2) * scale, y: -((y0 + y1) / 2) * scale }, viewport,
  );
}
