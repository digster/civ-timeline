/**
 * Bakes the authored TypeScript sources into public/data/civilizations.json.
 *
 * Three things happen here that authors should never do by hand:
 *   1. COLOUR assignment, derived from each civilization's region so sibling
 *      polities share a hue family without anyone picking 110 hex values.
 *   2. MEDIA resolution, from the pinned Commons manifest, falling back to an
 *      SVG emblem when no public-domain photo was found for that civilization.
 *   3. QUANTIZATION of coordinates to 2 decimals (~1 km), which is far finer
 *      than anything visible at world scale and roughly halves the file size.
 *
 * The output is validated with the same validator the browser uses, so a
 * chronology or reference error fails the build rather than the page.
 */
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { allCivilizations, eras, events } from '../data/index';
import { quantizeRing } from '../data/geometry';
import { civColor } from '../src/render/palette';
import { validateDataset } from '../src/data/loader';
import { SCHEMA_VERSION, type Civilization, type Dataset, type Media } from '../src/data/schema';

const ROOT = process.cwd();
const OUT = join(ROOT, 'public', 'data', 'civilizations.json');
const PINNED = join(ROOT, 'data', 'media.pinned.json');

const TIMELINE = { start: -3500, end: 2025 };

interface PinnedEntry {
  civId: string;
  title: string;
  license: string;
  licenseName: string;
  artist: string;
  sourceUrl: string;
  file: string;
}

async function loadPinned(): Promise<Map<string, PinnedEntry>> {
  if (!existsSync(PINNED)) return new Map();
  const raw = JSON.parse(await readFile(PINNED, 'utf8')) as PinnedEntry[];
  return new Map(raw.map((e) => [e.civId, e]));
}

/**
 * Resolve imagery for a civilization: a pinned public-domain photo if one was
 * vetted, otherwise the original SVG emblem drawn for this project.
 */
function resolveMedia(civId: string, pinned: Map<string, PinnedEntry>): Media {
  const entry = pinned.get(civId);
  // Pinned is a statement of INTENT; the file may not have been downloaded
  // (rate limits, a licence that changed, a deleted Commons file). Only claim a
  // photo that is actually on disk, otherwise fall through to the emblem --
  // a dataset that references a missing image renders a blank badge.
  const onDisk = existsSync(join(ROOT, 'public', 'media', `${civId}.webp`));
  if (entry && onDisk) {
    return {
      kind: 'photo',
      src: `media/${civId}.webp`,
      credit: {
        title: entry.title,
        license: entry.license,
        licenseName: entry.licenseName,
        artist: entry.artist,
        sourceUrl: entry.sourceUrl,
      },
    };
  }
  return { kind: 'emblem', src: `media/emblems/${civId}.svg` };
}

async function main() {
  const pinned = await loadPinned();

  // Colour index runs per region, so each region's hue family fans out evenly.
  const regionCounts = new Map<string, number>();

  const civilizations: Civilization[] = allCivilizations.map((src) => {
    const n = regionCounts.get(src.region) ?? 0;
    regionCounts.set(src.region, n + 1);

    return {
      id: src.id,
      name: src.name,
      region: src.region,
      start: src.start,
      end: src.end,
      color: civColor(src.region, n),
      media: resolveMedia(src.id, pinned),
      summary: src.summary,
      territory: src.territory.map((kf) => ({
        year: kf.year,
        rings: kf.rings.map((r) => quantizeRing(r, 2)),
      })),
    };
  });

  const dataset: Dataset = {
    version: SCHEMA_VERSION,
    timeline: TIMELINE,
    eras,
    civilizations,
    events,
  };

  // Validate with the exact code path the browser uses: a bad dataset should
  // break the build, never the page.
  validateDataset(JSON.parse(JSON.stringify(dataset)));

  await mkdir(join(ROOT, 'public', 'data'), { recursive: true });
  const json = JSON.stringify(dataset);
  await writeFile(OUT, json);

  const photos = civilizations.filter((c) => c.media.kind === 'photo').length;
  const pinnedButMissing = [...pinned.keys()].filter(
    (id) => !existsSync(join(ROOT, 'public', 'media', `${id}.webp`)),
  );

  process.stdout.write(
    `Wrote ${OUT}\n` +
    `  ${civilizations.length} civilizations, ${events.length} events, ${eras.length} eras\n` +
    `  media: ${photos} public-domain photos, ${civilizations.length - photos} SVG emblems\n` +
    `  size: ${(json.length / 1024).toFixed(1)} KB\n`,
  );
  if (pinnedButMissing.length > 0) {
    process.stdout.write(
      `  note: ${pinnedButMissing.length} pinned image(s) not downloaded yet ` +
      `(using emblems): ${pinnedButMissing.slice(0, 6).join(', ')}` +
      `${pinnedButMissing.length > 6 ? '...' : ''}\n` +
      `        run \`npm run media:fetch\` to complete them.\n`,
    );
  }
}

main().catch((err) => {
  console.error(`\nBuild failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
