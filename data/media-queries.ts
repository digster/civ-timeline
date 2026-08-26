/**
 * Wikimedia Commons search terms per civilization.
 *
 * Aimed at ICONIC ARTIFACTS AND MONUMENTS rather than the civilization's name,
 * because name searches surface maps, modern flags and reenactments. Terms lean
 * toward museum objects and reliefs, which are the most likely to be genuinely
 * public domain: a photo of a 2D work is PD-Art, while a photo of a building is
 * usually the photographer's copyright.
 */
export const MEDIA_QUERIES: Record<string, string> = {
  sumer: 'Standard of Ur Sumerian', akkad: 'Akkadian Empire bronze head Sargon',
  elam: 'Elamite statue Susa Louvre', 'babylon-old': 'Code of Hammurabi stele',
  hittites: 'Hittite relief Yazilikaya sphinx', phoenicia: 'Phoenician sarcophagus glass',
  assyria: 'Assyrian lamassu relief Nineveh', urartu: 'Urartian bronze helmet',
  'babylon-neo': 'Ishtar Gate dragon relief', achaemenid: 'Persepolis relief Achaemenid',
  parthia: 'Parthian statue Hatra', sasanian: 'Sasanian silver plate Taq Kasra',

  'egypt-old': 'Great Pyramid Giza engraving', 'egypt-middle': 'Middle Kingdom Egypt statue',
  'egypt-new': 'Tutankhamun mask Egyptian', kush: 'Meroe pyramids Nubian',
  ptolemaic: 'Ptolemaic Egypt coin Cleopatra', aksum: 'Obelisk of Axum stelae',

  minoan: 'Minoan fresco bull leaping Knossos', mycenaean: 'Mask of Agamemnon Mycenae',
  greece: 'Parthenon Greek vase painting', etruscan: 'Etruscan sarcophagus Cerveteri',
  celts: 'Gundestrup cauldron Celtic torc', macedon: 'Alexander the Great mosaic',
  'rome-republic': 'Roman Republic denarius bust', 'rome-empire': 'Colosseum Roman Forum engraving',
  byzantine: 'Hagia Sophia mosaic Byzantine', carolingian: 'Charlemagne crown Aachen',
  norse: 'Oseberg Viking ship', 'kievan-rus': 'Kievan Rus icon Saint Sophia Kiev',
  hre: 'Imperial Crown Holy Roman Empire', venice: 'Venice Doge Palace painting Canaletto',
  'spain-empire': 'Spanish galleon painting Philip II', 'portugal-empire': 'Portuguese carrack Belem',
  'dutch-republic': 'Dutch East India Company ship painting', 'france-empire': 'Napoleon Versailles painting',
  'britain-empire': 'British Empire map Victoria painting', russia: 'Saint Basil Cathedral Kremlin painting',

  rashidun: 'early Islamic coin Rashidun dirham', umayyad: 'Dome of the Rock Umayyad mosaic',
  abbasid: 'Abbasid manuscript Baghdad astrolabe', 'al-andalus': 'Mezquita Cordoba Alhambra',
  fatimid: 'Fatimid rock crystal ewer', seljuk: 'Seljuk tile ceramic',
  mamluk: 'Mamluk enamelled glass mosque lamp', ottoman: 'Ottoman miniature Suleiman',
  safavid: 'Safavid Persian miniature Isfahan',

  indus: 'Indus Valley seal Mohenjo daro priest king', vedic: 'Rigveda manuscript',
  maurya: 'Ashoka Lion Capital Sarnath', satavahana: 'Sanchi stupa gateway',
  gupta: 'Gupta sculpture Buddha Sarnath', chola: 'Chola bronze Nataraja',
  'delhi-sultanate': 'Qutb Minar Delhi', vijayanagara: 'Hampi stone chariot',
  mughal: 'Mughal miniature Taj Mahal', maratha: 'Shivaji Maratha painting fort',

  shang: 'Shang dynasty bronze ding oracle bone', zhou: 'Zhou dynasty bronze vessel',
  qin: 'Terracotta Army Qin', han: 'Han dynasty jade burial suit',
  tang: 'Tang dynasty sancai horse', song: 'Song dynasty landscape painting',
  yuan: 'Yuan dynasty blue and white porcelain', ming: 'Forbidden City Ming vase',
  qing: 'Qing dynasty imperial portrait', korea: 'Goryeo celadon Silla crown',
  japan: 'Japanese samurai armour ukiyo-e',

  scythians: 'Scythian gold pectoral', xiongnu: 'Xiongnu bronze plaque',
  gokturk: 'Orkhon inscriptions Turkic', mongol: 'Genghis Khan Mongol manuscript',
  timurid: 'Registan Samarkand Timurid manuscript',

  champa: 'My Son Cham tower sculpture', srivijaya: 'Borobudur relief ship',
  khmer: 'Angkor Wat bas relief', pagan: 'Bagan temples Burma',
  'dai-viet': 'Vietnamese bronze drum Dong Son', majapahit: 'Majapahit terracotta Trowulan',
  ayutthaya: 'Ayutthaya Buddha ruins',

  carthage: 'Carthage Punic stele Tophet', 'ghana-empire': 'Ghana Empire gold trans-Saharan',
  'mali-empire': 'Catalan Atlas Mansa Musa Djenne', songhai: 'Timbuktu Sankore mosque manuscript',
  'kanem-bornu': 'Kanem Bornu Lake Chad', benin: 'Benin Bronzes plaque',
  'swahili-coast': 'Kilwa Kisiwani Swahili ruins', 'great-zimbabwe': 'Great Zimbabwe ruins tower',
  kongo: 'Kongo kingdom crucifix nkisi', ethiopia: 'Lalibela rock hewn church Ethiopian manuscript',
  zulu: 'Zulu shield Shaka engraving',

  olmec: 'Olmec colossal head', maya: 'Maya stela Tikal codex',
  zapotec: 'Monte Alban Zapotec urn', teotihuacan: 'Teotihuacan Pyramid of the Sun',
  toltec: 'Tula Atlantean figures Toltec', aztec: 'Aztec sun stone calendar',
  chavin: 'Chavin de Huantar Lanzon', moche: 'Moche portrait vessel',
  nazca: 'Nazca Lines hummingbird', tiwanaku: 'Tiwanaku Gate of the Sun',
  wari: 'Wari textile tunic', inca: 'Machu Picchu Inca',
  cahokia: 'Cahokia Monks Mound Mississippian', puebloan: 'Cliff Palace Mesa Verde Chaco',

  'aboriginal-australia': 'Aboriginal rock art Australia', lapita: 'Lapita pottery',
  polynesia: 'Polynesian voyaging canoe', 'rapa-nui': 'Moai Rano Raraku Easter Island',
  maori: 'Maori carving marae',
};
