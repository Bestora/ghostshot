import { idol } from './idols.js'
import { costumes } from './costumes.js'
export const lookNames = [
  'Ghost',
  'Cap',
  'Royal',
  'Imp',
  'Sora',
  'Pepper',
  'Violet',
  'Sunny',
  ...costumes.map(([name]) => name),
]
const looks = [0, 4, 5, 6, 7, ...costumes.map((_, i) => 8 + i), 1, 2, 3]
export function nextLook(skin, offset = 1) {
  return looks[(looks.indexOf(skin) + offset + looks.length) % looks.length]
}
// Pixel artwork is drawn at its native resolution, then scaled with nearest neighbours.
function pixels(canvas, w, h) {
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  return { c, rect }
}

const glyphs = {
  G: [
    '001111110',
    '011111111',
    '111111111',
    '111000000',
    '111000000',
    '111011111',
    '111011111',
    '111000111',
    '111111111',
    '111111111',
    '011111110',
  ],
  H: [
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '111111111',
    '111111111',
    '111111111',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
  ],
  O: [
    '011111110',
    '111111111',
    '111111111',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '111000111',
    '111111111',
    '111111111',
    '011111110',
  ],
  S: [
    '011111111',
    '111111111',
    '111111111',
    '111000000',
    '111111110',
    '011111111',
    '001111111',
    '000000111',
    '111111111',
    '111111111',
    '111111110',
  ],
  T: [
    '111111111',
    '111111111',
    '111111111',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
    '000111000',
  ],
}
export function logo(canvas) {
  const { c, rect } = pixels(canvas, 228, 46)
  const ink = '#100824'
  // Speed streaks behind the lettering
  for (const [x, y, w] of [
    [5, 10, 26],
    [13, 13, 16],
    [0, 19, 19],
    [8, 22, 17],
    [2, 29, 25],
    [195, 9, 30],
    [203, 14, 14],
    [200, 19, 28],
    [196, 23, 21],
    [194, 27, 29],
  ]) {
    rect(x, y, w, 2, '#ac237e')
    rect(x, y, w, 1, '#ff468b')
  }
  c.save()
  c.translate(20, 5)
  function letters(dx, dy, outline, color) {
    Array.from('GHOSTSHOT').forEach((letter, i) => {
      const x0 = i * 20 + (i > 4 ? 2 : 0)
      const rows = glyphs[letter]
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] !== '1') continue
          let fill = color
          if (!fill) {
            const bands =
              i < 5
                ? ['#ffffff', '#fffaff', '#e9edff', '#c6cbff', '#abb5ff', '#9691ed']
                : ['#fffabd', '#ffea70', '#ffce46', '#ffa62c', '#ff8433', '#ff6429']
            fill = bands[y === 0 ? 0 : y < 4 ? 1 : y < 6 ? 2 : y < 8 ? 3 : y < 10 ? 4 : 5]
          }
          rect(x0 + x * 2 + dx - outline, y * 2 + dy - outline, 2 + outline * 2, 2 + outline * 2, fill)
          if (!color) {
            if (rows[y - 1]?.[x] !== '1') rect(x0 + x * 2, y * 2, 2, 1, i < 5 ? '#fff' : '#fff79d')
            if (rows[y + 1]?.[x] !== '1') rect(x0 + x * 2, y * 2 + 1, 2, 1, i < 5 ? '#8f81f1' : '#ff6234')
          }
        }
      })
    })
  }
  for (const y of [8, 4, 0]) letters(0, y, 4, ink)
  letters(0, 7, 1, '#4e2079')
  letters(0, 5, 0, '#94349d')
  letters(0, 3, 1, ink)
  letters(0, 3, 0, '#692689')
  letters(0, 0, 0, null)
  c.restore()
  for (const [x, y] of [
    [39, 6],
    [133, 11],
    [187, 26],
    [83, 24],
  ]) {
    rect(x - 3, y, 7, 1, 'white')
    rect(x, y - 3, 1, 7, 'white')
    rect(x - 1, y - 1, 3, 3, 'white')
  }
}

export const palette = [
  ['#51f5ff', '#13c3fd', '#2872df', '#3338a9', '#c9fcff'],
  ['#ff6fb7', '#ff3894', '#c31f80', '#7e217d', '#ffcbeb'],
  ['#ffc857', '#ff962b', '#e9512d', '#a12a4a', '#fff3b1'],
  ['#7df79a', '#2ae599', '#08aa89', '#08616c', '#ddffb2'],
]

