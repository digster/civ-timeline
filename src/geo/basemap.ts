/**
 * Loads and renders the Natural Earth land silhouette.
 *
 * The outlines are projected once per viewport size and kept as Path2D objects;
 * the camera is then only a canvas transform over them. The resulting bitmap is
 * cached and moved around by CameraRaster, so the basemap costs nothing at all
 * during playback and very little while panning.
 */
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Camera } from '../core/store';
import { CameraRaster } from './cameraRaster';
import { MapProjection, type Viewport } from './projection';

export interface BasemapTheme {
  ocean: string;
  land: string;
  coastline: string;
  graticule: string;
}

export const DARK_THEME: BasemapTheme = {
  ocean: '#070d1a',
  land: '#16202f',
  coastline: '#2b3a52',
  graticule: '#121c2b',
};

type LandFeature = GeoJSON.Feature<GeoJSON.MultiPolygon>;

/** Outlines in CSS pixels for the resting camera (whole world in view). */
interface Outlines {
  sphere: Path2D;
  graticule: Path2D;
  land: Path2D;
}

export class Basemap {
  private land: LandFeature | null = null;
  private outlines: Outlines | null = null;
  private readonly picture: CameraRaster;
  /** The land alone, for cutting territories off at the coast. */
  private readonly landMask: CameraRaster;
  /** The camera the target canvas currently shows, or null if it is stale. */
  private shown: Camera | null = null;

  constructor(private readonly theme: BasemapTheme) {
    this.picture = new CameraRaster((ctx, zoom) => this.paint(ctx, zoom));
    this.landMask = new CameraRaster((ctx) => { if (this.outlines) ctx.fill(this.outlines.land); });
  }

  /** Fetch the vendored TopoJSON and convert the `land` object to GeoJSON. */
  async load(url: string): Promise<void> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Basemap load failed: ${res.status} ${res.statusText}`);
    const topology = (await res.json()) as unknown as Topology;
    const object = topology.objects.land as GeometryCollection;
    this.land = feature(topology, object) as unknown as LandFeature;
  }

  /** Re-project the outlines. Call whenever the viewport changes size. */
  resize(viewport: Viewport, dpr: number): void {
    if (!this.land) return;
    const projection = new MapProjection();
    projection.update(viewport, { scale: 1, x: 0, y: 0 });
    // These paths get magnified by the camera, so subdivide the globe's outline
    // finely enough that its curves still look like curves at full zoom.
    projection.projection.precision(0.1);

    this.outlines = {
      sphere: projection.toPath2D({ type: 'Sphere' }),
      graticule: projection.toPath2D(graticule()),
      land: projection.toPath2D(this.land),
    };
    this.picture.reset(viewport, dpr);
    this.landMask.reset(viewport, dpr);
    this.shown = null;
  }

  /**
   * Draw the basemap, touching the canvas only if the camera has moved. Pass
   * `moving` while a gesture is in progress to trade sharpness for speed.
   */
  draw(ctx: CanvasRenderingContext2D, camera: Camera, viewport: Viewport, moving: boolean): void {
    if (this.shown === camera) return;
    // The globe does not fill the canvas, so the old picture has to be wiped or
    // its coastlines remain visible outside the new one.
    ctx.clearRect(0, 0, viewport.width, viewport.height);
    ctx.drawImage(this.picture.image(camera, moving), 0, 0, viewport.width, viewport.height);
    this.shown = this.picture.isSharpAt(camera) ? camera : null;
  }

  /** Erase everything on `ctx` that is not on land. */
  clipToLand(ctx: CanvasRenderingContext2D, camera: Camera, viewport: Viewport, moving: boolean): void {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(this.landMask.image(camera, moving), 0, 0, viewport.width, viewport.height);
    ctx.restore();
  }

  private paint(ctx: CanvasRenderingContext2D, zoom: number): void {
    if (!this.outlines) return;
    const { sphere, graticule: lines, land } = this.outlines;

    // Ocean: fill the projected sphere rather than the whole rect, so the
    // Natural Earth "lens" outline reads as a globe against the page ground.
    ctx.fillStyle = this.theme.ocean;
    ctx.fill(sphere);

    ctx.strokeStyle = this.theme.graticule;
    ctx.lineWidth = 1 / zoom;
    ctx.stroke(lines);

    ctx.fillStyle = this.theme.land;
    ctx.fill(land);
    ctx.strokeStyle = this.theme.coastline;
    ctx.lineWidth = 0.6 / zoom;
    ctx.stroke(land);
  }
}

/** Lines every 30 degrees, for orientation without visual noise. */
function graticule(): GeoJSON.MultiLineString {
  const meridians = Array.from({ length: 13 }, (_, m) =>
    Array.from({ length: 37 }, (_, i) => [-180 + m * 30, -90 + i * 5]));
  const parallels = Array.from({ length: 5 }, (_, p) =>
    Array.from({ length: 73 }, (_, i) => [-180 + i * 5, -60 + p * 30]));
  return { type: 'MultiLineString', coordinates: [...meridians, ...parallels] };
}
