/**
 * Minimal reactive state container for view state that is *not* time.
 *
 * Time lives in Clock (it ticks every frame and has its own subscriber list);
 * this holds the low-frequency UI state — selection, hover, region filters,
 * camera — that changes on user input rather than per frame.
 *
 * Deliberately tiny: a full framework would earn nothing here, since the map is
 * canvas-rendered and only a handful of DOM nodes react to these fields.
 */

export interface Camera {
  /** Zoom factor; 1 = whole world fits the viewport. */
  scale: number;
  /** Pan offset in screen pixels, applied after projection. */
  x: number;
  y: number;
}

export interface ViewState {
  /** Civilization id pinned by click, or null. */
  selectedId: string | null;
  /** Civilization id under the pointer, or null. */
  hoveredId: string | null;
  /** Leave out all but the major civilizations. */
  majorOnly: boolean;
  /** When non-empty, only these regions render. */
  regionFilter: Set<string>;
  camera: Camera;
  /** Whether the credits/about panel is open. */
  showCredits: boolean;
}

export type StoreListener<T> = (state: T) => void;

export class Store<T extends object> {
  private state: T;
  private listeners = new Set<StoreListener<T>>();

  constructor(initial: T) {
    this.state = initial;
  }

  get(): Readonly<T> {
    return this.state;
  }

  /** Shallow-merge a patch and notify subscribers if anything actually changed. */
  set(patch: Partial<T>): void {
    let changed = false;
    for (const key of Object.keys(patch) as (keyof T)[]) {
      if (!Object.is(this.state[key], patch[key])) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    this.state = { ...this.state, ...patch };
    this.emit();
  }

  subscribe(fn: StoreListener<T>): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn(this.state);
  }
}

export function createViewStore(): Store<ViewState> {
  return new Store<ViewState>({
    selectedId: null,
    hoveredId: null,
    majorOnly: false,
    regionFilter: new Set<string>(),
    camera: { scale: 1, x: 0, y: 0 },
    showCredits: false,
  });
}
