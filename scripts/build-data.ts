/**
 * Bakes the authored TypeScript sources into public/data/civilizations.json.
 *
 * Three things happen on the way (see scripts/bake.ts) that authors should
 * never do by hand:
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
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { validateDataset } from '../src/data/loader';
import { bakeDataset, hasPhoto, loadPinned } from './bake';

const OUT_DIR = join(process.cwd(), 'public', 'data');
const OUT = join(OUT_DIR, 'civilizations.json');

async function main() {
  const dataset = bakeDataset();
  const json = JSON.stringify(dataset);

  // Validate with the exact code path the browser uses: a bad dataset should
  // break the build, never the page.
  validateDataset(JSON.parse(json));

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT, json);

  const { civilizations, events, eras } = dataset;
  const photos = civilizations.filter((c) => c.media.kind === 'photo').length;
  const pinnedButMissing = [...loadPinned().keys()].filter((id) => !hasPhoto(id));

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
