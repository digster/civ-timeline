/**
 * Authoring-time shape of a civilization.
 *
 * Lighter than the baked `Civilization`: `color` is derived from the region
 * palette and `media` is resolved from the pinned Commons manifest (or an SVG
 * emblem fallback) by scripts/build-data.ts. Authors should never hand-pick
 * either, so they are absent here.
 */
import type { CivEvent, Holding, Keyframe, LonLat, Region } from '../src/data/schema';

export interface CivSource {
  id: string;
  name: string;
  region: Region;
  start: number;
  end: number;
  summary: string;
  territory: Keyframe[];
  seat?: LonLat;
  holdings?: Holding[];
  maritime?: boolean;
}

/**
 * Authoring-time shape of an event. Its length is given as time on screen,
 * because the same number of years flies past in the Bronze Age and drags in the
 * twentieth century.
 */
export type EventSource = Omit<CivEvent, 'visualDuration'> & { seconds: number };
