/**
 * A picture that is expensive to paint and moves with the camera.
 *
 * Repainting the coastline takes tens of milliseconds, far too long to do on
 * every frame of a pan. But pan and zoom only ever scale and shift the finished
 * image, so while the camera is moving we do exactly that to the last bitmap,
 * and repaint it properly once the camera comes to rest.
 *
 * Shifting a bitmap uncovers its edges. A small bitmap of the whole world is
 * kept to go underneath, so the map is briefly soft there rather than missing.
 */
import type { Camera } from '../core/store';
import type { Viewport } from './projection';

/** Paints in CSS pixels at the resting camera; `zoom` is for line widths. */
export type Painter = (ctx: CanvasRenderingContext2D, zoom: number) => void;

const REST: Camera = { scale: 1, x: 0, y: 0 };

const sameCamera = (a: Camera, b: Camera) => a.scale === b.scale && a.x === b.x && a.y === b.y;

/** The scale and shift that carry a picture drawn for `from` onto `to`. */
export function cameraDelta(from: Camera, to: Camera, viewport: Viewport): { k: number; x: number; y: number } {
  // Mirrors MapProjection.update: zoom is about the viewport centre, then pan.
  const k = to.scale / from.scale;
  return {
    k,
    x: viewport.width / 2 + to.x - k * (viewport.width / 2 + from.x),
    y: viewport.height / 2 + to.y - k * (viewport.height / 2 + from.y),
  };
}

export class CameraRaster {
  private sharp: { canvas: HTMLCanvasElement; camera: Camera } | null = null;
  private overview: HTMLCanvasElement | null = null;
  private viewport: Viewport = { width: 0, height: 0 };
  private dpr = 1;

  constructor(private readonly paint: Painter) {}

  /** Whether the bitmap already matches this camera exactly. */
  isSharpAt(camera: Camera): boolean {
    return this.sharp !== null && sameCamera(this.sharp.camera, camera);
  }

  /** Drop the bitmaps, e.g. because the viewport changed size. */
  reset(viewport: Viewport, dpr: number): void {
    this.sharp = null;
    this.overview = null;
    this.viewport = viewport;
    this.dpr = dpr;
  }

  /**
   * Draw onto `ctx`, which must already be scaled to CSS pixels. The caller
   * clears: this may be composited with whatever is there.
   */
  draw(ctx: CanvasRenderingContext2D, camera: Camera, moving: boolean): void {
    if (!this.isSharpAt(camera) && (!moving || !this.sharp)) {
      this.sharp = { canvas: this.render(camera, this.dpr), camera };
    }
    if (this.isSharpAt(camera)) {
      this.blit(ctx, this.sharp!.canvas, camera, camera);
      return;
    }
    this.overview ??= this.render(REST, 1);
    this.blit(ctx, this.overview, REST, camera);
    this.blit(ctx, this.sharp!.canvas, this.sharp!.camera, camera);
  }

  private blit(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, from: Camera, to: Camera): void {
    const { k, x, y } = cameraDelta(from, to, this.viewport);
    ctx.drawImage(canvas, x, y, this.viewport.width * k, this.viewport.height * k);
  }

  private render(camera: Camera, dpr: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(this.viewport.width * dpr));
    canvas.height = Math.max(1, Math.floor(this.viewport.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    const { k, x, y } = cameraDelta(REST, camera, this.viewport);
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * x, dpr * y);
    this.paint(ctx, k);
    return canvas;
  }
}
