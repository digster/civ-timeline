/**
 * Generates one SVG emblem per civilization into public/media/emblems/.
 *
 * Emblems are the *fallback* imagery: any civilization with a vetted
 * public-domain photograph uses that instead (see fetch-media.ts). Every
 * civilization gets an emblem regardless, so a failed or missing photo can
 * never leave a blank badge on the map.
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { allCivilizations } from '../data/index';
import { EMBLEM_MAP } from '../data/emblem-map';
import { renderEmblem, MOTIFS } from './motifs';
import { civColor } from '../src/render/palette';

const OUT_DIR = join(process.cwd(), 'public', 'media', 'emblems');

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const missing: string[] = [];
  const regionCounts = new Map<string, number>();
  let written = 0;

  for (const civ of allCivilizations) {
    const n = regionCounts.get(civ.region) ?? 0;
    regionCounts.set(civ.region, n + 1);

    const motif = EMBLEM_MAP[civ.id];
    if (!motif || !(motif in MOTIFS)) {
      missing.push(civ.id);
      continue;
    }

    const svg = renderEmblem(motif, civColor(civ.region, n));
    await writeFile(join(OUT_DIR, `${civ.id}.svg`), svg);
    written++;
  }

  process.stdout.write(`Wrote ${written} emblems to ${OUT_DIR}\n`);
  if (missing.length > 0) {
    // A civilization with no motif would render an empty badge, so fail loudly.
    process.stderr.write(`\nERROR: no motif assigned for: ${missing.join(', ')}\n`);
    process.exit(1);
  }
  process.stdout.write(`Motifs in use: ${new Set(Object.values(EMBLEM_MAP)).size} of ${Object.keys(MOTIFS).length}\n`);
}

main().catch((err) => { console.error(err); process.exit(1); });
