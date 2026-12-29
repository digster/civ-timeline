/** Mesopotamia, Anatolia, the Levant and the Iranian plateau. */
import type { CivSource } from '../types';
import { blob, growing, kf, outlines } from '../geometry';

export const nearEast: CivSource[] = [
  {
    id: 'sumer', name: 'Sumer', region: 'near-east', start: -3500, end: -1900,
    summary: 'The first urban civilization, in the marshy south of Mesopotamia. Sumerians invented cuneiform writing, the earliest known law codes, and the city-state itself.',
    territory: growing(45.8, 31.2, [
      { year: -3500, rx: 1.6, ry: 1.2 },
      { year: -2900, rx: 2.6, ry: 1.9 },
      { year: -2350, rx: 3.2, ry: 2.3 },
      { year: -1900, rx: 2.0, ry: 1.5 },
    ], { seed: 11, rotate: 20 }),
  },
  {
    id: 'akkad', name: 'Akkadian Empire', region: 'near-east', start: -2334, end: -2154,
    summary: 'Sargon of Akkad welded the Sumerian city-states into what is often called the world’s first empire, ruling from the Persian Gulf to the Mediterranean.',
    territory: growing(44.5, 33.0, [
      { year: -2334, rx: 3.0, ry: 2.4 },
      { year: -2250, rx: 6.5, ry: 4.2 },
      { year: -2154, rx: 4.0, ry: 3.0 },
    ], { seed: 21, rotate: 35 }),
  },
  {
    id: 'elam', name: 'Elam', region: 'near-east', start: -2700, end: -540,
    summary: 'A long-lived civilization of the Iranian southwest, centred on Susa, with its own language and script. Elam alternately fought and absorbed Mesopotamian power for two millennia.',
    territory: growing(49.5, 31.0, [
      { year: -2700, rx: 2.4, ry: 2.0 },
      { year: -1200, rx: 4.2, ry: 3.2 },
      { year: -640, rx: 3.0, ry: 2.4 },
      { year: -540, rx: 2.0, ry: 1.6 },
    ], { seed: 31, rotate: 10 }),
  },
  {
    id: 'babylon-old', name: 'Old Babylonian Empire', region: 'near-east', start: -1894, end: -1595,
    summary: 'Hammurabi’s Babylon unified Mesopotamia and produced the most famous law code of the ancient world, carved on a basalt stele for all to read.',
    territory: growing(44.4, 32.6, [
      { year: -1894, rx: 2.2, ry: 1.8 },
      { year: -1750, rx: 5.4, ry: 3.6 },
      { year: -1595, rx: 3.2, ry: 2.4 },
    ], { seed: 41, rotate: 25 }),
  },
  {
    id: 'hittites', name: 'Hittite Empire', region: 'near-east', start: -1650, end: -1178,
    summary: 'An Anatolian power that rivalled Egypt, fought it to a draw at Kadesh, and signed the earliest surviving peace treaty. Early adopters of iron.',
    territory: growing(34.0, 39.2, [
      { year: -1650, rx: 3.4, ry: 2.4 },
      { year: -1350, rx: 7.0, ry: 4.0 },
      { year: -1178, rx: 4.5, ry: 2.8 },
    ], { seed: 51, rotate: -10 }),
  },
  {
    id: 'phoenicia', name: 'Phoenicia', region: 'near-east', start: -1500, end: -330,
    summary: 'Maritime traders of the Levantine coast whose alphabet is the ancestor of Greek, Latin and most scripts written today. Their colonies ringed the Mediterranean.',
    territory: growing(35.7, 34.0, [
      { year: -1500, rx: 0.9, ry: 2.0 },
      { year: -900, rx: 1.1, ry: 2.8 },
      { year: -330, rx: 0.9, ry: 2.0 },
    ], { seed: 61, rotate: -14, irregularity: 0.2 }),
  },
  {
    id: 'assyria', name: 'Neo-Assyrian Empire', region: 'near-east', start: -911, end: -609,
    summary: 'A ruthlessly efficient military state that built the largest empire the world had yet seen, with a standing army, siege engineering and mass deportation as policy.',
    territory: growing(43.2, 35.5, [
      { year: -911, rx: 3.0, ry: 2.4 },
      { year: -700, rx: 8.5, ry: 5.0 },
      { year: -650, rx: 10.0, ry: 5.6 },
      { year: -609, rx: 4.0, ry: 2.8 },
    ], { seed: 71, rotate: 20 }),
  },
  {
    id: 'urartu', name: 'Urartu', region: 'near-east', start: -860, end: -590,
    summary: 'A highland kingdom around Lake Van, famed for fortress architecture and metalwork, and Assyria’s most persistent northern rival.',
    territory: growing(44.0, 39.0, [
      { year: -860, rx: 2.4, ry: 1.8 },
      { year: -750, rx: 4.4, ry: 2.8 },
      { year: -590, rx: 2.2, ry: 1.6 },
    ], { seed: 81, rotate: -5 }),
  },
  {
    id: 'babylon-neo', name: 'Neo-Babylonian Empire', region: 'near-east', start: -626, end: -539,
    summary: 'Nebuchadnezzar II’s Babylon rebuilt the city with the Ishtar Gate and ziggurat, destroyed Jerusalem’s temple, and fell to Cyrus in a single night.',
    territory: growing(44.2, 32.8, [
      { year: -626, rx: 3.0, ry: 2.2 },
      { year: -570, rx: 7.0, ry: 4.4 },
      { year: -539, rx: 5.0, ry: 3.2 },
    ], { seed: 91, rotate: 28 }),
  },
  {
    id: 'achaemenid', name: 'Achaemenid Persia', region: 'near-east', start: -550, end: -330,
    summary: 'The first true world empire, stretching from the Indus to the Aegean. It governed by tolerance and satrapies, and built the Royal Road to hold it all together.',
    territory: [
      kf(-550, blob(52.0, 32.0, 5.0, 4.0, { seed: 101 })),
      kf(-500, blob(52.0, 33.0, 18.0, 8.5, { seed: 101 })),
      kf(-400, blob(52.0, 33.0, 19.0, 9.0, { seed: 101 })),
      kf(-330, blob(53.0, 32.0, 12.0, 6.0, { seed: 101 })),
    ],
  },
  {
    id: 'parthia', name: 'Parthian Empire', region: 'near-east', start: -247, end: 224,
    summary: 'Horse archers who checked Rome’s eastern expansion for three centuries and controlled the middle stretch of the Silk Road.',
    territory: growing(54.0, 33.5, [
      { year: -247, rx: 4.0, ry: 3.0 },
      { year: -100, rx: 13.0, ry: 6.5 },
      { year: 100, rx: 14.0, ry: 7.0 },
      { year: 224, rx: 9.0, ry: 5.0 },
    ], { seed: 111, rotate: 8 }),
  },
  {
    id: 'sasanian', name: 'Sasanian Empire', region: 'near-east', start: 224, end: 651,
    summary: 'The last pre-Islamic Persian empire and Rome’s great rival. Zoroastrian, centrally administered, and exhausted by its final war with Byzantium.',
    territory: growing(52.0, 33.0, [
      { year: 224, rx: 8.0, ry: 5.0 },
      { year: 400, rx: 14.5, ry: 7.5 },
      { year: 620, rx: 17.0, ry: 8.5 },
      { year: 651, rx: 8.0, ry: 5.0 },
    ], { seed: 121, rotate: 8 }),
  },
  {
    id: 'saba', name: 'Saba & Himyar', region: 'near-east', start: -1000, end: 525,
    summary: 'The incense kingdoms of southern Arabia, grown rich on frankincense and myrrh and fed by the great Marib dam. The last of them, Himyar, fell to Aksum around 525.',
    territory: outlines(
      [-1000, 45, 15.5, 1.8, 1.4], [-300, 45.8, 15.6, 3.4, 2.0], [350, 46, 16.0, 5.2, 3.0],
      [525, 45, 15.0, 3.0, 2.0],
    ),
  },
  {
    id: 'israel-judah', name: 'Israel & Judah', region: 'near-east', start: -1000, end: -586,
    summary: 'Two small highland kingdoms whose scriptures shaped three world religions. Assyria destroyed Israel in 722 BCE; Babylon took Jerusalem and burned its temple in 586.',
    territory: outlines(
      [-1000, 35.2, 31.8, 0.7, 1.0], [-900, 35.3, 32.0, 0.8, 1.5], [-722, 35.3, 32.0, 0.8, 1.4],
      [-700, 35.0, 31.5, 0.6, 0.7],
    ),
  },
  {
    id: 'babylonia', name: 'Middle Babylonia', region: 'near-east', start: -1570, end: -729,
    summary: 'Kassite kings from the Zagros mountains ruled Babylon for longer than any other dynasty. It remained the Near East’s centre of learning under their successors, until Assyria took it in 729 BCE.',
    territory: outlines(
      [-1570, 44.6, 32.6, 2.6, 1.8], [-1350, 44.8, 32.6, 3.8, 2.4], [-1155, 44.6, 32.8, 3.2, 2.2],
      [-729, 44.6, 32.8, 3.0, 2.1],
    ),
  },
];
