/**
 * Which motif represents each civilization.
 *
 * Hand-assigned rather than generated: a ziggurat for Sumer and a torii for
 * Japan carry real recognition value that a hash-to-motif mapping would throw
 * away. Where a civilization has no single iconic form, the motif reflects what
 * it was known for — scales for the Sahelian gold trade, an anchor for maritime
 * republics, a bow for the steppe.
 */
import type { MotifName } from '../scripts/motifs';

export const EMBLEM_MAP: Record<string, MotifName> = {
  // Near East
  sumer: 'ziggurat', akkad: 'star8', elam: 'bull', 'babylon-old': 'tablet',
  hittites: 'bull', phoenicia: 'amphora', assyria: 'lion', urartu: 'castle',
  'babylon-neo': 'ziggurat', achaemenid: 'wingedSun', parthia: 'bow', sasanian: 'lion',

  // Egypt & Nile
  'egypt-old': 'pyramid', 'egypt-middle': 'ankh', 'egypt-new': 'ankh',
  kush: 'pyramid', ptolemaic: 'column', aksum: 'obelisk',

  // Europe
  minoan: 'bull', mycenaean: 'lion', greece: 'column', etruscan: 'amphora',
  celts: 'spiral', macedon: 'sun', 'rome-republic': 'eagle', 'rome-empire': 'arch',
  byzantine: 'cross', carolingian: 'crown', norse: 'longship', 'kievan-rus': 'cross',
  hre: 'eagle', venice: 'anchor', 'spain-empire': 'ship', 'portugal-empire': 'ship',
  'dutch-republic': 'anchor', 'france-empire': 'crown', 'britain-empire': 'lion',
  russia: 'crown',

  // Islamic world
  rashidun: 'crescent', umayyad: 'crescent', abbasid: 'star8', 'al-andalus': 'arch',
  fatimid: 'star8', seljuk: 'bow', mamluk: 'crescent', ottoman: 'crescent',
  safavid: 'lotus',

  // South Asia
  indus: 'bull', vedic: 'sun', maurya: 'wheel', satavahana: 'stupa',
  gupta: 'lotus', chola: 'elephant', 'delhi-sultanate': 'arch',
  vijayanagara: 'elephant', mughal: 'crescent', maratha: 'crown',

  // East Asia
  shang: 'bull', zhou: 'tablet', qin: 'wall', han: 'dragon', tang: 'pagoda',
  song: 'pagoda', yuan: 'horse', ming: 'wall', qing: 'dragon',
  korea: 'pagoda', japan: 'torii',

  // Steppe
  scythians: 'horse', xiongnu: 'bow', gokturk: 'horse', mongol: 'bow',
  timurid: 'star8',

  // Southeast Asia
  champa: 'stupa', srivijaya: 'ship', khmer: 'lotus', pagan: 'stupa',
  'dai-viet': 'dragon', majapahit: 'lotus', ayutthaya: 'stupa',

  // Africa
  carthage: 'amphora', 'ghana-empire': 'scales', 'mali-empire': 'scales',
  songhai: 'scales', 'kanem-bornu': 'horse', benin: 'crown',
  'swahili-coast': 'ship', 'great-zimbabwe': 'enclosure', kongo: 'cross',
  ethiopia: 'lion', zulu: 'bow',

  // Americas
  olmec: 'jaguar', maya: 'stepPyramid', zapotec: 'stepPyramid',
  teotihuacan: 'stepPyramid', toltec: 'jaguar', aztec: 'sun',
  chavin: 'jaguar', moche: 'sun', nazca: 'condor', tiwanaku: 'terrace',
  wari: 'terrace', inca: 'condor', cahokia: 'terrace', puebloan: 'sun',

  // Oceania
  'aboriginal-australia': 'boomerang', lapita: 'canoe', polynesia: 'canoe',
  'rapa-nui': 'moai', maori: 'spiral',

  // States that fill the long gaps
  babylonia: 'tablet', 'egypt-late': 'obelisk', turkmen: 'horse', nayaks: 'stepPyramid',
  saba: 'palm', 'israel-judah': 'menorah', kushan: 'stupa', tamil: 'lotus',
  sinhalese: 'lion', harsha: 'lotus', pratihara: 'sun', pala: 'wheel',
  'three-kingdoms': 'bow', 'northern-southern': 'wheel', sui: 'wall',
  'jin-jurchen': 'bow', liao: 'horse', huns: 'bow', khazar: 'horse',
  'tibet-empire': 'mountain', tibet: 'wheel', 'golden-horde': 'yurt', bukhara: 'arch',
  samanid: 'star8', ghaznavid: 'arch', khwarazm: 'star8', ayyubid: 'crescent',
  morocco: 'star', afghanistan: 'mountain',
  java: 'stupa', malacca: 'ship', mataram: 'crescent',
  mutapa: 'enclosure', madagascar: 'bull', ashanti: 'scales', sokoto: 'crescent',
  'congo-colony': 'tree', chimu: 'condor', haudenosaunee: 'tree',
  ireland: 'spiral', visigoths: 'crown', 'anglo-saxons': 'longship', franks: 'crown',
  'papal-states': 'cross', scotland: 'castle', denmark: 'anchor', poland: 'eagle',
  sweden: 'crown', hungary: 'crown', castile: 'castle', 'crusader-states': 'cross',
  naples: 'column', prussia: 'eagle',

  cumans: 'bow', avars: 'horse', 'bulgaria-first': 'lion', 'bulgaria-second': 'lion', serbia: 'cross',
  romania: 'bull', 'norway-medieval': 'longship',

  // Modern states
  peru: 'condor', chile: 'mountain', bolivia: 'sun', venezuela: 'star', paraguay: 'lion',
  norway: 'longship', finland: 'tree', 'poland-republic': 'eagle', ukraine: 'sun',
  oman: 'ship', yemen: 'castle', iraq: 'star8', uzbekistan: 'arch', turkmenistan: 'horse',
  malaysia: 'crescent', 'new-zealand': 'southernCross', 'papua-new-guinea': 'spiral',
  mali: 'castle', niger: 'mountain', chad: 'shield', mauritania: 'crescent',
  'burkina-faso': 'star', 'ivory-coast': 'elephant', cameroon: 'lion',
  'central-african-republic': 'tree', 'congo-republic': 'tree',
  'madagascar-republic': 'tree', somalia: 'star', zambia: 'eagle', zimbabwe: 'enclosure',
  botswana: 'drum', angola: 'gem', mozambique: 'ship', namibia: 'sun', 'south-sudan': 'bull',
  'united-states': 'torch', canada: 'mapleLeaf', mexico: 'cactus', brazil: 'jaguar',
  argentina: 'sun', colombia: 'condor',
  germany: 'gear', italy: 'arch', 'austria-hungary': 'eagle',
  turkey: 'crescent', iran: 'lion', 'saudi-arabia': 'palm', libya: 'column',
  algeria: 'crescent', egypt: 'eagle', sudan: 'pyramid',
  india: 'wheel', pakistan: 'crescent', bangladesh: 'lotus',
  indonesia: 'terrace', vietnam: 'lotus', thailand: 'elephant',
  philippines: 'sun', myanmar: 'stupa',
  china: 'star', 'south-korea': 'taegeuk', 'north-korea': 'mountain',
  mongolia: 'yurt', kazakhstan: 'horse',
  nigeria: 'horse', 'south-africa': 'gem', kenya: 'shield', tanzania: 'mountain',
  uganda: 'drum', 'dr-congo': 'tree', australia: 'southernCross',
};
