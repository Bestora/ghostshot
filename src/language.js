// One language per split-screen session. An explicit choice takes priority over
// the browser and survives hot replacement, even if file: storage is blocked.
const choices = ['auto', 'en', 'de']
const storageKey = 'ghostshot.language'
let active = 'en'
export const tr = (de, en) => (active === 'de' ? de : en)
export const word = (de) => (active === 'de' ? de : (english[de] ?? de))

export function resolveLanguage(choice, browser) {
  if (choice === 'de' || choice === 'en') return choice
  return /^de(?:[-_]|$)/i.test(browser || '') ? 'de' : 'en'
}

export function initLanguage(s) {
  if (!choices.includes(s.language)) {
    let saved
    try {
      saved = localStorage.getItem(storageKey)
    } catch {
      /* Optional for offline play */
    }
    s.language = choices.includes(saved) ? saved : 'auto'
    // The German-only release may be replaced during an ongoing game.
    s.legacyGerman = s.mode !== 'lobby' && s.language === 'auto'
  }
  active = s.legacyGerman ? 'de' : resolveLanguage(s.language, navigator.language)
  document.documentElement.lang = active
}

export function changeLanguage(s, delta) {
  s.language = choices[(choices.indexOf(s.language) + delta + choices.length) % choices.length]
  try {
    localStorage.setItem(storageKey, s.language)
  } catch {
    /* Keep the tab's preference */
  }
  initLanguage(s)
}

export function languageLabel(s) {
  const name = tr('Deutsch', 'English')
  return tr('Sprache', 'Language') + ' · ' + (s.language === 'auto' ? 'Auto (' + name + ')' : name)
}

// Names and notices from existing map and simulation data stay stable internally.
const english = {
  Einstellungen: 'Settings',
  Steuerung: 'Controls',
  Spielregeln: 'How to play',
  Beitreten: 'Join',
  Pause: 'Paused',
  Vollbild: 'Fullscreen',
  'Jeder gegen jeden': 'Free-for-all',
  'Zombie-Koop': 'Zombie co-op',
  Unsichtbar: 'Invisible',
  Sichtbar: 'Visible',
  'Dauer-Echo': 'Always-on Echo',
  Staubtal: 'Dust Valley',
  Spielzeugkiste: 'Toy Box',
  'Küste 1944': 'Coast 1944',
  Regenbogen: 'Rainbow',
  Zauberwald: 'Enchanted Forest',
  Vulkanfestung: 'Volcanic Fortress',
  Galaxie: 'Galaxy',
  Superhelden: 'Superheroes',
  Kirschblütental: 'Cherry Blossom Valley',
  'Space (witzig)': 'Space Snacks',
  Schaumbad: 'Bubble Bath',
  Keksfabrik: 'Cookie Factory',
  Automatensalon: 'Penny Palace',
  'Versunkenes Riff': 'Sunken Reef',
  'LEER · LUFTBLASEN': 'SPACE · BUBBLE LIFT',
  'A · LUFTBLASEN': 'A · BUBBLE LIFT',
  Kugelfisch: 'Pufferfish',
  Hüpffrosch: 'Leapfrog',
  Eistüte: 'Ice Cream',
  Pömpel: 'Plunger',
  Druckwelle: 'Shockwave',
  Köder: 'Decoy',
  Gummi: 'Rubber',
  Zwilling: 'Twin',
  Knall: 'Blast',
  Fächer: 'Fan Shot',
  Wirbel: 'Vortex',
  Lanze: 'Lance',
  Rakete: 'Rocket',
  Klinge: 'Blade',
  Bogen: 'Bow',
  Diskus: 'Discus',
  Granate: 'Grenade',
  Schwarm: 'Swarm',
  Prisma: 'Prism',
  Säge: 'Saw',
  Doppelhelix: 'Double Helix',
  Flipper: 'Pinball',
  Komet: 'Comet',
  Tempo: 'Speed',
  Feuerrate: 'Fire rate',
  Hochsprung: 'High jump',
  Schild: 'Shield',
  TEMPO: 'SPEED',
  FEUERRATE: 'FIRE RATE',
  HOCHSPRUNG: 'HIGH JUMP',
  SCHILD: 'SHIELD',
  GEBLOCKT: 'BLOCKED',
  SCHNELLFEUER: 'RAPID FIRE',
  'ECHO GELADEN': 'ECHO READY',
  'LEER · KATAPULT': 'SPACE · LAUNCH',
  'A · KATAPULT': 'A · LAUNCH',
  // German shop and landmark signs. Local names and foreign shop signs are retained.
  OST: 'EAST',
  NORD: 'NORTH',
  SÜD: 'SOUTH',
  KRAN: 'CRANE',
  MIAU: 'MEOW',
  ZUCKER: 'SUGAR',
  BLUBB: 'BUBBLE',
  BONBON: 'CANDY',
  KARAMELL: 'CARAMEL',
  POMMES: 'FRIES',
  MILCH: 'MILK',
  BISS: 'BITE',
  HÜTER: 'WARDEN',
  GLUT: 'EMBER',
  SCHLACKE: 'SLAG',
  HORST: 'EYRIE',
  AMBOSS: 'ANVIL',
  ASCHE: 'ASH',
  TIEFE: 'DEPTHS',
  STEIN: 'STONE',
  ERZ: 'ORE',
  ABGRUND: 'ABYSS',
  KOHLE: 'COAL',
  STURM: 'STORM',
  ELIXIER: 'ELIXIR',
  FUNKE: 'SPARK',
  WALD: 'FOREST',
  FARN: 'FERN',
  RUNEN: 'RUNES',
  ORAKEL: 'ORACLE',
  QUELLE: 'SPRING',
  ELFEN: 'ELVES',
  MOND: 'MOON',
  URHAIN: 'GROVE',
  STERNE: 'STARS',
  LICHT: 'LIGHT',
  MOOS: 'MOSS',
  POLIZEI: 'POLICE',
  FUNK: 'RADIO',
  'ZACK!': 'ZAP!',
  'HUI!': 'WHOA!',
  LUFT: 'AIR',
  HAFEN: 'PORT',
  WASSER: 'WATER',
  MINEN: 'MINES',
  MARKT: 'MARKET',
  RELAIS: 'RELAY',
  OXID: 'OXIDE',
  FLOTTE: 'FLEET',
  EIS: 'ICE',
  'HOF 01': 'FARM 01',
  'MUH!': 'MOO!',
  KÖNIGIN: 'QUEEN',
  EIER: 'EGGS',
  BLAUBEER: 'BLUEBERRY',
  QUARK: 'CURD',
  ERDBEER: 'STRAWBERRY',
  MÜHLE: 'MILL',
}
