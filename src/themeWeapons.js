import { tr } from './language.js'
// Display names follow the arsenal's stable weapon IDs, independent of stage order.
const names = {
  reef: 'Blasenpistole|Korallenschrot|Brandung|Tiefenblick|Torpedo|Seeigelklinge|Harpunenbogen|Seestern|Ankerbombe|Quallenschwarm|Perlmutt|Sägerochen|Doppelströmung|Flipperkrebs|Leuchtfisch|Kugelfisch|Popmuschel|Hüpffrosch|Algeneis|Saugkrake',
  bath: 'Seifenblitz|Sprühkopf|Brause|Zahnbürste|Badekugel|Bürste|Zahnseide|Seifenrad|Badesalz|Blubber|Regenbogen|Rasierer|Strudel|Gummiball|Shampoo|Badekarpfen|Schaumparty|Teichfrosch|Minzeis|Pömpel',
  bakery:
    'Zimtstern|Streusel|Zuckerguss|Zuckerstange|Keksknall|Tortenheber|Brezelbogen|Donut|Muffin|Rosinen|Kandis|Keksrad|Zuckertwist|Flummi|Ofenglut|Hefekloß|Karamellpop|Hüpfer|Eisbecher|Klebeteig',
  arcade:
    'Münze|Bonus|Turbo|Vektor|Highscore|Joystick|Pixelbogen|Spielmarke|Jackpot|Pixelbienchen|Kaleidoskop|Zahnrad|Doppelpack|Multiball|Feuerpixel|Ballonfisch|Popstar|Hüpfbit|Softeis|Saugnapf',
  west: 'Sechser|Doppelflinte|Goldrausch|Adlerauge|Dynamitzug|Bowie|Präriebogen|Hufeisen|Pulverfass|Hornissen|Goldstaub|Sporn|Lasso|Querschläger|Hochofen',
  fort: 'Signalpistole|Streuschuss|Sturmwind|Fernrohr|Küstenrakete|Bajonett|Seilbogen|Tellermine|Mörser|Staffel|Leuchtfeuer|Propeller|Doppelfunk|Abpraller|Brandkugel',
  toys: 'Knallerbse|Konfetti|Rattermax|Fernklick|Schaumrakete|Plastiksäbel|Saugnapf|Frisbee|Hüpfball|Murmelregen|Kaleidoskop|Zahnrad|Kringel|Flipperfix|Feuerball',
  cow: 'Milchstrahl|Sahneschuss|Muhtraille|Kuhblick|Heubombe|Hornspitze|Weidenbogen|Käserad|Mistkugel|Weidefliegen|Milchglas|Mähwerk|Zopf|Gummieuter|Flammkäse',
  ring: 'Glutfunke|Ascheregen|Schlacke|Obsidian|Lavastrom|Glutklinge|Brandbogen|Siegel|Felsbrocken|Glutgeister|Feueropal|Dornenrad|Schlangen|Echosplitter|Eruption',
  galaxy:
    'Ionenpuls|Sonnenwind|Mikroblitz|Lichtlanze|Schubdüse|Sternenklinge|Plasmasehne|Orbit|Graviton|Drohnen|Doppelsonne|Rotor|Wurmloch|Asteroid|Supernova',
  heroes:
    'Mutblitz|Sturmfaust|Tempo|Weitblick|Himmelsstoß|Ehrenklinge|Siegesbogen|Schildwurf|Donnerschlag|Lichtvögel|Mutkristall|Turbosäge|Zwillingsmut|Rückkehrer|Meteorschlag',
  rainbow:
    'Farbtupfer|Streusel|Bonbonhagel|Lichtblick|Wolkenritt|Zuckerstab|Farbbogen|Lolli|Brausekugel|Glitzerstaub|Spektrum|Wirbelwind|Zuckerschnur|Gummiball|Sternschnuppe',
  space:
    'Ketchup|Popcorn|Pommes|Fernseher|Hotdog|Pizzamesser|Nudelbogen|UFO|Fleischball|Weltraumerbsen|Sprudel|Pizzarad|Spaghetti|Kaugummi|Chilibombe',
  samurai:
    'Funkenflug|Fächer|Bambusfeuer|Kranichblick|Feuerdrache|Katana|Yumi|Wurfstern|Donnerkugel|Koi-Schwarm|Kirschblüte|Stahlrad|Zwillingswind|Windgeist|Vulkangeist',
  fantasy:
    'Zauberfunke|Feenstaub|Hexenfeuer|Seelenblick|Drachenodem|Runenschwert|Elfenbogen|Mondscheibe|Zaubertrank|Irrlichter|Seelenstein|Runenrad|Doppelzauber|Koboldball|Meteor',
}
const english = {
  reef: 'Bubble Gun|Coral Scatter|Surf|Deep Sight|Torpedo|Urchin Blade|Harpoon Bow|Starfish|Anchor Bomb|Jelly Swarm|Mother of Pearl|Sawfish|Twin Current|Pinball Crab|Anglerfish|Pufferfish|Popping Clam|Leapfrog|Algae Ice|Suction Squid',
  bath: 'Soap Bolt|Sprayer|Shower|Toothbrush|Bath Bomb|Brush|Floss|Soap Wheel|Bath Salt|Bubbles|Rainbow|Razor|Whirlpool|Rubber Ball|Shampoo|Bath Carp|Foam Party|Pond Frog|Mint Swirl|Plunger',
  bakery:
    'Cinnamon|Sprinkles|Icing|Candy Cane|Cookie Boom|Cake Knife|Pretzel Bow|Donut|Muffin|Raisins|Rock Candy|Cookie Wheel|Sugar Twist|Bouncer|Oven Heat|Dumpling|Caramel Pop|Hopper|Sundae|Sticky Dough',
  arcade:
    'Coin|Bonus|Turbo|Vector|High Score|Joystick|Pixel Bow|Token|Jackpot|Pixel Bees|Kaleidoscope|Gear|Double Pack|Multiball|Fire Pixel|Balloonfish|Pop Star|Hop Bit|Soft Serve|Suction Cup',
  west: 'Six-Shooter|Double Barrel|Gold Rush|Eagle Eye|Dynamite Train|Bowie|Prairie Bow|Horseshoe|Powder Keg|Hornets|Gold Dust|Spur|Lasso|Ricochet|Furnace',
  fort: 'Flare Gun|Scattershot|Gale|Spyglass|Coastal Rocket|Bayonet|Rope Bow|Plate Mine|Mortar|Squadron|Beacon|Propeller|Twin Radio|Ricochet|Fire Shot',
  toys: 'Snap Pop|Confetti|Rat-a-Tat|Clicker|Foam Rocket|Plastic Saber|Suction Cup|Flying Disc|Bouncy Ball|Marble Rain|Kaleidoscope|Gear|Swirl|Pinball|Fireball',
  cow: 'Milk Jet|Cream Shot|Moo Gun|Cow Eye|Hay Bomb|Horn Tip|Willow Bow|Cheese Wheel|Dung Ball|Horseflies|Milk Glass|Mower|Braid|Rubber Udder|Flame Cheese',
  ring: 'Ember|Ash Rain|Slag|Obsidian|Lava Flow|Flame Blade|Fire Bow|Seal|Boulder|Fire Spirits|Fire Opal|Thorn Wheel|Serpents|Echo Shard|Eruption',
  galaxy:
    'Ion Beam|Solar Wind|Microbolt|Light Lance|Thruster|Star Blade|Plasma Bow|Orbit|Graviton|Drones|Binary Star|Rotor|Wormhole|Asteroid|Supernova',
  heroes:
    'Valor Bolt|Storm Fist|Speed|Far Sight|Sky Strike|Honor Blade|Victory Bow|Shield Toss|Thunderclap|Lightbirds|Valor Gem|Turbo Saw|Twin Valor|Boomerang|Meteor Strike',
  rainbow:
    'Paint Drop|Sprinkles|Candy Storm|Bright Spot|Cloud Ride|Candy Cane|Rainbow Bow|Lollipop|Fizz Bomb|Glitter Dust|Spectrum|Whirlwind|Licorice|Gumball|Shooting Star',
  space:
    'Ketchup|Popcorn|Fries|TV|Hot Dog|Pizza Knife|Noodle Bow|UFO|Meatball|Space Peas|Soda|Pizza Wheel|Spaghetti|Bubble Gum|Chili Bomb',
  samurai:
    'Spark Rain|Fan Shot|Bamboo Fire|Crane Eye|Fire Dragon|Katana|Yumi|Throwing Star|Thunder Orb|Koi Swarm|Cherry Blossom|Steel Wheel|Twin Wind|Wind Spirit|Volcano Spirit',
  fantasy:
    'Magic Spark|Fairy Dust|Witchfire|Soul Sight|Dragon Breath|Rune Sword|Elven Bow|Moon Disc|Potion|Wisps|Soul Stone|Rune Wheel|Twin Spell|Goblin Ball|Meteor',
}
for (const table of [names, english])
  for (const key of Object.keys(table)) table[key] = table[key].split('|')