// Tiny, floating, masked ghosts. Each cosmetic is built on the same base sprite.
export function ghost(canvas, slot, skin = 0, empty = false) {
  if (!empty && skin >= 4) return idol(canvas, slot, skin, palette)
  const { c, rect: r } = pixels(canvas, 48, 42)
  let [light, mid, dark, deep, ice] = palette[slot]
  const ink = '#0b0925'
  const stamp = (
    pattern,
    x = 0,
    y = 0,
    colors = {
      k: ink,
      h: ice,
      a: light,
      b: mid,
      c: dark,
      d: deep,
      w: 'white',
      p: '#fa447e',
      f: '#ffca55',
      u: '#9c8bdf',
    },
  ) => {
    pattern
      .trim()
      .split('\n')
      .forEach((row, i) => {
        Array.from(row.trim()).forEach((s, j) => {
          if (colors[s]) r(j + x, i + y, 1, 1, colors[s])
        })
      })
  }
  if (empty) {
    c.globalAlpha = 0.13
    for (let i = 0; i < 24; i++) {
      const l = [5, 3, 2, 1, 1, 0][i] ?? 0
      r(13 + l, 9 + i, 22 - l * 2, 1, light)
    }
    c.clearRect(13, 32, 1, 1)
    c.clearRect(34, 32, 1, 1)
    for (const x of [18, 27]) {
      c.clearRect(x, 31, 3, 3)
      c.clearRect(x - 1, 32, 5, 1)
    }
    c.globalAlpha = 0.46
    const edge = [
      [18, 9, 5, 1],
      [16, 10, 2, 1],
      [15, 11, 1, 1],
      [14, 12, 1, 2],
      [13, 15, 1, 4],
      [13, 21, 1, 4],
      [13, 27, 1, 4],
      [14, 32, 3, 1],
      [17, 31, 1, 1],
      [20, 31, 1, 1],
      [21, 32, 2, 1],
    ]
    for (const [x, y, w, h] of edge) {
      r(x, y, w, h, light)
      r(48 - x - w, y, w, h, light)
    }
    c.globalAlpha = 0.96
    r(23, 16, 2, 9, light)
    r(19, 19.5, 10, 2, light)
    return
  }
  // Trailing scarf
  stamp(
    `
    .kkkkkk
    ..kaaaakkkk
    ...kbaaaaaakkk
    ....kcbbbaaaaakkkk
    .....kkkccbbbaaaakk
    ...kkkkkddcccbbbakk
    .kkaaaaaaabbddccckk
    kbbbbbcccccccccddk
    kcckkkkkkkkkkkkkk
    kkk`,
    0,
    18,
  )
  stamp(
    `
          .........kkkkkkkkkk
          ......kkkaaaaaaaaaakkk
          ....kkahhhhhhhhaaaaaaakk
          ...kahhhhhaaaaaaaaaaaaabk
          ..kahhhhaaaaaaaaaaaaaaabbk
          ..khhhaaaaaaaaaaaaaaaaabbk
          .kahhaaaaaaaaaaaaaaaaaaabbk
          .khhaaaaaaaaaaaaaaaaaaaabbk
          .khaaaaaaaaaaabbbbbbbbbbbbk
          kbaaaaaaaabbbbcccccccccccbk
          kbaaaaaabbcckkkkkkkkkkkkkck
          kbaaaaabcckkkdddddddddddkkk
          kbaaaabcckkkddddkkkkkkkkkkkk
          kbaaaabckkkdkkkkkkkkkkkkkkkk
          kbaaaabckkdkkkwwwkkkkkkwwwkk
          kbaaaabckkkkkkwwwkkkkkkwwwkk
          kbaaaabckkkkkkhaakkkkkkhaakk
          kcbaaaabckkkkkkaakkkkkkkaakk
          kcbbaaabckkkkkkkkkkkkkkkkkk
          kcbbaaaabckkkkkkkkkkkkkkkk
          .kcbbaaaaabcccccccccccccck
          .kdcbbbaaaaabbbbbbbbbbbbk
          .kddcccbbbbaaaaaaaaaabbbk
          .kcccccccccbbbbbbbbbbbck
          .kcbbcccccccccccccccccck
          .kbaabbbccccccddddddccbk
          .kbaaabbbbbbbbbbbbbbbbck
          .kbaaaaaaaaabbbbbbbbbbck
          kbaaaaaaaaaabbbbbbbbbcck
          kbaaaaaabbaaabbbbcbbccck
          kcaabbcccbbaabbcccccccdk
          .kcbcckkkccbbbcckkdccdk
          .kdckk...kkccckk..kkdk
          ..kk.......kkk......k`,
    10,
    4,
  )
  if (skin === 1) {
    stamp(
      `
      ......kkkkkkkkk
      .....kffffffffffkk
      ....kfpppppppppppfk
      ...kpppppppppppppppk
      ..kpppppppppppppppppk
      .kpppppppppppppppppppk
      kpppppppppppppppppppppk
      kppppppppppppkkkkkkkkkkkkkkkk
      .kkkkkkkkkkkfffffffffffffffffk
      ............kkkkkkkkkkkkkkkkk`,
      12,
      2,
    )
  } else if (skin === 2) {
    stamp(
      `
     kkk.......kkk........kkk
     kffk......kfk.......kffk
     .kffk....kfffk.....kffk
     .kfffk..kfffffk...kfffk
     ..kfffkkfffffffkkffffk
     ..kffffffpppfffffffffk
     ..kwwffffpppfffffffffk
     ..kffffffffffffffffffk
     ...kkkkkkkkkkkkkkkkkk`,
      12,
      0,
    )
  } else if (skin === 3) {
    for (const x of [10, 30])
      stamp(
        `
      ..kk
      .kwwk
      .kwwk
      kwwwwk
      kwwwwk
      kuuuuk
      kkkkkk`,
        x,
        2,
      )
  }
  // Chunky photon pistol
  stamp(
    `
     ..........kkk
     .......kkkffkkkkkkk
     ......kuuuuuuuuuukk
     .....kwwwwwwwwwwukk
     .....kuukkkkuuuukkk
     .....kddkaakddddkkk
     ......kkbbbbkkkkkk
     ..kkkkkkkkkk
     .khhhhaakkkk
     khaaabaaakk
     kbaaaaaabk
     kcbbaaaabk
     .kccbbbbk
     ..kkkkkk`,
    27,
    22,
  )
  stamp(
    `
     ....kkkkk
     ..kkhhaaak
     .khhaaaaabk
     kbaaaaaaaabk
     kcbaaaaaabck
     kccbbbbbcck
     .kddcccckk
     ..kkkkkk`,
    7,
    24,
  )
}
