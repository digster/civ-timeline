/**
 * Historical events, rendered as animations.
 *
 * `seconds` is how long the animation runs on screen at normal speed; the bake
 * step turns it into a span of years for that point on the timeline. Roughly:
 *   3   sharp, decisive moments (a battle, a sack, a founding)
 *   4   campaigns and turning points
 *   5   processes (a religious conversion, a decline)
 *   7   long, slow ones
 *
 * INVARIANT enforced by the loader: every actor must be alive in its `year`.
 * An event outside its actors' lifespans renders as nothing at all, so it is
 * treated as an authoring error rather than silently disappearing.
 */
import type { EventSource } from './types';

export const events: EventSource[] = [
  // ---------- Bronze Age ----------
  { id: 'found-sumer', year: -3400, type: 'founding', seconds: 5, actors: ['sumer'],
    label: 'Uruk grows into the world’s first city; cuneiform writing begins' },
  { id: 'found-indus', year: -2600, type: 'founding', seconds: 5, actors: ['indus'],
    label: 'Mohenjo-daro and Harappa rise as planned cities' },
  { id: 'found-egypt-old', year: -2560, type: 'founding', seconds: 4, actors: ['egypt-old'],
    label: 'The Great Pyramid of Giza is completed' },
  { id: 'akkad-conquers-sumer', year: -2334, type: 'conquest', seconds: 4, actors: ['akkad', 'sumer'],
    label: 'Sargon of Akkad unites the Sumerian city-states into the first empire' },
  { id: 'collapse-akkad', year: -2154, type: 'collapse', seconds: 4, actors: ['akkad'],
    label: 'The Akkadian Empire fragments amid drought and invasion' },
  { id: 'collapse-indus', year: -1900, type: 'collapse', seconds: 7, actors: ['indus'],
    label: 'Indus cities are abandoned as rivers shift and monsoons weaken' },
  { id: 'hammurabi', year: -1754, type: 'founding', seconds: 4, actors: ['babylon-old'],
    label: 'Hammurabi’s law code is carved in stone' },
  { id: 'hittites-sack-babylon', year: -1595, type: 'conquest', seconds: 3, actors: ['hittites', 'babylon-old'],
    label: 'The Hittites sack Babylon, ending the Old Babylonian Empire' },
  { id: 'thera-minoan', year: -1450, type: 'collapse', seconds: 5, actors: ['minoan'],
    label: 'Minoan Crete falls to Mycenaean Greece after the Thera eruption' },
  { id: 'kadesh', year: -1274, type: 'war', seconds: 3, actors: ['egypt-new', 'hittites'],
    label: 'Ramesses II fights the Hittites at Kadesh; the first recorded peace treaty follows' },
  { id: 'bronze-collapse-hittite', year: -1178, type: 'collapse', seconds: 4, actors: ['hittites'],
    label: 'The Bronze Age Collapse: the Hittite Empire disintegrates' },
  { id: 'bronze-collapse-myc', year: -1100, type: 'collapse', seconds: 4, actors: ['mycenaean'],
    label: 'Mycenaean palaces burn; Greece enters a dark age and loses writing' },

  // ---------- Iron Age & Classical ----------
  { id: 'found-carthage', year: -814, type: 'founding', seconds: 4, actors: ['carthage'],
    label: 'Phoenicians found Carthage on the North African coast' },
  { id: 'phoenician-alphabet', year: -800, type: 'conversion', seconds: 7,
    actors: ['phoenicia', 'greece', 'etruscan'],
    label: 'The Phoenician alphabet spreads across the Mediterranean' },
  { id: 'found-rome', year: -509, type: 'founding', seconds: 4, actors: ['rome-republic'],
    label: 'Rome expels its kings and founds the Republic' },
  // The 25th Dynasty conquered Third Intermediate Period Egypt, which postdates
  // `egypt-new`; modelled as a Kushite expansion rather than a mis-dated conquest.
  { id: 'kush-conquers-egypt', year: -727, type: 'founding', seconds: 4, actors: ['kush'],
    label: 'Nubian kings of Kush conquer Egypt and rule as its 25th Dynasty' },
  { id: 'assyria-invades-kush', year: -671, type: 'war', seconds: 3, actors: ['assyria', 'kush'],
    label: 'Assyria drives the Kushites out of Egypt' },
  { id: 'fall-nineveh', year: -612, type: 'conquest', seconds: 3, actors: ['babylon-neo', 'assyria'],
    label: 'Babylon and the Medes destroy Nineveh; Assyria falls' },
  { id: 'cyrus-babylon', year: -539, type: 'conquest', seconds: 3, actors: ['achaemenid', 'babylon-neo'],
    label: 'Cyrus the Great takes Babylon and frees its exiles' },
  { id: 'greco-persian', year: -480, type: 'war', seconds: 3, actors: ['achaemenid', 'greece'],
    label: 'Xerxes invades Greece; defeat at Salamis halts Persian expansion' },
  { id: 'alexander', year: -331, type: 'conquest', seconds: 4, actors: ['macedon', 'achaemenid'],
    label: 'Alexander destroys the Persian Empire at Gaugamela' },
  // The Satavahanas rise ~30 years after Ashoka's edicts, so Maurya is the
  // sole actor; the radiating rings carry the outward spread on their own.
  { id: 'ashoka-buddhism', year: -260, type: 'conversion', seconds: 5,
    actors: ['maurya'],
    label: 'Ashoka renounces war and spreads Buddhism across India and beyond' },
  { id: 'punic-war', year: -218, type: 'war', seconds: 3, actors: ['carthage', 'rome-republic'],
    label: 'Hannibal crosses the Alps to invade Italy' },
  { id: 'fall-carthage', year: -146, type: 'conquest', seconds: 3, actors: ['rome-republic', 'carthage'],
    label: 'Rome razes Carthage, ending the Punic Wars' },
  // Zhou ended in 256 BCE; Qin's unification defeated the Warring States that
  // succeeded it, so this is a founding rather than a conquest of Zhou.
  { id: 'qin-unifies', year: -221, type: 'founding', seconds: 3, actors: ['qin'],
    label: 'Qin Shi Huang unifies China: one script, one currency, one wall' },
  { id: 'silk-road', year: -130, type: 'conversion', seconds: 7,
    actors: ['han', 'parthia', 'xiongnu'],
    label: 'The Silk Road opens, linking China to the Mediterranean world' },
  { id: 'rome-takes-egypt', year: -30, type: 'conquest', seconds: 3, actors: ['rome-republic', 'ptolemaic'],
    label: 'Cleopatra’s death ends Ptolemaic Egypt; Rome absorbs the Nile' },

  // ---------- Late Antiquity ----------
  { id: 'aksum-christian', year: 330, type: 'conversion', seconds: 5, actors: ['aksum'],
    label: 'Aksum adopts Christianity, among the first states in the world to do so' },
  { id: 'rome-christian', year: 380, type: 'conversion', seconds: 5,
    actors: ['rome-empire', 'byzantine'],
    label: 'Christianity becomes the official religion of the Roman Empire' },
  { id: 'fall-rome', year: 476, type: 'collapse', seconds: 5, actors: ['rome-empire'],
    label: 'The last western Roman emperor is deposed' },
  { id: 'justinian', year: 540, type: 'war', seconds: 3, actors: ['byzantine', 'sasanian'],
    label: 'Justinian reconquers the west as plague and Persian war drain the empire' },
  { id: 'teotihuacan-burns', year: 650, type: 'collapse', seconds: 5, actors: ['teotihuacan'],
    label: 'Teotihuacan’s ceremonial centre is burned and the city emptied' },

  // ---------- Islamic expansion & the medieval world ----------
  { id: 'rashidun-sasanian', year: 651, type: 'conquest', seconds: 3, actors: ['rashidun', 'sasanian'],
    label: 'The Arab conquest ends the Sasanian Empire' },
  { id: 'found-andalus', year: 711, type: 'founding', seconds: 4, actors: ['al-andalus'],
    label: 'Muslim armies cross into Iberia and found al-Andalus' },
  { id: 'abbasid-revolution', year: 750, type: 'conquest', seconds: 3, actors: ['abbasid', 'umayyad'],
    label: 'The Abbasid revolution overthrows the Umayyads; the capital moves to Baghdad' },
  { id: 'house-of-wisdom', year: 830, type: 'conversion', seconds: 5, actors: ['abbasid'],
    label: 'Baghdad’s House of Wisdom gathers and extends the learning of three continents' },
  { id: 'viking-raids', year: 793, type: 'war', seconds: 4, actors: ['norse', 'carolingian'],
    label: 'Viking raids begin at Lindisfarne' },
  { id: 'vinland', year: 1000, type: 'migration', seconds: 5, actors: ['norse'],
    label: 'Norse sailors reach Newfoundland, five centuries before Columbus',
    from: [-22.0, 64.0], to: [-56.0, 51.5] },
  { id: 'rus-conversion', year: 988, type: 'conversion', seconds: 5, actors: ['kievan-rus'],
    label: 'Vladimir of Kiev adopts Orthodox Christianity' },
  { id: 'maya-collapse', year: 900, type: 'collapse', seconds: 7, actors: ['maya'],
    label: 'The southern Maya cities are abandoned during prolonged drought' },
  { id: 'polynesian-voyages', year: 1150, type: 'migration', seconds: 7, actors: ['polynesia'],
    label: 'Polynesian navigators settle the last uninhabited islands on earth',
    from: [-150.0, -17.0], to: [175.0, -40.0] },
  { id: 'chola-navy', year: 1025, type: 'war', seconds: 3, actors: ['chola', 'srivijaya'],
    label: 'A Chola naval expedition raids Srivijaya across the Bay of Bengal' },
  { id: 'manzikert', year: 1071, type: 'war', seconds: 3, actors: ['seljuk', 'byzantine'],
    label: 'Seljuk victory at Manzikert opens Anatolia and triggers the Crusades' },
  { id: 'found-mongol', year: 1206, type: 'founding', seconds: 3, actors: ['mongol'],
    label: 'Temüjin is proclaimed Genghis Khan' },
  { id: 'mongol-baghdad', year: 1258, type: 'conquest', seconds: 3, actors: ['mongol', 'abbasid'],
    label: 'The Mongols sack Baghdad, ending the Abbasid Caliphate' },
  { id: 'mongol-song', year: 1279, type: 'conquest', seconds: 3, actors: ['yuan', 'song'],
    label: 'Kublai Khan defeats the Song; all China falls under Mongol rule' },
  { id: 'mongol-rus', year: 1240, type: 'conquest', seconds: 3, actors: ['mongol', 'kievan-rus'],
    label: 'The Mongols storm Kiev; Rus principalities become tributaries' },
  { id: 'mansa-musa', year: 1324, type: 'migration', seconds: 5, actors: ['mali-empire'],
    label: 'Mansa Musa’s pilgrimage to Mecca floods Egypt with Malian gold',
    from: [-8.0, 16.8], to: [39.8, 21.4] },
  { id: 'cahokia-decline', year: 1350, type: 'collapse', seconds: 5, actors: ['cahokia'],
    label: 'Cahokia is abandoned after climate stress and resource depletion' },
  { id: 'zimbabwe-decline', year: 1450, type: 'collapse', seconds: 5, actors: ['great-zimbabwe'],
    label: 'Great Zimbabwe is abandoned as trade routes shift north' },
  { id: 'angkor-falls', year: 1431, type: 'conquest', seconds: 4, actors: ['ayutthaya', 'khmer'],
    label: 'Ayutthaya sacks Angkor; the Khmer court moves south' },
  { id: 'timur-delhi', year: 1398, type: 'war', seconds: 3, actors: ['timurid', 'delhi-sultanate'],
    label: 'Timur sacks Delhi with catastrophic slaughter' },

  // ---------- Early Modern ----------
  { id: 'fall-constantinople', year: 1453, type: 'conquest', seconds: 3, actors: ['ottoman', 'byzantine'],
    label: 'Mehmed II takes Constantinople; the Roman Empire finally ends' },
  { id: 'reconquista', year: 1492, type: 'conquest', seconds: 3, actors: ['spain-empire', 'al-andalus'],
    label: 'Granada falls; the last Muslim state in Iberia is extinguished' },
  { id: 'columbus', year: 1492, type: 'migration', seconds: 4, actors: ['spain-empire'],
    label: 'Columbus crosses the Atlantic, beginning the Columbian Exchange',
    from: [-6.0, 37.0], to: [-74.0, 22.0] },
  { id: 'da-gama', year: 1498, type: 'migration', seconds: 4, actors: ['portugal-empire'],
    label: 'Vasco da Gama reaches India by sea, opening the Cape route',
    from: [-9.1, 38.7], to: [75.8, 11.3] },
  { id: 'zheng-he', year: 1405, type: 'migration', seconds: 4, actors: ['ming'],
    label: 'Zheng He’s treasure fleets sail as far as East Africa',
    from: [121.5, 31.2], to: [40.0, -4.0] },
  { id: 'cortes-aztec', year: 1521, type: 'conquest', seconds: 3, actors: ['spain-empire', 'aztec'],
    label: 'Tenochtitlan falls to Cortés and smallpox' },
  { id: 'pizarro-inca', year: 1533, type: 'conquest', seconds: 3, actors: ['spain-empire', 'inca'],
    label: 'Pizarro executes Atahualpa; the Inca Empire collapses' },
  { id: 'safavid-shia', year: 1501, type: 'conversion', seconds: 5, actors: ['safavid'],
    label: 'Shah Ismail makes Twelver Shia Islam the state religion of Iran' },
  // Fought by the Deccan Sultanates, which are not modelled separately here;
  // rendered as Vijayanagara's collapse rather than crediting the wrong power.
  { id: 'talikota', year: 1565, type: 'collapse', seconds: 4, actors: ['vijayanagara'],
    label: 'Vijayanagara is destroyed after defeat at Talikota' },
  { id: 'vienna-siege', year: 1683, type: 'war', seconds: 3, actors: ['ottoman', 'hre'],
    label: 'The Ottoman siege of Vienna fails, marking the high tide of expansion' },
  { id: 'songhai-falls', year: 1591, type: 'collapse', seconds: 4, actors: ['songhai'],
    label: 'Moroccan gunpowder armies shatter Songhai at Tondibi' },
  { id: 'dutch-golden-age', year: 1650, type: 'founding', seconds: 4, actors: ['dutch-republic'],
    label: 'The Dutch Republic becomes the richest state in Europe' },

  // ---------- Modern ----------
  { id: 'napoleon', year: 1812, type: 'war', seconds: 3, actors: ['france-empire', 'russia'],
    label: 'Napoleon invades Russia and loses his army to winter and attrition' },
  { id: 'maratha-fall', year: 1818, type: 'conquest', seconds: 3, actors: ['britain-empire', 'maratha'],
    label: 'The British defeat the Marathas and become paramount in India' },
  { id: 'raj', year: 1857, type: 'conquest', seconds: 4, actors: ['britain-empire', 'mughal'],
    label: 'The last Mughal emperor is deposed; India comes under direct Crown rule' },
  { id: 'isandlwana', year: 1879, type: 'war', seconds: 3, actors: ['zulu', 'britain-empire'],
    label: 'Zulu forces annihilate a British column at Isandlwana' },
  { id: 'meiji', year: 1868, type: 'conversion', seconds: 4, actors: ['japan'],
    label: 'The Meiji Restoration ends the shogunate and industrialises Japan' },
  { id: 'qing-falls', year: 1912, type: 'collapse', seconds: 4, actors: ['qing'],
    label: 'The Xinhai Revolution ends two thousand years of imperial China' },
  { id: 'ottoman-ends', year: 1922, type: 'collapse', seconds: 4, actors: ['ottoman'],
    label: 'The Ottoman Empire is dissolved after the First World War' },
  // Adwa was fought against ITALY, which is not modelled here. Rendering it as
  // a two-actor war drew a strike arc from Britain, wrongly implicating the
  // only European power in the dataset. Kept as a single-actor event instead.
  { id: 'ethiopia-independent', year: 1896, type: 'founding', seconds: 3, actors: ['ethiopia'],
    label: 'Ethiopia defeats an Italian invasion at Adwa and stays independent' },
  { id: 'decolonisation', year: 1960, type: 'conversion', seconds: 3,
    actors: ['britain-empire', 'portugal-empire'],
    label: 'Decolonisation: dozens of new states replace the European empires' },
];