export function themeName(theme, id) {
  if (!theme) return
  const label = tr(names, english)[theme]?.[id]
  if (label) return label
  if (id === 16 && theme === 'space') return tr('Knallmais', 'Corn Burst')
  return tr(
    ['Kugelfisch', 'Popcorn', 'Hüpffrosch', 'Eistüte', 'Pömpel'],
    ['Pufferfish', 'Popcorn', 'Leapfrog', 'Ice Cream', 'Plunger'],
  )[id - 15]
}

// Frame, main finish, edge metal, highlight and illuminated inlay.
const finish = {
  reef: ['#062033', '#0f7c8c', '#c9f7ee', '#ff7f6e', '#8fffe0'],
  bath: ['#10253d', '#27b8cb', '#cefdff', '#ff9934', '#ffee57'],
  bakery: ['#432026', '#cb7837', '#fff2c7', '#fb5580', '#6dfff2'],
  arcade: ['#1a0948', '#623be2', '#36f3ef', '#ff43b2', '#fff247'],
  west: ['#311e25', '#85462e', '#dba061', '#fbb939', '#ffeeb7'],
  fort: ['#1b272a', '#52603d', '#a09870', '#ef8841', '#f6e5bb'],
  toys: ['#142461', '#327be6', '#ff4537', '#ffe439', '#b9fff4'],
  cow: ['#221933', '#fff5da', '#4a3641', '#f6b938', '#ff7e9d'],
  ring: ['#211427', '#4b2a46', '#a34a3c', '#ff6319', '#ffe447'],
  galaxy: ['#172845', '#4a7483', '#ebb87d', '#fa6035', '#6bffed'],
  heroes: ['#200e49', '#2852cd', '#e82b42', '#ffbb27', '#fff5b4'],
  rainbow: ['#4e216e', '#a178fa', '#f866b1', '#ffd457', '#78ffde'],
  space: ['#241145', '#7429a1', '#49c4ed', '#ff9851', '#ceff65'],
  samurai: ['#18122d', '#98203c', '#282039', '#e8a34d', '#ff95bc'],
  fantasy: ['#301150', '#733bc1', '#418da2', '#ffb332', '#79ffe3'],
}

