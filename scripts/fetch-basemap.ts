/**
 * Vendors the Natural Earth land basemap into public/basemap/.
 *
 * We commit the result rather than depending on `world-atlas` at runtime so the
 * built site is fully self-contained (a hard requirement for static Pages
 * hosting with no network calls at load time).
 *
 * Source: world-atlas 2.0.2 — pre-built TopoJSON from Natural Earth, which is
 * public domain. We take `land-50m` (~533 KB): coastline silhouettes only, no
 * modern country borders, which is the historically correct basemap for a map
 * spanning 3500 BCE to today.
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const OUT_DIR = join(process.cwd(), 'public', 'basemap');
const URL_LAND = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-50m.json';

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  process.stdout.write(`Fetching ${URL_LAND}\n`);

  const res = await fetch(URL_LAND);
  if (!res.ok) throw new Error(`Basemap fetch failed: ${res.status} ${res.statusText}`);

  const topology = await res.json();
  if (topology?.type !== 'Topology' || !topology?.objects?.land) {
    throw new Error('Unexpected payload: not a TopoJSON topology with a `land` object');
  }

  // Re-serialise without whitespace; the CDN copy is already minified but this
  // makes the committed file's formatting deterministic across sources.
  const out = join(OUT_DIR, 'land-50m.json');
  const json = JSON.stringify(topology);
  await writeFile(out, json);
  process.stdout.write(`Wrote ${out} (${(json.length / 1024).toFixed(1)} KB)\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
