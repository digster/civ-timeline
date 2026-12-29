/**
 * Proposes public-domain Wikimedia Commons images for each civilization.
 *
 * AUTHORING AID ONLY — its output is reviewed by a human and pinned into
 * data/media.pinned.json. It never writes the manifest itself, for two reasons:
 *
 *   1. The licence filter is reliable; the SUBJECT filter is not. A search for
 *      "Moai" returns a PD-licensed photo of a *Lego* moai. Licence metadata
 *      cannot tell you the picture is wrong.
 *   2. Commons files get renamed, replaced and deleted. Pinning exact titles
 *      keeps builds reproducible.
 *
 * Usage: npm run media:find [civId ...]
 */
import { MEDIA_QUERIES } from '../data/media-queries';
import { allCivilizations } from '../data/index';

const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'civ-timeline/0.1 (static educational map; contact via repo)';

/** Licences we accept. Anything CC-BY / CC-BY-SA is rejected: attribution-only
 *  reuse is fine legally but adds obligations we do not want to carry here. */
const PD_LICENCES = /^(pd|cc-zero|cc0)/i;

export interface Candidate {
  title: string;
  license: string;
  licenseName: string;
  artist: string;
  sourceUrl: string;
  thumbUrl: string;
  width: number;
  height: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Commons rate-limits anonymous clients aggressively. Retry 429/5xx with
 * exponential backoff rather than dropping the civilization on the floor --
 * a transient limit must not silently become "no image exists".
 *
 * A busy search cluster is easy to miss: it answers 200 OK with an `error` in
 * the body and no results, which looks just like finding nothing.
 */
async function queryWithBackoff(url: URL, attempts = 6): Promise<any> {
  let delay = 2500;
  for (let i = 0; i < attempts; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.ok) {
      const data = await res.json() as any;
      if (!data?.error) return data;
      if (!/busy|limit|lag|unavailable/i.test(data.error.code)) {
        throw new Error(`Commons search failed: ${data.error.code}`);
      }
    } else if (res.status !== 429 && res.status < 500) {
      throw new Error(`Commons search failed: ${res.status}`);
    }
    const retryAfter = Number(res.headers.get('retry-after'));
    await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : delay);
    delay *= 2;
  }
  throw new Error(`Commons search failed after ${attempts} attempts (busy or rate limited)`);
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };

/**
 * Commons returns credits as HTML. Entities are decoded as well as tags removed,
 * because the page escapes text itself: a stored "&amp;" would be shown as such.
 */
function stripHtml(s: string): string {
  return s
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (whole, name: string) => ENTITIES[name] ?? whole)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

/** Commons' own search filter for "CC0 or public domain". */
const FREE_ONLY = 'haswbstatement:P275=Q6938433|P6216=Q19652';

/**
 * Public-domain candidates for a query, best match first.
 *
 * Most of Commons is CC-BY-SA, so a plain search often has nothing usable in its
 * first pages. Then ask again for free files only. That is not the first choice
 * because it relies on structured data, which many older files lack.
 */
export async function search(query: string): Promise<Candidate[]> {
  const plain = await searchOnce(query, 40);
  return plain.length > 0 ? plain : searchOnce(`${query} ${FREE_ONLY}`, 40);
}

async function searchOnce(query: string, limit: number): Promise<Candidate[]> {
  const url = new URL(API);
  url.search = new URLSearchParams({
    action: 'query', format: 'json',
    generator: 'search', gsrsearch: query, gsrnamespace: '6',
    gsrlimit: String(limit),
    prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '600',
  }).toString();

  const data = await queryWithBackoff(url);
  const pages = data?.query?.pages ?? {};

  const out: Candidate[] = [];
  // The API keys results by page id. Without this sort the "first" result is the
  // oldest upload rather than the best match.
  const ranked = Object.values<any>(pages).sort((a, b) => a.index - b.index);
  for (const page of ranked) {
    const ii = page.imageinfo?.[0];
    if (!ii) continue;
    const em = ii.extmetadata ?? {};
    const license = em.License?.value ?? '';
    if (!PD_LICENCES.test(license)) continue;
    // Skip tiny or extreme-aspect files; they crop badly to a circular badge.
    if (ii.width < 300 || ii.height < 300) continue;
    const ratio = ii.width / ii.height;
    if (ratio > 3 || ratio < 0.33) continue;

    out.push({
      title: page.title,
      license,
      licenseName: stripHtml(em.LicenseShortName?.value ?? license),
      artist: stripHtml(em.Artist?.value ?? 'Unknown'),
      sourceUrl: ii.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
      thumbUrl: ii.thumburl ?? ii.url,
      width: ii.width, height: ii.height,
    });
  }
  return out;
}

async function main() {
  const only = process.argv.slice(2);
  const ids = allCivilizations
    .map((c) => c.id)
    .filter((id) => only.length === 0 || only.includes(id));

  const proposal: Record<string, Candidate | null> = {};

  for (const id of ids) {
    const query = MEDIA_QUERIES[id];
    if (!query) {
      process.stdout.write(`${id.padEnd(22)} NO QUERY\n`);
      proposal[id] = null;
      continue;
    }
    try {
      const results = await search(query);
      proposal[id] = results[0] ?? null;
      const label = results[0]
        ? `${results[0].license.padEnd(12)} ${results[0].title.replace(/^File:/, '').slice(0, 62)}`
        : 'NO PD RESULT';
      process.stdout.write(`${id.padEnd(22)} ${label}\n`);
      // Be polite to the Commons API; anonymous limits are tight.
      await sleep(700);
    } catch (err) {
      process.stdout.write(`${id.padEnd(22)} ERROR ${(err as Error).message}\n`);
      proposal[id] = null;
    }
  }

  const found = Object.values(proposal).filter(Boolean).length;
  process.stdout.write(`\n${found}/${ids.length} civilizations have a public-domain candidate.\n`);
  process.stdout.write('Review the titles above, then pin the good ones into data/media.pinned.json.\n');

  // Emit a machine-readable proposal for the pinning step.
  const { writeFile } = await import('node:fs/promises');
  await writeFile('data/media.proposed.json', JSON.stringify(proposal, null, 2));
  process.stdout.write('Wrote data/media.proposed.json\n');
}

main().catch((e) => { console.error(e); process.exit(1); });