function stain(T, gun, palette) {
  // Stock models use individual materials. Moving assemblies store one color
  // per instance, so tint the parts instead of changing their shared material.
  const groups = [
    ['16142c', '14102e'],
    ['403964', '3d365c', '453250', '553caa', '2441a4', '772749', '5d2739'],
    ['908ab7', '8d88ba', 'ecedff', 'e1ecff'],
    ['ffd45c', 'ffae29', 'ed803c', 'ff8159', 'f65a5b', 'ec3359'],
    ['ff5221', 'ffec70', 'fff479'],
  ]
  const lookup = new Map()
  groups.forEach((list, j) => list.forEach((hex) => lookup.set(hex, palette[j])))
  const tint = new T.Color()
  gun.traverse((node) => {
    if (!node.isMesh) return
    if (node.isInstancedMesh) {
      for (let j = 0; j < node.count; j++) {
        node.getColorAt(j, tint)
        const replacement = lookup.get(tint.getHexString())
        if (replacement) node.setColorAt(j, tint.set(replacement))
      }
      node.instanceColor.needsUpdate = true
    } else {
      const color = node.material.color
      const replacement = lookup.get(color.getHexString())
      if (replacement) color.set(replacement)
    }
  })
}

// Rounded stand-ins for the unit cube, shared by all reef weapons.
let shapes
function softShape(T, a, e) {
  const geo = new T.BoxGeometry(1, 1, 1, 4, 4, 4)
  geo.clearGroups()
  const { position, normal } = geo.attributes
  const shade = []
  for (let i = 0; i < position.count; i++) {
    const p = [position.getX(i), position.getY(i), position.getZ(i)]
    const [x, y, z] = p.map(Math.abs)
    const r = (x ** a + y ** a) ** (1 / a)
    const k = 0.5 / (r ** e + z ** e) ** (1 / e)
    position.setXYZ(i, p[0] * k, p[1] * k, p[2] * k)
    const n = [r ** (e - a) * x ** (a - 1), r ** (e - a) * y ** (a - 1), z ** (e - 1)]
    const length = Math.hypot(...n) || 1
    n.forEach((v, j) => (n[j] = (Math.sign(p[j]) * v) / length))
    normal.setXYZ(i, ...n)
    const light = Math.min(1, 0.78 + 0.22 * n[1] + 0.12 * n[2])
    shade.push(light, light, light)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  return geo
}
const soft = (T) => (shapes ??= { pebble: softShape(T, 3.4, 3.4), barrel: softShape(T, 2, 6) })
function soften(T, gun) {
  const { pebble, barrel } = soft(T)
  gun.traverse((node) => {
    if (!node.isMesh || node.geometry.type !== 'BoxGeometry') return
    const { width, height, depth } = node.geometry.parameters
    if (width !== 1 || height !== 1 || depth !== 1) return
    const { x, y, z } = node.scale
    const wide = Math.max(x, y)
    const tube = !node.isInstancedMesh && z > wide * 1.2 && wide < Math.min(x, y) * 1.5
    node.geometry = tube ? barrel : pebble
  })
}

// Receiver anchor (mm) and ornament scale for each silhouette. All anchors
// sit behind the muzzle and outside the moving parts' swept paths.
const anchors = [
  [-106, 39, 130, 1.28],
  [-139, 34, 96, 1.24],
  [-128, 58, 107, 1.19],
  [-103, 45, 122, 1.18],
  [-146, 44, 99, 1.29],
  [-86, 38, 63, 1.04],
  [-72, -28, 73, 1.06],
  [-124, 36, 102, 1.18],
  [-121, 37, 112, 1.22],
  [-126, -12, 118, 1.18],
  [-119, -15, 107, 1.16],
  [-106, -20, 105, 1.14],
  [-131, -21, 129, 1.1],
  [-130, -11, 117, 1.14],
  [-137, -20, 110, 1.16],
  ...Array.from({ length: 5 }, () => [-122, -35, 115, 1.05]),
]

export function customizeWeapon(T, gun, id, theme, playerColor) {
  if (!Object.hasOwn(finish, theme) || !anchors[id]) return
  const palette = finish[theme]
  if (theme === 'reef') soften(T, gun)
  stain(T, gun, palette)
  const [ink, body, edge, gold, light] = palette
  const white = '#fff8e4',
    black = '#170f2a'
  const parts = []
  const box = (...args) => parts.push(args)
  const [ax, ay, az, s] = anchors[id]
  const detail = (x, y, z, w, h, d, c, rot = 0) =>
    box(ax + x * s, ay + y * s, az + z * s, w * s, h * s, d * s, c, rot)

  // Each ornament is backed by a matching bracket and player-color fastener.
  detail(24, -9, -18, 72, 28, 40, ink)
  detail(0, -29, -3, 54, 9, 38, playerColor)
  if (theme === 'reef') {
    // A starfish holding a pearl, with two coral sprigs.
    detail(0, 0, 0, 58, 50, 27, body)
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5
      detail(Math.sin(a) * 25, Math.cos(a) * 25, 15, 15, 40, 9, gold, -a)
    }
    detail(0, 0, 23, 24, 24, 13, white)
    detail(0, 0, 24, 24, 24, 12, edge, 0.785)
    for (const k of [-1, 1]) {
      detail(k * 35, 24, 0, 8, 46, 10, gold, -k * 0.4)
      detail(k * 47, 38, 0, 7, 24, 9, light, -k * 0.9)
    }
  } else if (theme === 'bath') {
    // Tiny duck with its own pair of swimming goggles.
    detail(0, -5, 0, 66, 34, 32, light)
    detail(-6, 23, 0, 49, 43, 38, light)
    detail(-6, 14, 24, 28, 8, 18, gold)
    for (const k of [-1, 1]) {
      detail(-6 + k * 12, 28, 21, 21, 17, 7, ink)
      detail(-6 + k * 12, 29, 25, 11, 8, 4, edge)
    }
  } else if (theme === 'bakery') {
    detail(0, 7, 0, 49, 67, 33, body)
    detail(0, 7, 0, 68, 46, 33, body)
    for (const [x, y] of [
      [-19, 4],
      [12, 26],
      [-8, -10],
      [17, 0],
      [-13, 26],
    ])
      detail(x, y, 18, 9, 10, 6, ink, 0.45)
    detail(0, 6, 24, 18, 16, 5, gold, 0.78)
  } else if (theme === 'arcade') {
    detail(0, 4, 0, 77, 51, 25, body)
    detail(-18, 6, 14, 26, 8, 9, edge)
    detail(-18, 6, 14, 8, 26, 9, edge)
    for (const k of [-1, 1]) detail(18 + k * 7, 4 + k * 6, 14, 11, 11, 9, k > 0 ? gold : light)
    detail(0, 33, 0, 10, 18, 12, ink)
    detail(0, 48, 0, 23, 21, 22, gold)
  } else if (theme === 'west') {
    // Brass sheriff star mounted on a leather gunbelt, plus spare rounds.
    detail(0, 0, 0, 66, 63, 29, body)
    detail(0, 0, 13, 57, 55, 14, ink)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      detail(Math.sin(a) * 16, Math.cos(a) * 16, 22, 12, 35, 7, gold, -a)
      detail(Math.sin(a) * 33, Math.cos(a) * 33, 23, 10, 10, 10, light)
    }
    detail(0, 0, 27, 19, 19, 9, edge, 0.785)
    for (let j = 0; j < 3; j++) {
      detail(-36, j * 18 - 18, -1, 13, 13, 36, gold)
      detail(-36, j * 18 - 18, 18, 8, 8, 4, light)
    }
  } else if (theme === 'fort') {
    // A field-radio pack, twin aerials and a stencilled service chevron.
    detail(0, 1, 1, 77, 65, 41, body)
    detail(0, 3, 22, 59, 46, 6, ink)
    for (let j = 0; j < 4; j++) detail(-13, 15 - j * 9, 26, 23, 4, 4, edge)
    detail(15, 9, 27, 15, 16, 6, gold)
    detail(15, -9, 27, 15, 6, 6, playerColor)
    for (const dir of [-1, 1]) {
      detail(dir * 30, 43, 0, 6, dir > 0 ? 39 : 73, 6, edge)
      detail(dir * 12, -20, 31, 29, 7, 5, light, dir * 0.4)
    }
    detail(-30, 81, 0, 9, 9, 9, gold)
  } else if (theme === 'toys') {
    // A wind-up duck with a square bill and a little two-stud base.
    detail(0, -11, 0, 65, 35, 39, gold)
    detail(0, 15, 6, 52, 43, 48, gold)
    detail(0, 6, 35, 34, 13, 19, '#ff7b12')
    detail(0, 2, 43, 29, 4, 5, edge)
    for (const k of [-1, 1]) {
      detail(k * 14, 22, 31, 8, 12, 6, black)
      detail(k * 36, -5, 2, 16, 28, 27, '#ffaf15', k * 0.31)
      detail(k * 17, -29, 12, 16, 11, 30, body)
    }
    detail(-5, 38, 5, 10, 12, 15, '#ffac29')
  } else if (theme === 'cow') {
    detail(0, 2, 0, 61, 57, 46, white)
    detail(-16, 23, 22, 28, 16, 8, black)
    detail(0, -12, 28, 50, 24, 17, light)
    detail(0, -35, 2, 17, 18, 23, gold)
    for (const k of [-1, 1]) {
      detail(k * 15, 11, 26, 8, 13, 7, black)
      detail(k * 12, -11, 37, 8, 7, 4, '#962f58')
      detail(k * 36, 12, 1, 18, 16, 17, light, k * 0.4)
      detail(k * 27, 34, 1, 20, 11, 16, gold)
      detail(k * 37, 42, 1, 9, 19, 12, white)
    }
  } else if (theme === 'ring') {
    // Lava trapped in a spiked iron cage.
    detail(0, 1, 2, 54, 54, 42, body, 0.785)
    detail(0, 2, 24, 38, 38, 9, gold, 0.785)
    detail(0, 3, 31, 15, 31, 6, light, 0.13)
    for (const k of [-1, 1]) {
      detail(k * 28, 10, 17, 14, 68, 25, ink, -k * 0.36)
      detail(k * 39, 47, 14, 12, 28, 15, edge, -k * 0.28)
      detail(k * 43, 62, 14, 7, 16, 9, gold)
      for (let j = 0; j < 3; j++) detail(k * (25 - j * 4), 10 - j * 13, 32, 16, 4, 4, gold, k * 0.34)
    }
  } else if (theme === 'galaxy') {
    detail(0, 0, 0, 73, 37, 48, edge)
    detail(0, 0, 0, 51, 57, 42, edge)
    detail(0, 0, 23, 44, 43, 9, ink, 0.785)
    detail(0, 0, 29, 29, 29, 8, body, 0.785)
    detail(0, 0, 34, 18, 18, 4, light, 0.785)
    detail(-4, 6, 38, 8, 5, 4, white)
    for (const k of [-1, 1]) {
      detail(k * 36, 0, 5, 10, 40, 41, gold)
      detail(k * 29, 28, -7, 4, 54, 5, ink)
      detail(k * 29, 54, -7, 8, 11, 9, light)
    }
  } else if (theme === 'heroes') {
    // A winged shield with a gold lightning bolt.
    detail(0, 5, 0, 57, 43, 32, edge)
    detail(0, -8, 0, 42, 42, 29, edge, 0.785)
    detail(0, 1, 17, 42, 42, 6, body, 0.785)
    for (const k of [-1, 1])
      for (let i = 0; i < 3; i++)
        detail(k * (42 - i * 5), 21 - i * 13, 3, 39 - i * 5, 9, 12, i === 0 ? light : gold, k * 0.47)
    detail(3, 10, 23, 10, 27, 5, gold, -0.59)
    detail(0, 1, 24, 24, 9, 5, light)
    detail(-2, -9, 23, 10, 24, 5, gold, -0.65)
  } else if (theme === 'rainbow') {
    const colors = ['#ff4157', '#ff9031', '#fff563', '#65fc92', '#44cbff', '#ba74ff']
    colors.forEach((color, i) => {
      const r = 48 - i * 5
      for (let j = 0; j < 11; j++) {
        const a = (Math.PI * j) / 10
        detail(Math.cos(a) * r, Math.sin(a) * r - 5, 0, 6, r * 0.35, 12, color, a)
      }
    })
    detail(0, -9, 9, 76, 23, 27, white)
    detail(0, 2, 10, 37, 22, 29, white)
    for (const k of [-1, 1]) detail(k * 14, -4, 26, 6, 9, 5, ink)
    detail(0, -11, 26, 8, 4, 6, edge)
  } else if (theme === 'space') {
    // A snack satellite: burger layers, pickle antenna and thrusters.
    const layers = ['#ffad38', '#763134', '#ffe651', '#59eb47', '#fa415d', '#ffc23f']
    layers.forEach((c, i) => detail(0, -20 + i * 9, 5, 64 + (i % 2) * 6, 10, 49, c))
    detail(0, 31, 5, 49, 11, 38, '#ffcb61')
    for (let j = -1; j < 2; j++) detail(j * 14, 29, 26, 6, 4, 5, white)
    detail(0, 47, 5, 5, 23, 5, edge)
    detail(0, 59, 5, 15, 10, 12, light, 0.4)
    for (const k of [-1, 1]) {
      detail(k * 39, -7, 5, 12, 35, 25, body, -k * 0.29)
      detail(k * 34, -27, 6, 10, 13, 18, edge)
    }
  } else if (theme === 'samurai') {
    // Kabuto helmet, crescent crest and a lacquered face mask.
    detail(0, 1, 1, 52, 56, 41, edge)
    detail(0, 26, 5, 66, 15, 44, body)
    for (const k of [-1, 1]) {
      for (let j = 0; j < 3; j++) detail(k * (28 + 3 * j), 8 - 12 * j, 3, 19, 9, 36, body, k * 0.18)
      detail(k * 12, 6, 24, 14, 5, 5, light, k * 0.26)
      detail(k * 18, 31, 27, 34, 9, 9, gold, k * 0.32)
      detail(k * 36, 48, 27, 9, 36, 7, gold, -k * 0.43)
    }
    detail(0, 26, 31, 14, 14, 6, gold, 0.785)
    for (let i = -1; i < 2; i++) detail(i * 9, -13, 23, 5, 15, 8, gold)
  } else {
    // Winged potion bottle bound to a brass vial holder.
    detail(0, -4, 0, 52, 42, 41, light)
    detail(0, -3, 0, 39, 55, 38, light)
    detail(0, 23, 0, 23, 25, 23, '#c7ffff')
    detail(0, 38, 0, 31, 12, 28, gold)
    detail(0, 47, 0, 19, 9, 20, '#a85237')
    detail(0, -15, 22, 36, 19, 6, body)
    detail(-10, 6, 22, 8, 14, 5, white)
    for (const k of [-1, 1]) {
      detail(k * 29, 4, 5, 9, 42, 18, gold, -k * 0.34)
      detail(k * 39, 26, 5, 9, 15, 13, light, k * 0.5)
    }
    detail(0, -14, 27, 11, 11, 8, gold, 0.785)
  }

  if (id === 5) {
    // Individually set stones in the illuminated fuller.
    for (let j = 0; j < 5; j++) box(-16, 137 + j * 92, 29, 16, 27, 6, j % 2 ? light : gold, 0.785)
    for (const k of [-1, 1]) box(k * 108, 41, 0, 24, 66, 95, gold, -k * 0.43)
  } else if (id === 6) {
    for (const k of [-1, 1])
      for (let j = 0; j < 3; j++) box(0, k * (118 + j * 52), 43, 47, 11, 9, j === 1 ? light : gold)
  } else if (id < 9) {
    for (const k of [-1, 1]) {
      box(k * 64, 13, 165, 11, 83, 9, edge)
      box(k * 64, 45, 171, 8, 12, 6, gold)
    }
    for (let j = 0; j < 3; j++) box((j - 1) * 21, -17, 166, 12, 9, 6, j === 1 ? playerColor : gold)
  } else {
    box(0, -93, 151, 119, 15, 16, edge)
    for (const k of [-1, 1]) box(k * 52, -93, 162, 9, 9, 7, gold, 0.785)
  }
  const geo = theme === 'reef' ? soft(T).pebble : new T.BoxGeometry()
  const rgb = []
  for (const amount of [0.72, 0.83, 1, 0.55, 1, 0.7])
    for (let j = 0; j < 4; j++) rgb.push(amount, amount, amount)
  if (theme !== 'reef') geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ vertexColors: true }), parts.length)
  const part = new T.Object3D(),
    tint = new T.Color()
  parts.forEach(([x, y, z, w, h, d, c, rotation = 0], i) => {
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.z = rotation
    part.updateMatrix()
    mesh.setMatrixAt(i, part.matrix)
    mesh.setColorAt(i, tint.set(c))
  })
  mesh.scale.setScalar(0.001)
  gun.add(mesh)
}
