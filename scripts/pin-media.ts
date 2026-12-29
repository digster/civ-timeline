/**
 * Turns the raw Commons proposal into the curated, pinned manifest.
 *
 * The licence filter in find-media.ts is reliable. The SUBJECT is not: a valid
 * public-domain licence says nothing about whether the picture shows what we
 * asked for. This pass applies two kinds of rejection:
 *
 *   1. STRUCTURAL — mechanical rules that catch whole classes of bad result:
 *      scanned books (.djvu/.pdf, "Volume N", Internet Archive ids) are text,
 *      not artifacts, and crop to unreadable grey rectangles.
 *
 *   2. SUBJECT — an explicit, reasoned list of results that passed every
 *      automated check while showing the wrong thing entirely. These are real
 *      observed failures, kept here with their reasons so the curation is
 *      reviewable and survives a re-run.
 *
 * Anything rejected simply keeps its SVG emblem.
 */
import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = process.cwd();
const PROPOSED = join(ROOT, 'data', 'media.proposed.json');
const PINNED = join(ROOT, 'data', 'media.pinned.json');

/** Scanned books and documents: text pages, not artifacts. */
const STRUCTURAL_REJECT = [
  /\.(pdf|djvu|ogv|webm|svg)$/i,
  /\bVol(ume)?[\s.]*[IVXLC0-9]/i,
  /\(IA[\s_]/i,
  /^File:Map[\s.]/i,
  /\bMap of\b/i,
];

/**
 * Results that were correctly licensed but showed the wrong subject.
 * Each entry records what the search actually returned.
 */
const SUBJECT_REJECT: Record<string, string> = {
  akkad: 'returned a general political-history book plate, not an Akkadian artifact',
  phoenicia: 'returned a scanned art-history volume',
  'egypt-old': 'returned "Mary Jesus.jpg" — unrelated religious art',
  greece: 'returned a scanned classical dictionary',
  'rome-empire': 'returned a scanned classical dictionary',
  'kievan-rus': 'returned a scanned book about Russia',
  'spain-empire': 'returned a scanned history of the Armada',
  'britain-empire': 'returned a scanned imperial history volume',
  abbasid: 'returned a History of India volume — wrong region entirely',
  'al-andalus': 'returned a photo of a Madrid beer factory',
  indus: 'returned a Kish (Mesopotamia) excavation photo — wrong civilization',
  parthia: 'returned "Mainz0219.jpg", subject unverifiable from metadata',
  maratha: 'returned a colonial landscape print, not a Maratha subject',
  song: 'returned a Qing-era landscape by the painter Song Nian — matched the artist name, not the dynasty',
  ming: 'returned an unrelated scanned document',
  mongol: 'returned a portrait of a European friar, not a Mongol subject',
  majapahit: 'returned a scanned Indonesian archaeology journal',
  'ghana-empire': 'returned a US Congressional Research Service report',
  songhai: 'returned a scanned missionary book',
  'kanem-bornu': 'returned a photo of Italian prisoners of war making brooms',
  'great-zimbabwe': 'returned a scanned excavation memoir rather than the ruins',
  maya: 'returned a scanned travelogue',
  cahokia: 'returned a modern survey map, not an artifact or site photo',
  lapita: 'returned a distribution map captioned in Persian',
  polynesia: 'returned a modern US Navy photograph of a canoe-building event',
  'dai-viet': 'returned a Dong Son drum, made about a thousand years before Dai Viet; no better candidate found',
};

/**
 * Chosen by hand where the search kept offering something that looks right and
 * is not. These win over the proposal, so a re-run cannot undo them.
 */
const HAND_PICKED: Record<string, Candidate> = {
  // Search returned an English earthenware jug of 1851 decorated in the Assyrian taste.
  assyria: {
    title: "File:Lamassu - Palace of Sargon II, Khorsabad - Oriental Institute Museum, University of Chicago - DSC07525.JPG",
    license: "cc0",
    licenseName: "CC0",
    artist: "Daderot",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lamassu_-_Palace_of_Sargon_II,_Khorsabad_-_Oriental_Institute_Museum,_University_of_Chicago_-_DSC07525.JPG",
    thumbUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Lamassu_-_Palace_of_Sargon_II%2C_Khorsabad_-_Oriental_Institute_Museum%2C_University_of_Chicago_-_DSC07525.JPG/960px-Lamassu_-_Palace_of_Sargon_II%2C_Khorsabad_-_Oriental_Institute_Museum%2C_University_of_Chicago_-_DSC07525.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    width: 5472,
    height: 3648,
  },
  // Search returned the grave goods of Philip II of Macedon, from Vergina in Greece.
  scythians: {
    title: "File:Pektoral111.JPG",
    license: "pd",
    licenseName: "Public domain",
    artist: "Terminator",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Pektoral111.JPG",
    thumbUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Pektoral111.JPG/960px-Pektoral111.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    width: 1233,
    height: 1176,
  },
};

interface Candidate {
  title: string; license: string; licenseName: string;
  artist: string; sourceUrl: string;
  thumbUrl: string; width: number; height: number;
}

async function main() {
  const proposal = JSON.parse(await readFile(PROPOSED, 'utf8')) as Record<string, Candidate | null>;

  const pinned: Array<Candidate & { civId: string }> = [];
  const skipped: string[] = [];

  for (const [civId, proposed] of Object.entries(proposal)) {
    const candidate = HAND_PICKED[civId] ?? proposed;
    if (!candidate) {
      skipped.push(`${civId}: no public-domain candidate found`);
      continue;
    }
    const subjectReason = SUBJECT_REJECT[civId];
    if (subjectReason) {
      skipped.push(`${civId}: ${subjectReason}`);
      continue;
    }
    const structural = STRUCTURAL_REJECT.find((re) => re.test(candidate.title));
    if (structural) {
      skipped.push(`${civId}: scanned document or map (${candidate.title.replace(/^File:/, '')})`);
      continue;
    }
    pinned.push({ civId, ...candidate });
  }

  await writeFile(PINNED, JSON.stringify(pinned, null, 2) + '\n');

  process.stdout.write(`Pinned ${pinned.length} public-domain images.\n`);
  process.stdout.write(`Skipped ${skipped.length} (these keep their SVG emblem):\n`);
  for (const s of skipped) process.stdout.write(`  - ${s}\n`);
}

main().catch((e) => { console.error(e); process.exit(1); });
