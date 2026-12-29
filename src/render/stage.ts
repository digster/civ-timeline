/**
 * Layered canvas manager.
 *
 * Three stacked canvases rather than one, because they have very different
 * redraw rates:
 *   basemap    — repainted only when the camera moves (cached bitmap blit)
 *   territory  — repainted every frame
 *   events     — repainted every frame
 *
 * Emblems and labels are deliberately NOT canvas: they live in a DOM overlay,
 * where text layout, hit-testing and screen-reader access come for free and
 * only ~10-25 elements exist at any instant.
 */
export interface StageLayers {
  basemap: CanvasRenderingContext2D;
  territory: CanvasRenderingContext2D;
  events: CanvasRenderingContext2D;
}

export class Stage {
  readonly root: HTMLElement;
  readonly overlay: HTMLElement;
  private canvases: HTMLCanvasElement[] = [];
  private contexts!: StageLayers;
  private _width = 0;
  private _height = 0;
  private _dpr = 1;
  private resizeObserver: ResizeObserver | null = null;
  private onResizeCb: (() => void) | null = null;

  constructor(root: HTMLElement) {
    this.root = root;

    const make = (name: string): CanvasRenderingContext2D => {
      const canvas = document.createElement('canvas');
      canvas.className = `stage-layer stage-layer--${name}`;
      root.appendChild(canvas);
      this.canvases.push(canvas);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('2D canvas context unavailable');
      return ctx;
    };

    this.contexts = {
      basemap: make('basemap'),
      territory: make('territory'),
      events: make('events'),
    };

    // DOM overlay sits above every canvas for emblems, labels and hit targets.
    this.overlay = document.createElement('div');
    this.overlay.className = 'stage-overlay';
    root.appendChild(this.overlay);

    this.resize();
  }

  get layers(): StageLayers { return this.contexts; }
  get width(): number { return this._width; }
  get height(): number { return this._height; }
  get dpr(): number { return this._dpr; }

  /** Match canvas backing stores to the element size and device pixel ratio. */
  resize(): void {
    const rect = this.root.getBoundingClientRect();
    this._width = Math.max(1, Math.floor(rect.width));
    this._height = Math.max(1, Math.floor(rect.height));
    // Cap DPR at 2: beyond that the pixel cost climbs quadratically for a
    // difference nobody can see on a map of filled polygons.
    this._dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const canvas of this.canvases) {
      canvas.width = Math.floor(this._width * this._dpr);
      canvas.height = Math.floor(this._height * this._dpr);
      canvas.style.width = `${this._width}px`;
      canvas.style.height = `${this._height}px`;
      const ctx = canvas.getContext('2d');
      // setTransform (not scale) so repeated resizes don't compound the scale.
      ctx?.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    }
  }

  /** Observe container size changes and invoke `cb` after re-sizing canvases. */
  observeResize(cb: () => void): void {
    this.onResizeCb = cb;
    this.resizeObserver = new ResizeObserver(() => {
      // Observers also fire once on registration. Resizing a canvas wipes it,
      // so skip the calls where nothing has changed.
      const { width, height } = this.root.getBoundingClientRect();
      if (Math.floor(width) === this._width && Math.floor(height) === this._height) return;
      this.resize();
      this.onResizeCb?.();
    });
    this.resizeObserver.observe(this.root);
  }

  /** Clear the per-frame layers. The basemap layer is left alone (it is cached). */
  clearDynamic(): void {
    this.contexts.territory.clearRect(0, 0, this._width, this._height);
    this.contexts.events.clearRect(0, 0, this._width, this._height);
  }

  clearAll(): void {
    this.contexts.basemap.clearRect(0, 0, this._width, this._height);
    this.clearDynamic();
  }

  destroy(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }
}
