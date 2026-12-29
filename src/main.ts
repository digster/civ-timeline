/**
 * Application entry point: loads the data, builds the stage, and runs the loop.
 *
 * RENDER MODEL — the loop is driven by the Clock's subscription rather than its
 * own requestAnimationFrame. While playing, the clock ticks once per frame and
 * we redraw; while paused, redraws happen only on interaction. A paused map
 * therefore costs nothing, which matters because most viewers spend most of
 * their time parked on a year, reading.
 */
import './styles/main.css';

import { Clock, trackPace } from './core/clock';
import { SECONDS_PER_PASS, TimeScale, eraAt, formatYear } from './core/timescale';
import { createViewStore, type Camera, type ViewState } from './core/store';
import { EventIndex, buildOverrides, eventsOfMajor } from './core/eventState';
import { loadDataset, type LoadedData } from './data/loader';
import type { Region } from './data/schema';
import type { MappedCivilization } from './core/lifecycle';
import { Flight } from './geo/flight';
import { MAX_ZOOM, MIN_ZOOM, MapProjection, clampCamera, fitCamera, zoomAt } from './geo/projection';
import { Basemap, DARK_THEME } from './geo/basemap';
import { anchorAt } from './geo/territory';
import { buildScene, type SceneItem } from './geo/scene';
import { civilizationAt } from './geo/picking';
import { Stage } from './render/stage';
import { drawTerritories } from './render/layers/territory';
import { drawEvents } from './render/layers/events';
import { LabelLayer } from './render/layers/labels';
import { Timeline } from './ui/timeline';
import { Legend } from './ui/legend';
import { Inspector } from './ui/inspector';
import { EventBanner } from './ui/banner';
import { renderCredits } from './ui/credits';
import { togglePanel } from './ui/togglePanel';
import { attachKeyboard } from './ui/keyboard';
import { attachMapControls } from './ui/mapControls';

/** Vite injects the Pages base path here; assets must be requested relative to it. */
const BASE = import.meta.env.BASE_URL;

const WORLD: Camera = { scale: MIN_ZOOM, x: 0, y: 0 };
/** How much one press of a zoom button, one key or one double tap zooms by. */
const STEP = 2;
/** Tapping a crowd has to open it up in one go. */
const CROWD_STEP = 3;

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing required element #${id}`);
  return node as T;
}

