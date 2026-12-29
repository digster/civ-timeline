/** Egypt and the Nile corridor. Territories are narrow N-S ribbons: the Nile
 *  valley is a thread of green through desert, and drawing Egypt as a fat blob
 *  would badly misrepresent how this civilization actually occupied space. */
import type { CivSource } from '../types';
import { growing, outlines } from '../geometry';

export const egyptNile: CivSource[] = [
  {
    id: 'egypt-old', name: 'Old Kingdom Egypt', region: 'egypt-nile', start: -2686, end: -2181,
    summary: 'The Pyramid Age. A centralised god-king state marshalled enormous labour to build at Giza, then fragmented as drought and provincial governors eroded royal power.',
    territory: growing(31.5, 26.5, [
      { year: -2686, rx: 1.4, ry: 4.5 },
      { year: -2500, rx: 1.8, ry: 6.0 },
      { year: -2181, rx: 1.5, ry: 5.0 },
    ], { seed: 131, irregularity: 0.18 }),
  },
  {
    id: 'egypt-middle', name: 'Middle Kingdom Egypt', region: 'egypt-nile', start: -2055, end: -1650,
    summary: 'Egypt reunified under Theban kings. A classical age of literature and administration, pushing south into Nubia and fortifying the second cataract.',
    territory: growing(31.8, 25.5, [
      { year: -2055, rx: 1.5, ry: 5.0 },
      { year: -1900, rx: 1.9, ry: 6.8 },
      { year: -1650, rx: 1.6, ry: 5.4 },
    ], { seed: 141, irregularity: 0.18 }),
  },
  {
    id: 'egypt-new', name: 'New Kingdom Egypt', region: 'egypt-nile', start: -1550, end: -1069,
    summary: 'Imperial Egypt at its height under Hatshepsut, Akhenaten and Ramesses II — an empire reaching into Syria, and the age of the Valley of the Kings.',
    territory: growing(32.5, 25.0, [
      { year: -1550, rx: 1.8, ry: 5.5 },
      { year: -1450, rx: 3.2, ry: 8.5 },
      { year: -1250, rx: 3.4, ry: 9.0 },
      { year: -1069, rx: 2.0, ry: 6.0 },
    ], { seed: 151, irregularity: 0.2, rotate: -8 }),
  },
  {
    id: 'kush', name: 'Kingdom of Kush', region: 'egypt-nile', start: -1070, end: 350,
    summary: 'A Nubian power that conquered Egypt outright as its 25th Dynasty, then ruled for a thousand years from Napata and Meroë, building more pyramids than Egypt itself.',
    territory: growing(32.5, 18.5, [
      { year: -1070, rx: 2.0, ry: 4.0 },
      { year: -730, rx: 3.0, ry: 9.5 },
      { year: -300, rx: 2.6, ry: 5.5 },
      { year: 350, rx: 2.0, ry: 4.0 },
    ], { seed: 161, irregularity: 0.22 }),
  },
  {
    id: 'ptolemaic', name: 'Ptolemaic Egypt', region: 'egypt-nile', start: -305, end: -30,
    summary: 'Alexander’s general Ptolemy founded a Greek dynasty on the Nile. Alexandria became the intellectual capital of the Mediterranean; Cleopatra VII was its last ruler.',
    territory: growing(30.5, 27.0, [
      { year: -305, rx: 2.4, ry: 6.0 },
      { year: -250, rx: 3.2, ry: 7.5 },
      { year: -30, rx: 2.4, ry: 6.0 },
    ], { seed: 171, irregularity: 0.2 }),
  },
  {
    id: 'aksum', name: 'Kingdom of Aksum', region: 'egypt-nile', start: -100, end: 940,
    summary: 'An Ethiopian trading power on the Red Sea that minted its own coinage, raised giant carved stelae, and became one of the earliest states to adopt Christianity.',
    territory: growing(38.8, 14.2, [
      { year: -100, rx: 2.0, ry: 1.8 },
      { year: 350, rx: 4.5, ry: 3.6 },
      { year: 600, rx: 3.6, ry: 3.0 },
      { year: 940, rx: 2.2, ry: 2.0 },
    ], { seed: 181, rotate: 20 }),
  },
  {
    id: 'egypt-late', name: 'Late Egypt', region: 'egypt-nile', start: -1069, end: -332,
    summary: 'Divided and reunited under Libyan, Nubian and Egyptian kings, conquered by Assyria and twice by Persia, it went on building temples in the old style until Alexander arrived in 332 BCE.',
    territory: outlines(
      [-1069, 31.2, 27.6, 1.6, 4.4], [-650, 31.2, 27.2, 2.0, 5.4], [-332, 31.2, 27.4, 1.8, 5.0],
    ),
  },
];
