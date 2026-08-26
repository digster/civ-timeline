/**
 * Loads and renders the Natural Earth land silhouette.
 *
 * The basemap is static for a given viewport+camera, so it is rendered once
 * into an offscreen canvas and blitted each frame. Re-running geoPath over
 * ~10k coastline vertices at 60fps would dominate the frame budget for no
 * visual benefit — the coastlines only change when the camera does.
 */
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { MapProjection } from './projection';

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

export class Basemap {
  private land: LandFeature | null = null;
  private cache: HTMLCanvasElement | null = null;
  private cacheKey = '';

  /** Fetch the vendored TopoJSON and convert the `land` object to GeoJSON. */
  async load(url: string): Promise<void> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Basemap load failed: ${res.status} ${res.statusText}`);
    const topology = (await res.json()) as unknown as Topology;
    const object = topology.objects.land as GeometryCollection;
    this.land = feature(topology, object) as unknown as LandFeature;
  }

  get loaded(): boolean { return this.land !== null; }

  /**
   * Draw the basemap, reusing the cached bitmap when the camera has not moved.
   * `dpr` is the device pixel ratio, so the cache matches the target resolution.
   */
  draw(
    ctx: CanvasRenderingContext2D,
    projection: MapProjection,
    theme: BasemapTheme,
    dpr: number,
  ): void {
    if (!this.land) return;
    const { width, height } = projection.currentViewport;
    const cam = projection.currentCamera;
    const key = `${width}x${height}@${dpr}:${cam.scale.toFixed(3)},${cam.x.toFixed(1)},${cam.y.toFixed(1)}`;

    if (key !== this.cacheKey || !this.cache) {
      this.cache = this.render(projection, theme, dpr, width, height);
      this.cacheKey = key;
    }

    ctx.drawImage(this.cache, 0, 0, width, height);
  }

  /** Render the static layers once into an offscreen canvas. */
  private render(
    projection: MapProjection,
    theme: BasemapTheme,
    dpr: number,
    width: number,
    height: number,
  ): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    ctx.scale(dpr, dpr);

    const path = projection.pathFor(ctx);

    // Ocean: fill the projected sphere rather than the whole rect, so the
    // Natural Earth "lens" outline reads as a globe against the page ground.
    ctx.beginPath();
    path({ type: 'Sphere' });
    ctx.fillStyle = theme.ocean;
    ctx.fill();

    // Graticule at 30 degrees for orientation without visual noise.
    ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += 30) {
      path({
        type: 'LineString',
        coordinates: Array.from({ length: 37 }, (_, i) => [lon, -90 + i * 5]),
      });
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      path({
        type: 'LineString',
        coordinates: Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]),
      });
    }
    ctx.strokeStyle = theme.graticule;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Landmass.
    ctx.beginPath();
    path(this.land!);
    ctx.fillStyle = theme.land;
    ctx.fill();
    ctx.strokeStyle = theme.coastline;
    ctx.lineWidth = 0.6;
    ctx.stroke();

    return canvas;
  }

  /** Drop the cached bitmap (e.g. on theme change). */
  invalidate(): void {
    this.cache = null;
    this.cacheKey = '';
  }
}
