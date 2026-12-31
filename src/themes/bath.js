const gold = '#ffcb24',
  cream = '#fff4c2',
  lemon = '#ffeb53',
  orange = '#ff7832',
  coral = '#ff7e9c',
  ink = '#1c2854',
  white = '#f6ffff',
  steel = '#91bbd8',
  pool = '#47d5ef',
  navy = '#297bb9',
  mint = '#53e7ba'
const paints = [coral, mint, '#af83fc', pool, '#ffa969', lemon]

export default {
  name: 'Schaumbad',
  sky: '#affaff',
  fog: '#cbf6fb',
  ground: '#7ccdd1',
  wall: '#3a88a6',
  trim: '#baf4fa',
  accent: '#fcf479',
  build({ box, sign, walls, rand }) {
    // Model-space +Z is the beak. Scale and yaw let every duck watch the tub.
    function duck(x, y, z, a, scale, hat) {
      const c = Math.cos(a),
        s = Math.sin(a)
      function part(u, v, t, w, h, d, color, spin = 0) {
        box(
          x + scale * (c * u + s * t),
          y + scale * v,
          z + scale * (c * t - s * u),
          w * scale,
          h * scale,
          d * scale,
          color,
          a,
          spin,
        )
      }
      part(0, 0.27, -0.1, 3.8, 0.54, 4.2, gold)
      part(0, 1.12, -0.14, 4.48, 1.39, 4.64, gold)
      part(0, 1.9, -0.08, 3.77, 0.52, 3.86, lemon)
      part(0, 1.93, -2.14, 1.36, 0.71, 1.4, gold)
      part(0, 2.38, -2.6, 0.96, 0.52, 0.62, lemon)
      part(0, 2.55, 1.12, 2.71, 1.31, 2.54, gold)
      part(0, 3.45, 1.12, 2.44, 0.63, 2.25, lemon)
      part(0, 2.25, 2.72, 1.8, 0.36, 0.95, orange)
      part(0, 2.45, 2.73, 2.09, 0.21, 1.19, '#ff9944')
      part(0, 2.26, 3.22, 1.14, 0.074, 0.045, '#b33a32')
      for (const k of [-1, 1]) {
        part(k * 2.15, 1.29, -0.28, 0.75, 1, 2.69, lemon, k * 0.12)
        part(k * 2.31, 1.5, -1.23, 0.5, 0.75, 1.54, lemon)
        part(k * 0.66, 2.97, 2.43, 0.37, 0.45, 0.12, ink)
        part(k * 0.61, 3.07, 2.5, 0.13, 0.14, 0.05, white)
        part(k * 1.35, 2.98, 1.77, 0.16, 0.41, 0.38, ink)
        part(k * 1.45, 3.07, 1.8, 0.06, 0.12, 0.1, white)
        part(k * 1.1, 2.55, 2.41, 0.4, 0.19, 0.09, coral)
        part(k * 0.46, 2.575, 2.83, 0.11, 0.056, 0.16, '#ba4436')
      }
      if (hat === 'captain') {
        part(0, 3.79, 1.41, 3.06, 0.21, 3.2, ink)
        part(0, 4.11, 1.15, 2.75, 0.52, 2.5, navy)
        part(0, 4.48, 1.15, 3.23, 0.39, 2.84, white)
        part(0, 4.11, 2.46, 0.75, 0.49, 0.11, gold)
        part(0, 4.11, 2.53, 0.39, 0.2, 0.04, ink)
      } else if (hat === 'diver') {
        part(0, 2.96, 1.17, 2.87, 0.29, 2.84, coral)
        for (const k of [-1, 1]) {
          part(k * 0.7, 2.97, 2.63, 1.24, 0.89, 0.23, ink)
          part(k * 0.7, 2.97, 2.77, 0.98, 0.64, 0.12, navy)
          part(k * 0.73, 3.1, 2.849, 0.72, 0.11, 0.07, pool, -0.36)
        }
        part(1.48, 3.25, 1.05, 0.24, 2.25, 0.25, coral)
        part(1.48, 4.35, 1.05, 0.39, 0.4, 0.42, white)
      } else {
        for (const k of [-1, 1]) part(k * 0.46, 3.95, 1, 0.75, 0.58, 0.52, coral, k * 0.38)
        part(0, 3.92, 1, 0.41, 0.39, 0.69, '#d6347f')
      }
    }
    // Grouted tile backdrop, shampoo shelves and a wall-mounted shower head.
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        c = Math.cos(a),
        s = Math.sin(a)
      const tile = (u, y, v, w, h, d, color) => box(u * c + v * s, y, v * c - u * s, w, h, d, color, a)
      tile(0, 10, -29, 58, 20, 1, steel)
      for (let row = 0; row < 5; row++)
        for (let j = -7; j <= 7; j++) {
          const color = row === 2 ? ((j + i) % 2 ? navy : pool) : (row + j) % 2 ? '#b6edf8' : '#dffbff'
          tile(j * 4, row * 4 + 2, -28.5, 3.93, 3.93, 0.19, color)
        }
      tile(0, 20, -28.5, 58, 0.38, 0.76, white)
      if (i === 1 || i === 3) {
        tile(0, 8, -27.8, 1.15, 16, 0.91, steel)
        tile(0, 16, -24, 1.31, 1.31, 8.5, steel)
        tile(0, 15, -20, 1.3, 1.9, 1.3, steel)
        tile(0, 14, -20, 4.7, 0.76, 4.7, white)
        tile(0, 13.61, -20, 4.5, 0.25, 4.5, navy)
        for (let j = 0; j < 20; j++) {
          const u = rand() * 4 - 2,
            v = rand() * 4 - 22
          tile(u, 13.4, v, 0.23, 0.22, 0.23, steel)
          tile(u, 8 + rand() * 5, v, 0.1, rand() + 0.39, 0.1, pool)
        }
      }
    }
    for (let i = -12; i <= 12; i++) {
      box(2 * i, 0.005, 0, 0.043, 0.009, 52, '#469eb3')
      box(0, 0.005, 2 * i, 52, 0.009, 0.043, '#469eb3')
    }
    // Stacks of folded towels, pump bottles, sponges and foamy bars.
    walls.forEach(([x, z, w, d, h], i) => {
      const tint = paints[i % paints.length]
      if (i === 0 || i === 1 || i === 8 || i % 4 === 2 || i === 13) {
        const n = Math.ceil(h / 1.33),
          dy = h / n
        for (let j = 0; j < n; j++) {
          const y = dy * (j + 0.5)
          box(x, y, z, w, dy, d, paints[(i + j) % paints.length])
          box(x, y, z, w + 0.055, 0.087, d + 0.055, white)
          for (const k of [-1, 1]) box(x + k * w * 0.35, y, z, w * 0.046, dy - 0.08, d + 0.08, cream)
        }
      } else if (h > 4) {
        box(x, h * 0.5, z, w, h, d, tint)
        box(x, h * 0.48, z, w + 0.04, h * 0.42, d + 0.04, white)
        box(x, h * 0.46, z, w + 0.08, h * 0.15, d + 0.08, tint)
        box(x, h - 0.41, z, w + 0.07, 0.82, d + 0.07, ink)
        box(x, h - 0.42, z, w + 0.1, 0.18, d + 0.1, steel)
        box(x, h + 0.37, z, w * 0.22, 0.77, d * 0.22, white)
        box(x + 0.37, h + 0.85, z, w * 0.8, 0.33, 0.79, ink)
        box(x + 0.65 + w * 0.31, h + 0.67, z, 0.27, 0.39, 0.76, ink)
      } else {
        box(x, h / 2, z, w, h, d, tint)
        box(x, h * 0.85, z, w + 0.063, h * 0.13, d + 0.063, cream)
        for (let j = 0; j < 9; j++) {
          const size = 0.1 + rand() * 0.23
          for (const k of [-1, 1])
            box(
              x + (rand() - 0.5) * (w - 0.32),
              0.25 + rand() * (h * 0.54),
              z + (k * d) / 2,
              size,
              size,
              0.05,
              '#e57457',
            )
        }
      }
    })
    const perch = (i, hat) => {
      const [x, z, , , h] = walls[i]
      duck(x, h, z, Math.atan2(-x, -z), 1, hat)
    }
    perch(0, 'captain')
    perch(1, 'diver')
    duck(-2, 8.12, -19, 0.23, 0.64, 'bow')
    duck(0, 3.91, 22, Math.PI, 0.48, 'bow')
    // Soap bubbles with a glint and a pink underside gather near the ceiling.
    for (let i = 0; i < 62; i++) {
      const x = rand() * 52 - 26,
        z = rand() * 52 - 26,
        y = 11 + rand() * 12,
        r = 0.26 + rand() * 0.75
      box(x, y, z, r, r, r, '#a4f6ff')
      box(x, y - r * 0.43, z, r * 0.78, r * 0.2, r * 1.04, '#ffcefc')
      box(x - r * 0.26, y + r * 0.24, z, r * 0.29, r * 0.3, r * 1.05, white)
    }
    sign(0, 12, -28.27, 0, 10, 2.4, 'QUACK!', lemon)
  },
}
