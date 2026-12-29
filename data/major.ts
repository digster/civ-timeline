/**
 * Which civilizations the "Major only" filter keeps.
 *
 * "Major" is a judgement, so it is written down here as three grounds, any one of
 * which is enough, rather than left as an unexplained tick on each entry:
 *
 *   1. SIZE. At its height it held at least 3 million km², about as much as India
 *      today. `tests/major.test.ts` measures this from the outlines on the map, so
 *      the list can neither omit a giant nor smuggle in a dwarf.
 *   2. TODAY. It is on the map now with at least 1% of the world's people or 2% of
 *      its land (World Bank figures for 2024 and 2022).
 *   3. INFLUENCE. It mattered far beyond its size. This one cannot be measured, so
 *      each entry has to say why it is here.
 *
 * The verdict is on a civilization as a whole. Portugal and Britain stay in view
 * from their beginnings to the present, though they were great for only part of it.
 */

/** Square kilometres, in millions, that make a great power. */
export const GREAT_POWER_AREA = 3;

/** 1. Great powers by size, by region and age. */
export const GREAT_POWERS = [
  'achaemenid', 'parthia', 'sasanian',
  'macedon', 'rome-republic', 'rome-empire', 'byzantine',
  'britain-empire', 'france-empire', 'portugal-empire', 'spain-empire', 'russia',
  'germany', 'italy',
  'rashidun', 'umayyad', 'abbasid', 'fatimid', 'seljuk', 'khwarazm', 'ottoman', 'safavid',
  'maurya', 'delhi-sultanate', 'mughal', 'india',
  'han', 'three-kingdoms', 'northern-southern', 'sui', 'tang', 'yuan', 'ming', 'qing', 'china',
  'scythians', 'xiongnu', 'gokturk', 'mongol', 'golden-horde', 'timurid',
  'songhai', 'inca',
  'united-states', 'canada', 'mexico', 'brazil', 'australia',
];

/** 2. Countries that count for much today, largest first. */
export const MAJOR_TODAY = {
  /** At least 1% of the world's people. */
  population: [
    'india', 'china', 'united-states', 'indonesia', 'pakistan', 'nigeria', 'brazil',
    'bangladesh', 'russia', 'ethiopia', 'mexico', 'japan', 'egypt', 'philippines',
    'dr-congo', 'vietnam', 'iran', 'turkey', 'germany',
  ],
  /** At least 2% of its land. */
  land: [
    'russia', 'china', 'united-states', 'canada', 'brazil', 'australia', 'india',
    'argentina', 'kazakhstan',
  ],
};

/** 3. Civilizations that mattered beyond their size, and why. */
export const INFLUENTIAL: Record<string, string> = {
  // Near East and the Nile
  sumer: 'the first cities and the first writing',
  akkad: 'often called the first empire',
  'babylon-old': 'the laws of Hammurabi',
  hittites: 'a great power of the Bronze Age, the equal of Egypt',
  phoenicia: 'the alphabet from which most others descend',
  'israel-judah': 'the Hebrew Bible, at the root of three world religions',
  assyria: 'the largest empire before Persia',
  'babylon-neo': 'Babylon at its height, and its astronomy',
  'egypt-old': 'the first great kingdom, and its pyramids',
  'egypt-middle': 'the classical age of Egyptian art and literature',
  'egypt-new': 'Egypt at its height, from Hatshepsut to Ramesses',
  kush: 'the rival of Egypt, and for a time its ruler',
  ptolemaic: 'Alexandria, the centre of Greek learning',
  aksum: 'counted in its day among the four great powers of the world',

  // Europe and the Mediterranean
  minoan: 'the first palaces of Europe',
  mycenaean: 'the first writing in Greek, and the world Homer looked back on',
  greece: 'philosophy, democracy and the theatre',
  celts: 'one family of languages and art from Ireland to Anatolia',
  carthage: 'the great rival of Rome',
  carolingian: 'reunited most of western Europe',
  norse: 'raiders, traders and settlers from Vinland to the Caspian',
  'kievan-rus': 'the shared origin of Russia, Ukraine and Belarus',
  hre: 'the centre of Europe for over eight centuries',
  venice: 'the hinge of trade between Europe and the East',
  'al-andalus': 'a bridge of learning between the Islamic world and Europe',
  poland: 'one of the largest states of early modern Europe',
  'dutch-republic': 'a trading empire on every ocean',
  'austria-hungary': 'one of the five great powers of Europe until 1918',
  prussia: 'one of the five great powers of Europe, and the maker of Germany',

  // Islamic world and South Asia
  mamluk: 'halted the Mongols and held Egypt, Syria and the holy cities',
  indus: 'one of the first urban civilizations',
  vedic: 'the Vedas, at the root of Hinduism',
  kushan: 'carried Buddhism onto the Silk Road',
  gupta: 'the classical age of Indian science and literature',
  chola: 'the great sea power of the Indian Ocean',
  vijayanagara: 'the great power of southern India for two centuries',
  maratha: 'the last great power of India before British rule',

  // East and Southeast Asia
  shang: 'the first Chinese writing',
  zhou: 'the age of Confucius and the Chinese classics',
  qin: 'the first emperor, and the first unified China',
  song: 'printing, paper money and gunpowder',
  korea: 'nearly two thousand years of statehood, and an alphabet of its own',
  'tibet-empire': 'the rival of Tang China for the heart of Asia',
  srivijaya: 'held the straits between India and China',
  khmer: 'Angkor, among the largest cities of the medieval world',
  majapahit: 'the greatest empire of island Southeast Asia',

  // Africa
  'ghana-empire': 'the first of the gold empires of West Africa',
  'swahili-coast': 'joined Africa to the trade of the Indian Ocean',
  'great-zimbabwe': 'the greatest medieval city of southern Africa',
  'mali-empire': 'the gold of Mansa Musa and the scholars of Timbuktu',

  // The Americas and Oceania
  olmec: 'the first great civilization of Mesoamerica',
  chavin: 'the first great style of the Andes',
  maya: 'the writing and astronomy of the ancient Americas',
  teotihuacan: 'one of the largest cities of the ancient world',
  wari: 'often called the first empire of the Andes',
  cahokia: 'the largest city north of Mexico in its time',
  aztec: 'the great power of Mexico when Europe arrived',
  'aboriginal-australia': 'among the oldest continuous cultures on earth',
  polynesia: 'settled the largest ocean on earth',
};

/** Larger than a great power on the map, yet left out, and why. */
export const LARGE_BUT_MINOR: Record<string, string> = {
  denmark: 'nearly all of its area is the ice of Greenland',
};

export const MAJOR: ReadonlySet<string> = new Set([
  ...GREAT_POWERS, ...MAJOR_TODAY.population, ...MAJOR_TODAY.land, ...Object.keys(INFLUENTIAL),
]);
