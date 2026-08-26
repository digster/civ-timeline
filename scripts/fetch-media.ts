/**
 * Downloads the PINNED Commons files and processes them into circular badges.
 *
 * Reads data/media.pinned.json only — never the proposal. Pinning is what makes
 * the build reproducible: Commons files are routinely renamed, replaced with
 * different revisions, or deleted outright, and an unpinned pipeline would
 * silently swap the artwork under you.
 *
 * Each file is:
 *   - re-verified against the live licence metadata (a file's licence can be
 *     corrected after we pin it; if it is no longer PD we refuse it)
 *   - centre-cropped square and resized to 256x256
 *   - masked to a circle and written as WebP
 *
 * Any civilization without a usable photo keeps its SVG emblem, so a failure
 * here degrades gracefully instead of leaving a blank badge.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, 'public', 'media');
const PINNED = join(ROOT, 'data', 'media.pinned.json');
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'civ-timeline/0.1 (static educational map; contact via repo)';
const SIZE = 256;

const PD_LICENCES = /^(pd|cc-zero|cc0)/i;

interface PinnedEntry {
  civId: string;
  title: string;
  license: string;
  licenseName: string;
  artist: string;
  sourceUrl: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchWithBackoff(url: string | URL, attempts = 5): Promise<Response> {
  let delay = 1200;
  for (let i = 0; i < attempts; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.ok) return res;
    if (res.status !== 429 && res.status < 500) {
      throw new Error(`HTTP ${res.status}`);
    }
    const retryAfter = Number(res.headers.get('retry-after'));
    await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : delay);
    delay *= 2;
  }
  throw new Error(`rate limited after ${attempts} attempts`);
}

/** Re-check the live licence and get a right-sized thumbnail URL. */
async function resolve(title: string): Promise<{ url: string; license: string } | null> {
  const url = new URL(API);
  url.search = new URLSearchParams({
    action: 'query', format: 'json', titles: title,
    prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: String(SIZE * 2),
  }).toString();

  const res = await fetchWithBackoff(url);
  const data = await res.json() as any;
  const page = Object.values<any>(data?.query?.pages ?? {})[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) return null;
  const license = ii.extmetadata?.License?.value ?? '';
  return { url: ii.thumburl ?? ii.url, license };
}

/** Circular mask as an SVG buffer, composited to clip the square thumbnail. */
function circleMask(size: number): Buffer {
  return Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
  );
}

async function main() {
  if (!existsSync(PINNED)) {
    process.stdout.write('No data/media.pinned.json — every civilization will use its SVG emblem.\n');
    return;
  }

  const pinned = JSON.parse(await readFile(PINNED, 'utf8')) as PinnedEntry[];
  await mkdir(OUT_DIR, { recursive: true });

  // Commons rate-limits hard, so a full run can take many minutes and may be
  // interrupted. Skip files already on disk so re-running resumes instead of
  // starting over. Pass --force to re-download everything.
  const force = process.argv.includes('--force');

  let ok = 0;
  let skipped = 0;
  const rejected: string[] = [];

  for (const entry of pinned) {
    const outFile = join(OUT_DIR, `${entry.civId}.webp`);
    if (!force && existsSync(outFile)) {
      skipped++;
      ok++;
      continue;
    }
    try {
      const resolved = await resolve(entry.title);
      if (!resolved) {
        rejected.push(`${entry.civId}: "${entry.title}" no longer exists on Commons`);
        continue;
      }
      // Licences do get corrected after the fact. Refuse anything that is no
      // longer public domain rather than trusting the pinned record.
      if (!PD_LICENCES.test(resolved.license)) {
        rejected.push(`${entry.civId}: licence changed to "${resolved.license}" — refusing`);
        continue;
      }

      const imgRes = await fetchWithBackoff(resolved.url);
      const buf = Buffer.from(await imgRes.arrayBuffer());

      await sharp(buf)
        .resize(SIZE, SIZE, { fit: 'cover', position: 'attention' })
        .composite([{ input: circleMask(SIZE), blend: 'dest-in' }])
        .webp({ quality: 82 })
        .toFile(outFile);

      ok++;
      process.stdout.write(`  ok  ${entry.civId}\n`);
      await sleep(400);
    } catch (err) {
      rejected.push(`${entry.civId}: ${(err as Error).message}`);
    }
  }

  process.stdout.write(
    `\n${ok}/${pinned.length} images available in ${OUT_DIR}` +
    `${skipped > 0 ? ` (${skipped} already present, skipped)` : ''}\n`,
  );
  if (rejected.length > 0) {
    process.stdout.write(`\nSkipped (these keep their SVG emblem):\n`);
    for (const r of rejected) process.stdout.write(`  - ${r}\n`);
  }
  process.stdout.write('\nRun `npm run data:build` to bake the credits into the dataset.\n');
}

main().catch((e) => { console.error(e); process.exit(1); });
