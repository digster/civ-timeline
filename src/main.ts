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

import { Clock } from './core/clock';
import { TimeScale, formatYear } from './core/timescale';
import { createViewStore } from './core/store';
import { EventIndex, buildOverrides } from './core/eventState';
import { loadDataset, type LoadedData } from './data/loader';
import { MapProjection, clampCamera } from './geo/projection';
import { Basemap, DARK_THEME } from './geo/basemap';
import { anchorAt } from './geo/territory';
import { Stage } from './render/stage';
import { drawTerritories, pickCivilization } from './render/layers/territory';
import { drawEvents } from './render/layers/events';
import { LabelLayer } from './render/layers/labels';
import { Timeline } from './ui/timeline';
import { Legend } from './ui/legend';
import { Inspector } from './ui/inspector';
import { EventBanner } from './ui/banner';
import { renderCredits } from './ui/credits';
import type { Civilization } from './data/schema';

/** Vite injects the Pages base path here; assets must be requested relative to it. */
const BASE = import.meta.env.BASE_URL;

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing required element #${id}`);
  return node as T;
}

async function main() {
  const loading = el('loading');

  let data: LoadedData;
  try {
    data = await loadDataset(`${BASE}data/civilizations.json`);
  } catch (err) {
    showFatal(loading, err);
    return;
  }

  const { dataset, byId, activeIndex } = data;

  // ---- Core state ----
  const scale = new TimeScale();
  const clock = new Clock({ start: dataset.timeline.start, end: dataset.timeline.end });
  const view = createViewStore();
  const eventIndex = new EventIndex(dataset.events);

  // ---- Stage & geography ----
  const stage = new Stage(el('stage'));
  const projection = new MapProjection();
  const basemap = new Basemap();
  try {
    await basemap.load(`${BASE}basemap/land-50m.json`);
  } catch (err) {
    showFatal(loading, err);
    return;
  }

  const labels = new LabelLayer(stage.overlay, BASE, {
    onHover: (id) => { view.set({ hoveredId: id }); requestRender(); },
    onSelect: (id) => {
      view.set({ selectedId: view.get().selectedId === id ? null : id });
      requestRender();
    },
  });

  // ---- UI ----
  const yearValue = el('year-value');
  const eraLabel = el('era-label');
  const inspector = new Inspector(el('inspector'), BASE);
  const banner = new EventBanner(el('event-banner'));
  const legend = new Legend(el('legend'), {
    onHover: (id) => { view.set({ hoveredId: id }); requestRender(); },
    onSelect: (id) => {
      view.set({ selectedId: view.get().selectedId === id ? null : id });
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
  setupCreditsToggle();
  setupPlayButton();
  setupSpeedSelect();
  setupKeyboard();
  setupMapInteraction();

  // ---- Render loop ----
  let renderQueued = false;

  /** Coalesce redraw requests so several interactions in one frame draw once. */
  function requestRender(): void {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      render();
    });
  }

  function render(): void {
    const year = clock.year;
    const state = view.get();

    projection.update({ width: stage.width, height: stage.height }, state.camera);
    stage.clearDynamic();

    basemap.draw(stage.layers.basemap, projection, DARK_THEME, stage.dpr);

    const active = activeIndex.at(year);
    const activeEvents = eventIndex.activeAt(year);
    const overrides = buildOverrides(activeEvents, (id) => byId.get(id)?.color);
    const focusId = state.hoveredId ?? state.selectedId;

    drawTerritories(
      stage.layers.territory, projection, active, year,
      overrides, state.selectedId, state.hoveredId,
    );

    drawEvents(
      stage.layers.events, projection, activeEvents,
      (id) => { const c = byId.get(id); return c ? anchorAt(c, year) : null; },
      (id) => byId.get(id)?.color ?? '#ffffff',
    );

    labels.update(active, year, projection, focusId);
    legend.update(active, focusId);
    banner.update(activeEvents);

    yearValue.textContent = formatYear(year);
    eraLabel.textContent = eraFor(year);

    const focused = focusId ? byId.get(focusId) : undefined;
    if (focused) inspector.show(focused, year);
    else inspector.hide();
  }

  function eraFor(year: number): string {
    const era = dataset.eras.find((e) => year >= e.start && year < e.end);
    return era?.label ?? '';
  }

  clock.subscribe(() => requestRender());

  stage.observeResize(() => {
    basemap.invalidate();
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

  function setupSpeedSelect(): void {
    el<HTMLSelectElement>('speed').addEventListener('change', (ev) => {
      clock.speed = Number((ev.target as HTMLSelectElement).value);
    });
  }

  function setupCreditsToggle(): void {
    const button = el<HTMLButtonElement>('credits-toggle');
    const panel = el('credits-panel');
    button.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    });
  }

  function setupKeyboard(): void {
    window.addEventListener('keydown', (ev) => {
      // Never steal keys from a focused control (the speed select, the scrubber).
      const target = ev.target as HTMLElement | null;
      if (target && /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) return;
      if (target?.id === 'scrubber') return;

      switch (ev.key) {
        case ' ': ev.preventDefault(); clock.toggle(); break;
        case 'ArrowLeft': ev.preventDefault(); clock.step(ev.shiftKey ? -100 : -10); break;
        case 'ArrowRight': ev.preventDefault(); clock.step(ev.shiftKey ? 100 : 10); break;
        case 'Home': ev.preventDefault(); clock.seek(dataset.timeline.start); break;
        case 'End': ev.preventDefault(); clock.seek(dataset.timeline.end); break;
        case 'Escape': view.set({ selectedId: null }); requestRender(); break;
      }
    });
  }

  /** Click-to-select on the map, plus drag-to-pan and wheel-to-zoom. */
  function setupMapInteraction(): void {
    const root = stage.root;
    let panning = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;

    root.addEventListener('pointerdown', (ev) => {
      // Badges handle their own clicks; ignore drags that start on one.
      if ((ev.target as HTMLElement).closest('.civ-badge')) return;
      panning = true;
      moved = false;
      lastX = ev.clientX;
      lastY = ev.clientY;
      root.setPointerCapture(ev.pointerId);
    });

    root.addEventListener('pointermove', (ev) => {
      if (!panning) return;
      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      lastX = ev.clientX;
      lastY = ev.clientY;

      const cam = view.get().camera;
      view.set({
        camera: clampCamera(
          { ...cam, x: cam.x + dx, y: cam.y + dy },
          { width: stage.width, height: stage.height },
        ),
      });
      requestRender();
    });

    root.addEventListener('pointerup', (ev) => {
      panning = false;
      root.releasePointerCapture?.(ev.pointerId);
      // A click that did not drag is a selection attempt.
      if (moved) return;
      if ((ev.target as HTMLElement).closest('.civ-badge')) return;

      const rect = root.getBoundingClientRect();
      const hit = pickCivilization(
        stage.layers.territory, projection,
        activeIndex.at(clock.year), clock.year,
        ev.clientX - rect.left, ev.clientY - rect.top,
      );
      view.set({ selectedId: hit ? hit.id : null });
      requestRender();
    });

    root.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      const cam = view.get().camera;
      const factor = Math.exp(-ev.deltaY * 0.0016);
      view.set({
        camera: clampCamera(
          { ...cam, scale: cam.scale * factor },
          { width: stage.width, height: stage.height },
        ),
      });
      requestRender();
    }, { passive: false });

    // Hover feedback over territories (not just badges).
    root.addEventListener('pointermove', (ev) => {
      if (panning) return;
      if ((ev.target as HTMLElement).closest('.civ-badge')) return;
      const rect = root.getBoundingClientRect();
      const hit: Civilization | null = pickCivilization(
        stage.layers.territory, projection,
        activeIndex.at(clock.year), clock.year,
        ev.clientX - rect.left, ev.clientY - rect.top,
      );
      const id = hit ? hit.id : null;
      if (id !== view.get().hoveredId) {
        view.set({ hoveredId: id });
        requestRender();
      }
    });
  }

  // ---- Go ----
  render();
  loading.classList.add('loading--hidden');
  setTimeout(() => { loading.style.display = 'none'; }, 450);
}

function showFatal(loading: HTMLElement, err: unknown): void {
  const message = err instanceof Error ? err.message : String(err);
  loading.innerHTML = `<div class="loading__error">Could not start.<br><br>${message}</div>`;
  console.error(err);
}

main().catch((err) => {
  console.error(err);
  showFatal(document.getElementById('loading')!, err);
});
