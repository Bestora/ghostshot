import { costumes, costume } from './costumes.js'
// Original performers for the lobby and player billboards. Shapes are
// scan-converted to a tiny integer grid so even the diagonal locks stay crisp.
export function idol(canvas, slot, skin, palette) {
  const width = 56,
    height = 49
  canvas.width = width
  canvas.height = height
  const pixels = Array(width * height).fill(null)
  const put = (x, y, w, h, c) => {
    for (let i = y; i < y + h; i++)
      for (let j = x; j < x + w; j++)
        if (i >= 0 && i < height && j >= 0 && j < width) pixels[i * width + j] = c
  }
  function poly(c, ...p) {
    for (let y = 0; y < height; y++) {
      const cuts = []
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if (p[i + 1] > y === p[j + 1] > y) continue
        cuts.push(Math.round(p[i] + ((y - p[i + 1]) * (p[j] - p[i])) / (p[j + 1] - p[i + 1])))
      }
      cuts.sort((a, b) => a - b)
      for (let i = 0; i < cuts.length; i += 2) put(cuts[i], y, cuts[i + 1] - cuts[i], 1, c)
    }
  }
  function patch(x, y, w, h, c) {
    put(x + 1, y, w - 2, h, c)
    put(x, y + 1, w, h - 2, c)
  }
  const [light, mid, dark, deep, ice] = Array.isArray(palette[0]) ? palette[slot] : palette
  const ink = '#100d2b',
    jacket = '#343057',
    white = '#fffcff',
    gold = '#ffd45c',
    rose = '#ff5389'
  const [hair, shade, shine, face, shadow, blush] = [
    ['#bfccff', '#7165bc', '#fffaff', '#ffd9b9', '#ed947f', '#ff867f'],
    ['#ec3d68', '#891956', '#ff9e73', '#efae7a', '#b75753', '#e56858'],
    ['#bc7cf4', '#65378f', '#ffd5ff', '#ffdbb0', '#ec906a', '#fc7a88'],
    ['#ffb74c', '#a7454c', '#fff0a1', '#b4694b', '#713452', '#e26762'],
    ...costumes.map(([, ...colors]) => colors),
  ][skin - 4]
  const guest =
    skin >= 8
      ? costume(skin, {
          patch,
          put,
          poly,
          ink,
          white,
          gold,
          rose,
          light,
          mid,
          deep,
          hair,
          shade,
          shine,
          ice,
        })
      : null
  // Distinct silhouettes: sleek bob, windswept spikes, long lilac curls, high puff.
  if (guest) guest.back()
  else if (skin === 4) {
    poly(shade, 13, 13, 24, 16, 24, 32, 14, 34, 8, 32, 14, 27, 11, 26)
    poly(hair, 14, 19, 19, 18, 18, 29, 12, 31, 15, 26)
    poly(shade, 30, 16, 39, 14, 44, 28, 47, 31, 36, 32)
  } else if (skin === 5) {
    poly(
      shade,
      24,
      6,
      9,
      8,
      16,
      11,
      6,
      14,
      12,
      18,
      5,
      21,
      12,
      23,
      9,
      29,
      21,
      24,
      37,
      29,
      43,
      24,
      40,
      20,
      45,
      17,
      40,
      13,
      43,
      7,
      33,
      10,
    )
    poly(hair, 27, 9, 14, 10, 19, 13, 9, 15, 16, 17, 11, 20, 22, 18)
  } else if (skin === 6) {
    poly(
      shade,
      15,
      13,
      37,
      12,
      43,
      23,
      41,
      29,
      49,
      35,
      43,
      37,
      46,
      40,
      36,
      40,
      31,
      33,
      16,
      39,
      7,
      37,
      10,
      33,
      6,
      31,
      11,
      27,
      9,
      23,
    )
    poly(hair, 14, 18, 20, 20, 16, 29, 18, 33, 11, 36, 13, 30, 9, 30, 13, 26)
    poly(hair, 35, 16, 40, 23, 39, 30, 45, 35, 38, 33)
    patch(10, 9, 11, 12, hair)
    patch(9, 11, 8, 7, shine)
  } else {
    patch(13, 2, 14, 10, shade)
    patch(10, 4, 10, 8, hair)
    patch(15, 1, 10, 8, hair)
    patch(14, 3, 6, 3, shine)
    patch(17, 9, 10, 5, mid)
    poly(shade, 15, 14, 38, 12, 41, 23, 37, 30, 30, 25, 17, 32, 12, 26)
  }
  // Sneakers, trousers and a split jacket with different lapels.
  poly(ink, 21, 35, 34, 35, 37, 44, 40, 45, 40, 48, 31, 48, 28, 41, 24, 47, 14, 47, 14, 44, 18, 42)
  put(17, 44, 6, 2, light)
  put(32, 45, 7, 2, light)
  put(20, 41, 5, 2, jacket)
  put(31, 42, 5, 2, jacket)
  poly(deep, 21, 27, 33, 27, 38, 39, 33, 41, 26, 38, 19, 41, 15, 40)
  poly(mid, 21, 26, 34, 27, 36, 37, 28, 35, 18, 38)
  poly(ink, 22, 28, 32, 28, 31, 38, 25, 38)
  put(25, 36, 7, 2, light)
  put(27, 36, 3, 2, white)
  if (guest) guest.coat()
  else if (skin === 4) {
    patch(16, 26, 22, 5, light)
    put(20, 27, 15, 2, ice)
    put(24, 30, 1, 5, white)
    put(31, 30, 1, 4, white)
  } else if (skin === 5) {
    poly(jacket, 16, 24, 28, 32, 31, 35, 21, 32)
    poly(light, 17, 25, 26, 30, 24, 31, 19, 29)
    put(27, 31, 3, 2, gold)
    put(32, 33, 2, 2, gold)
  } else if (skin === 6) {
    poly(ice, 20, 27, 23, 27, 32, 36, 29, 36)
    poly(light, 33, 27, 36, 27, 26, 36, 23, 36)
    put(18, 36, 19, 2, gold)
    patch(26, 35, 5, 4, rose)
  } else {
    patch(17, 27, 21, 5, gold)
    poly(light, 16, 27, 23, 27, 29, 32, 34, 28, 38, 28, 31, 34, 25, 34)
    put(27, 33, 3, 2, ice)
  }
  // Chunky sleeve, gloved fist and player-tinted pulse pistol.
  poly(dark, 21, 28, 17, 27, 12, 33, 15, 38, 21, 38, 22, 33)
  poly(light, 20, 28, 17, 28, 14, 32, 17, 34, 21, 31)
  patch(14, 34, 7, 5, ink)
  put(15, 34, 4, 2, mid)
  patch(34, 30, 9, 7, dark)
  patch(35, 30, 7, 5, light)
  patch(39, 29, 6, 6, jacket)
  patch(40, 25, 13, 6, ink)
  put(41, 25, 9, 2, ice)
  put(43, 27, 9, 2, mid)
  put(46, 27, 2, 2, white)
  put(51, 25, 2, 5, jacket)
  put(42, 31, 3, 4, ink)
  put(51, 26, 1, 3, '#9894c9')
  put(42, 30, 7, 1, '#9791c8')
  patch(39, 30, 5, 5, '#777099')
  put(40, 30, 3, 2, ice)
  put(40, 33, 3, 1, mid)
  put(17, 36, 3, 1, '#9894c9')
  // Face and eyes.
  poly(shadow, 17, 11, 36, 11, 40, 17, 38, 24, 32, 28, 24, 28, 17, 24)
  poly(face, 18, 12, 36, 12, 39, 17, 37, 24, 32, 27, 25, 27, 19, 23)
  patch(15, 19, 5, 5, shadow)
  for (const x of [22, 33]) {
    const wink =
      (skin === 9 && x === 33) ||
      (skin === 13 && x === 22) ||
      (skin === 5 && x === 33) ||
      (skin === 6 && x === 22)
    put(x - 2, 15, 5, 1, shade)
    if (wink) {
      put(x - 2, 19, 5, 1, ink)
      put(x - 3, 20, 2, 1, ink)
      put(x + 2, 20, 2, 1, ink)
    } else {
      put(x - 3, 17, 7, 2, ink)
      put(x === 22 ? x - 4 : x + 3, 16, 2, 2, ink)
      put(x - 2, 19, 5, 3, white)
      put(x - 1, 18, 4, 5, ink)
      put(x, 20, 3, 2, dark)
      put(x, 21, 2, 1, light)
      put(x - 1, 18, 2, 2, white)
    }
    put(x === 22 ? 18 : 35, 23, 3, 1, blush)
  }
  put(27, 24, 4, 1, ink)
  if (skin === 4 || skin === 7) put(30, 23, 1, 1, ink)
  else put(28, 25, 2, 1, rose)
  // Shared bangs with an accent streak in the player's colour.
  poly(
    shade,
    12,
    12,
    15,
    9,
    20,
    6,
    32,
    5,
    39,
    9,
    42,
    14,
    40,
    23,
    37,
    16,
    32,
    12,
    33,
    16,
    27,
    13,
    23,
    16,
    21,
    14,
    17,
    24,
    13,
    21,
  )
  poly(
    hair,
    13,
    13,
    19,
    7,
    33,
    6,
    38,
    9,
    41,
    14,
    40,
    19,
    37,
    14,
    31,
    10,
    32,
    14,
    28,
    12,
    23,
    15,
    23,
    12,
    17,
    19,
    16,
    22,
    14,
    18,
  )
  poly(shine, 16, 12, 21, 8, 26, 8, 22, 10, 25, 10, 19, 13, 20, 11)
  put(34, 9, 3, 2, shine)
  poly(light, 26, 6, 31, 6, 29, 11, 25, 16, 27, 10)
  if (guest) guest.head()
  else if (skin === 4) {
    for (const k of [-1, 1]) {
      const x = k < 0 ? 14 : 39
      poly(ink, x, 1, x - k * 11, 8, x + k * 2, 14)
      poly(mid, x - k, 4, x - k * 8, 8, x + k, 12)
      poly(ice, x - k, 6, x - k * 5, 9, x - k, 11)
    }
    patch(11, 15, 7, 9, ink)
    patch(12, 16, 5, 7, mid)
    put(13, 18, 3, 2, ice)
    put(17, 13, 4, 1, rose)
    put(17, 15, 3, 1, rose)
  } else if (skin === 5) {
    for (const k of [-1, 1]) {
      const x = k < 0 ? 13 : 39
      poly(gold, x, 2, x + k * 3, 6, x + k * 2, 11, x - k * 4, 12, x - k * 5, 9, x, 7)
      put(x - 1, 7, 3, 2, '#fff6b8')
    }
    poly(hair, 21, 7, 20, 3, 26, 6, 31, 2, 34, 6)
    patch(12, 15, 6, 8, ink)
    put(14, 16, 2, 6, light)
  } else if (skin === 6) {
    for (const [x, y] of [
      [14, 9],
      [17, 12],
      [13, 15],
      [10, 12],
    ])
      patch(x - 2, y - 2, 5, 5, rose)
    patch(12, 10, 5, 5, gold)
    put(13, 11, 2, 2, white)
    put(15, 17, 1, 7, gold)
    patch(13, 22, 5, 4, ice)
    patch(37, 13, 4, 4, light)
  } else {
    poly(shade, 16, 16, 22, 13, 19, 19, 15, 23)
    patch(11, 15, 8, 10, ink)
    patch(12, 16, 6, 8, light)
    patch(13, 17, 4, 6, deep)
    put(14, 18, 2, 4, ice)
    put(17, 23, 2, 3, ink)
    put(18, 25, 5, 1, ink)
    put(22, 24, 3, 2, ink)
    put(36, 10, 5, 1, white)
    put(38, 8, 1, 5, white)
  }
  // One-pixel outline includes detached strands and the blaster.
  const c = canvas.getContext('2d')
  for (let i = 0; i < pixels.length; i++) {
    const color = pixels[i] || ([i + 1, i - 1, i + width, i - width].some((j) => pixels[j]) ? ink : null)
    if (!color) continue
    c.fillStyle = color
    c.fillRect(i % width, Math.floor(i / width), 1, 1)
  }
}