async function main() {
  const loading = el('loading');

  const basemap = new Basemap(DARK_THEME);
  let data: LoadedData;
  try {
    // Neither needs the other, so do not make the slower one wait its turn.
    [data] = await Promise.all([
      loadDataset(`${BASE}data/civilizations.json`),
      basemap.load(`${BASE}basemap/land-50m.json`),
    ]);
  } catch (err) {
    showFatal(loading, err);
    return;
  }

  const { dataset, byId, livingIndex, visibleIndex } = data;

  // ---- Core state ----
  const scale = new TimeScale();
  const clock = new Clock({ ...dataset.timeline, pace: trackPace(scale, SECONDS_PER_PASS) });
  const view = createViewStore();
  /** The same history twice: all of it, and as the "Major only" filter shows it. */
  const majorEvents = eventsOfMajor(dataset.events, (id) => byId.get(id)?.major === true);
  const eventIndex = { all: new EventIndex(dataset.events), major: new EventIndex(majorEvents) };

  // The stylesheet handles this for the DOM; the canvas has to be told.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- Stage & geography ----
  const stage = new Stage(el('stage'));
  const projection = new MapProjection();
  basemap.resize({ width: stage.width, height: stage.height }, stage.dpr);

  // Badges and legend rows are two handles on the same civilizations.
  const focusCallbacks = {
    onHover: (id: string | null) => { view.set({ hoveredId: id }); requestRender(); },
    onSelect: (id: string) => {
      view.set({ selectedId: view.get().selectedId === id ? null : id });
      requestRender();
    },
  };
  const labels = new LabelLayer(stage.overlay, BASE, focusCallbacks);

  // ---- UI ----
  const yearValue = el('year-value');
  const eraLabel = el('era-label');
  const legendCount = el('legend-count');
  const zoomIn = el<HTMLButtonElement>('zoom-in');
  const zoomOut = el<HTMLButtonElement>('zoom-out');
  const inspector = new Inspector(el('inspector'), BASE);
  const banner = new EventBanner(el('event-banner'));
  const legendPanel = togglePanel(el('legend-toggle'), el('legend'), 'legend--open');
  const legend = new Legend(el('legend'), {
    ...focusCallbacks,
    // On small screens the list covers the map, so choosing from it closes it.
    onSelect: (id) => { focusCallbacks.onSelect(id); legendPanel.close(); },
    onRegion: (region) => { legendPanel.close(); zoomToRegion(region); },
    onMajorOnly: (majorOnly) => {
      view.set({ majorOnly });
      timeline.setEvents(majorOnly ? majorEvents : dataset.events);
      // On small screens the switch is out of sight once the list is closed.
      el('legend-kind').hidden = !majorOnly;
      requestRender();
    },
  });

  const timeline = new Timeline({
    root: el('timeline'),
    scrubber: el('scrubber'),
    progress: el('timeline-progress'),
    erasEl: el('timeline-eras'),
    ticksEl: el('timeline-ticks'),
    eventsEl: el('timeline-events'),
    scale, clock,
    eras: dataset.eras,
    events: dataset.events,
  });

  renderCredits(el('credits-panel'), dataset);
  const creditsPanel = togglePanel(el('credits-toggle'), el('credits-panel'), 'credits--open');
  setupPlayButton();
  setupSpeedSelect();

  const viewport = () => ({ width: stage.width, height: stage.height });
  const flight = new Flight({
    camera: () => view.get().camera,
    onCamera: moveCamera,
    still: () => reducedMotion.matches,
  });
  setupZoomButtons();

  attachKeyboard(clock, {
    onEscape: () => {
      // One press undoes one thing, the topmost first.
      if (creditsPanel.close() || legendPanel.close()) return;
      view.set({ selectedId: null });
      requestRender();
    },
    onZoom: zoomStep,
    onWorld: () => flight.to(WORLD),
  });

  attachMapControls({
    root: stage.root,
    viewport,
    camera: () => view.get().camera,
    onCamera: (camera) => { flight.cancel(); moveCamera(camera); },
    onDoubleTap: (point) => zoomOnto(point, STEP),
    onFinger: (point) => {
      if (view.get().camera.scale >= MAX_ZOOM || !labels.isCrowded(point)) return false;
      zoomOnto(point, CROWD_STEP);
      return true;
    },
    onHover: (point) => {
      const id = point && pick(point);
      if (id !== view.get().hoveredId) focusCallbacks.onHover(id);
    },
    onTap: (point) => { view.set({ selectedId: pick(point) }); requestRender(); },
  });

  // ---- Render loop ----
  let renderQueued = false;
  /** What is on screen now, kept so the pointer picks from the same picture. */
  let scene: SceneItem[] = [];

  /** How long the camera must rest before the basemap is redrawn sharp. */
  const CAMERA_SETTLE_MS = 140;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  /** Move the camera, favouring speed until it stops moving. */
  function moveCamera(camera: Camera): void {
    const next = clampCamera(camera, viewport());
    view.set({ camera: next });
    zoomIn.setAttribute('aria-disabled', String(next.scale >= MAX_ZOOM));
    zoomOut.setAttribute('aria-disabled', String(next.scale <= MIN_ZOOM));
    // Zoomed right out there is nowhere to pan to, so do not offer the hand.
    stage.root.classList.toggle('stage--zoomed', next.scale > 1);
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { settleTimer = undefined; requestRender(); }, CAMERA_SETTLE_MS);
    requestRender();
  }

  /** Zoom by a factor while a place on screen stays where it is. */
  function zoomOnto(point: [number, number], factor: number): void {
    flight.to(clampCamera(zoomAt(flight.destination, viewport(), point, factor), viewport()));
  }

  /** One press of a zoom button or key: about the selection, or else the middle. */
  function zoomStep(direction: 1 | -1): void {
    const { selectedId } = view.get();
    const anchor = scene.find((s) => s.civ.id === selectedId)?.anchor;
    // A selection may have been dragged out of view. Zooming about it would then
    // push the map away from what is being looked at.
    const at = anchor && projection.project(anchor);
    const inView = at && at[0] >= 0 && at[1] >= 0 && at[0] <= stage.width && at[1] <= stage.height;
    zoomOnto(inView ? at : [stage.width / 2, stage.height / 2], STEP ** direction);
  }

  /** Frame a region's civilizations; from there, go back to the whole world. */
  function zoomToRegion(region: Region): void {
    const points = scene.filter((s) => s.civ.region === region)
      .flatMap((s) => { const p = projection.project(s.anchor); return p ? [p] : []; });
    const listWidth = legendCovers() ? el('legend').getBoundingClientRect().right : 0;
    const target = fitCamera(view.get().camera, viewport(), points, listWidth);
    const here = flight.destination;
    const already = Math.abs(here.scale - target.scale) < 0.01
      && Math.hypot(here.x - target.x, here.y - target.y) < 2;
    flight.to(already ? WORLD : target);
  }

  /** On wide screens the list stays open on top of the map's left edge. */
  function legendCovers(): boolean {
    return getComputedStyle(el('legend-toggle')).display === 'none';
  }

  /** Coalesce redraw requests so several interactions in one frame draw once. */
  function requestRender(): void {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      render();
    });
  }

  /**
   * The civilization to single out, if it is on the map at all. A selection is
   * remembered while its civilization is out of view, but must not act: focus
   * dims everything else, and focusing on something absent dims the whole map.
   */
  function focusOf({ hoveredId, selectedId }: Readonly<ViewState>): string | null {
    const onMap = (id: string | null) => id !== null && scene.some((s) => s.civ.id === id);
    if (onMap(hoveredId)) return hoveredId;
    return onMap(selectedId) ? selectedId : null;
  }

  function render(): void {
    const year = clock.year;
    const state = view.get();

    const size = viewport();
    projection.update(size, state.camera);
    stage.clearDynamic();

    const moving = settleTimer !== undefined;
    basemap.draw(stage.layers.basemap, state.camera, size, moving);

    const { majorOnly } = state;
    const kept = (civs: MappedCivilization[]) => (majorOnly ? civs.filter((c) => c.major) : civs);
    scene = buildScene(kept(visibleIndex.at(year)), year);
    const activeEvents = eventIndex[majorOnly ? 'major' : 'all'].activeAt(year);
    const still = reducedMotion.matches;
    const overrides = buildOverrides(activeEvents, (id) => byId.get(id), year, still);
    const focusId = focusOf(state);

    drawTerritories(
      stage.layers.territory, projection, scene, year, overrides, focusId,
      () => basemap.clipToLand(stage.layers.territory, state.camera, size, moving),
    );

    drawEvents(
      stage.layers.events, projection, activeEvents,
      (id) => { const c = byId.get(id); return c ? anchorAt(c, year) : null; },
      (id) => byId.get(id)?.color ?? '#ffffff',
      still,
    );

    labels.update(scene, projection, focusId);
    const living = kept(livingIndex.at(year));
    legend.update(living, focusId);
    legendCount.textContent = String(living.length);
    banner.update(activeEvents);

    yearValue.textContent = formatYear(year);
    eraLabel.textContent = eraAt(dataset.eras, year)?.label ?? '';

    const focused = focusId ? byId.get(focusId) : undefined;
    if (focused) inspector.show(focused, focused.id === state.selectedId);
    else inspector.hide();
  }

  clock.subscribe(() => requestRender());
  reducedMotion.addEventListener('change', requestRender);

  stage.observeResize(() => {
    basemap.resize({ width: stage.width, height: stage.height }, stage.dpr);
    timeline.refresh();
    requestRender();
  });

  // ---- Interaction wiring ----

  function setupPlayButton(): void {
    const button = el<HTMLButtonElement>('play');
    const icon = el<SVGPathElement & HTMLElement>('play-icon');
    const PLAY = 'M8 5v14l11-7z';
    const PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z';

    button.addEventListener('click', () => clock.toggle());
    clock.subscribe(() => {
      icon.setAttribute('d', clock.playing ? PAUSE : PLAY);
      button.setAttribute('aria-label', clock.playing ? 'Pause' : 'Play');
    });
  }

  function setupZoomButtons(): void {
    zoomIn.addEventListener('click', () => zoomStep(1));
    zoomOut.addEventListener('click', () => zoomStep(-1));
  }

  function setupSpeedSelect(): void {
    el<HTMLSelectElement>('speed').addEventListener('change', (ev) => {
      clock.speed = Number((ev.target as HTMLSelectElement).value);
    });
  }

  /** Id of the civilization at a point on the stage, if any. */
  function pick(point: [number, number]): string | null {
    return civilizationAt(projection, scene, point)?.id ?? null;
  }

  // ---- Go ----
  render();
  loading.classList.add('loading--hidden');
  setTimeout(() => { loading.style.display = 'none'; }, 450);
}

function showFatal(loading: HTMLElement, err: unknown): void {
  const message = err instanceof Error ? err.message : String(err);
  const box = document.createElement('div');
  box.className = 'loading__error';
  box.textContent = `Could not start. ${message}`;
  loading.replaceChildren(box);
  console.error(err);
}

main().catch((err) => {
  console.error(err);
  showFatal(document.getElementById('loading')!, err);
});
