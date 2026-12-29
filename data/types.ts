/**
 * Authoring-time shape of a civilization.
 *
 * Lighter than the baked `Civilization`: `color` is derived from the region
 * palette and `media` is resolved from the pinned Commons manifest (or an SVG
 * emblem fallback) by scripts/build-data.ts. Authors should never hand-pick
 * either, so they are absent here.
 */
import type { Holding, Keyframe, Region } from '../src/data/schema';

export interface CivSource {
  id: string;
  name: string;
  region: Region;
  start: number;
  end: number;
  summary: string;
  territory: Keyframe[];
  holdings?: Holding[];
  maritime?: boolean;
}
