/**
 * Moves the camera smoothly from one view to another.
 *
 * For zooming by button, key or double tap. Dragging, pinching and the wheel
 * already move by small steps and set the camera directly.
 */
import type { Camera } from '../core/store';

const DURATION_MS = 420;

/**
 * The view a share `t` of the way between two others. Zoom grows by ratio, which
 * is what looks steady. Pan follows the scale rather than the clock, so a place
 * that both views show at the same spot stays there all the way.
 */
export function between(from: Camera, to: Camera, t: number): Camera {
  const scale = from.scale * (to.scale / from.scale) ** t;
  const zoom = to.scale - from.scale;
  const share = Math.abs(zoom) < 1e-3 ? t : (scale - from.scale) / zoom;
  return {
    scale,
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
  };
}

export interface FlightOptions {
  camera: () => Camera;
  onCamera: (camera: Camera) => void;
  /** Whether to jump straight there, for people who prefer reduced motion. */
  still: () => boolean;
}

export class Flight {
  private frame = 0;
  private target: Camera | null = null;

  constructor(private readonly o: FlightOptions) {}

  /** Where the camera is, or will be: what the next step should build on. */
  get destination(): Camera { return this.target ?? this.o.camera(); }

  to(target: Camera): void {
    this.cancel();
    if (this.o.still()) {
      this.o.onCamera(target);
      return;
    }
    const from = this.o.camera();
    const started = performance.now();
    this.target = target;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - started) / DURATION_MS));
      this.o.onCamera(between(from, target, 1 - (1 - t) ** 3));
      if (t < 1) this.frame = requestAnimationFrame(step);
      else this.target = null;
    };
    this.frame = requestAnimationFrame(step);
  }

  /** Stop where we are; the user has taken hold of the map. */
  cancel(): void {
    cancelAnimationFrame(this.frame);
    this.target = null;
  }
}
