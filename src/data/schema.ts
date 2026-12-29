/**
 * Shared type definitions for the baked civilization dataset.
 *
 * These types are used in three places:
 *   1. `data/` authoring sources  — type-checked at author time (catches typos
 *      and chronology mistakes across 199 civilizations before they ship).
 *   2. `scripts/build-data.ts`    — bakes authored sources into public/data.
 *   3. `src/data/loader.ts`       — validates the baked JSON at runtime.
 *
 * YEAR CONVENTION: a plain number, negative for BCE. There is no year 0 in the
 * historical record, but we treat the axis as a continuous number line because
 * we interpolate across it every frame. The ~1 year offset this introduces at
 * the BCE/CE boundary is far below the resolution of anything we display.
 */

/** Broad region grouping. Drives hue families in the palette and legend order. */
export type Region =
  | 'near-east'
  | 'egypt-nile'
  | 'europe'
  | 'islamic-world'
  | 'south-asia'
  | 'east-asia'
  | 'steppe'
  | 'southeast-asia'
  | 'africa'
  | 'americas'
  | 'oceania';

export const REGIONS: readonly Region[] = [
  'near-east', 'egypt-nile', 'europe', 'islamic-world', 'south-asia',
  'east-asia', 'steppe', 'southeast-asia', 'africa', 'americas', 'oceania',
] as const;

/** Human-readable region labels for the legend and inspector. */
export const REGION_LABELS: Record<Region, string> = {
  'near-east': 'Near East',
  'egypt-nile': 'Egypt & the Nile',
  europe: 'Europe',
  'islamic-world': 'Islamic World',
  'south-asia': 'South Asia',
  'east-asia': 'East Asia',
  steppe: 'Central Asian Steppe',
  'southeast-asia': 'Southeast Asia',
  africa: 'Africa',
  americas: 'Americas',
  oceania: 'Oceania',
};

/** A [longitude, latitude] pair in degrees. */
export type LonLat = [number, number];

/** A closed polygon ring. First and last points need not be duplicated. */
export type Ring = LonLat[];

/**
 * The extent of a civilization at one moment in time.
 *
 * Consecutive keyframes with identical ring/vertex counts are true-morphed
 * (vertex lerp); mismatched ones cross-dissolve. See geo/territory.ts.
 */
export interface Keyframe {
  year: number;
  rings: Ring[];
}

/**
 * A land held apart from the heartland: a colony or a distant province. It has
 * dates of its own, because these were won and lost while the state lived on.
 */
export interface Holding {
  name: string;
  start: number;
  end: number;
  territory: Keyframe[];
}

/** Attribution for a Wikimedia Commons source file. */
export interface Credit {
  /** Exact Commons file title, e.g. "File:Standard of Ur - War.jpg". */
  title: string;
  /** Machine-readable license id from extmetadata, e.g. "pd", "cc-zero". */
  license: string;
  /** Human-readable license, e.g. "Public domain". */
  licenseName: string;
  /** Plain-text artist/author, HTML stripped. */
  artist: string;
  /** Commons file description page URL. */
  sourceUrl: string;
}

/**
 * How a civilization is depicted on the map.
 * `photo` is a public-domain artifact image; `emblem` is an original SVG drawn
 * for this project where no suitable PD photo exists.
 */
export interface Media {
  kind: 'photo' | 'emblem';
  /** Path relative to the site base, e.g. "media/sumer.webp". */
  src: string;
  credit?: Credit;
}

export type EventType =
  | 'founding'
  | 'war'
  | 'conquest'
  | 'migration'
  | 'conversion'
  | 'collapse';

export const EVENT_TYPES: readonly EventType[] = [
  'founding', 'war', 'conquest', 'migration', 'conversion', 'collapse',
] as const;

/**
 * A historical moment rendered as an animation.
 *
 * IMPORTANT — `visualDuration` is a *presentation* value, not history. The full
 * timeline spans ~5,500 years in 4 minutes of playback, so a year lasts between
 * 24 ms (Bronze Age) and 114 ms (today): a battle rendered at its true duration
 * would be a few invisible frames. Events therefore animate over an inflated
 * span so they can be seen. The event chip always shows the true `year`, so
 * nothing misleading is asserted.
 */
export interface CivEvent {
  id: string;
  /** True historical year (negative = BCE). */
  year: number;
  type: EventType;
  /** Timeline-years the animation is stretched across, for legibility only. */
  visualDuration: number;
  /**
   * Participating civilization ids. Ordering is type-dependent:
   *   war/conquest -> [aggressor, target]
   *   migration    -> [mover]
   *   conversion   -> [source, ...affected]
   *   founding/collapse -> [subject]
   */
  actors: string[];
  label: string;
  /** Optional explicit geography; defaults to actor territory centroids. */
  from?: LonLat;
  to?: LonLat;
}

export interface Civilization {
  id: string;
  name: string;
  region: Region;
  /** First year the civilization appears on the map (negative = BCE). */
  start: number;
  /** Last year it appears. */
  end: number;
  /** Base fill colour, hex. Assigned from the region's hue family. */
  color: string;
  media: Media;
  /** One or two sentences shown in the inspector panel. */
  summary: string;
  /** The heartland. Sorted ascending by year, with at least one entry. */
  territory: Keyframe[];
  /**
   * Where the badge sits, if the middle of the heartland belongs to someone else.
   * Event arrows start and end here too.
   */
  seat?: LonLat;
  /** Lands elsewhere, if it had any. */
  holdings?: Holding[];
  /**
   * True where the territory IS the sea, such as the Polynesian voyaging world.
   * Everyone else's land is clipped to the coastline.
   */
  maritime?: boolean;
  /** True if the "Major only" filter keeps it. Decided in data/major.ts. */
  major?: boolean;
}

/** An age band drawn behind the timeline track. */
export interface Era {
  id: string;
  label: string;
  start: number;
  end: number;
}

/** The complete baked dataset, as served from public/data/civilizations.json. */
export interface Dataset {
  /** Schema version; loader refuses to parse an unknown major version. */
  version: number;
  /** Inclusive timeline bounds. */
  timeline: { start: number; end: number };
  eras: Era[];
  civilizations: Civilization[];
  events: CivEvent[];
}

export const SCHEMA_VERSION = 1;
