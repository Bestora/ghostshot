const navy = '#332647',
  cream = '#fff1c8',
  gold = '#ffc640',
  rose = '#ec4363',
  jade = '#19b7a3',
  plum = '#8b53c6',
  blue = '#4096e7',
  wood = '#dd9152',
  orange = '#fa733d',
  white = '#fffdf3'
const paints = [rose, blue, gold, jade, plum, orange]
const half = Math.PI / 2

// A small alphabet cut into the faces of the wooden blocks.
const letters = [
  ['01110', '10001', '11111', '10001', '10001'],
  ['11110', '10001', '11110', '10001', '11110'],
  ['01111', '10000', '10000', '10000', '01111'],
  ['10001', '01010', '00100', '01010', '10001'],
  ['11111', '00010', '00100', '01000', '11111'],
  ['01110', '10001', '10001', '10001', '01110'],
]
export default {
  name: 'Spielzeugkiste',
  base: 1,
  sky: '#a6e5ff',
  fog: '#ffd4ba',
  ground: '#88545b',
  wall: '#c57d53',
  trim: '#ffe59e',
  accent: '#38f0c3',
  build({ box, sign, walls, rand }) {
    // Local positive Z always points out of the front of the toy.
    function at(x, y, z, a = 0) {
      const c = Math.cos(a),
        s = Math.sin(a)
      return (u, v, t, w, h, d, color, spin = 0, tilt = 0, pitch = 0) =>
        box(x + u * c + t * s, y + v, z + t * c - u * s, w, h, d, color, a + spin, tilt, pitch)
    }
    function block(x, z, w, d, h, i) {
      const c = paints[i % 6]
      box(x, h / 2, z, w, h, d, wood)
      box(x, h / 2, z, w + 0.035, h - 0.16, d + 0.035, c)
      box(x, h / 2, z, w - 0.19, h + 0.012, d - 0.19, cream)
      for (let j = 0; j < 4; j++) {
        const a = j * half,
          L = j % 2 ? d : w,
          D = j % 2 ? w : d
        const face = at(x, h / 2, z, a)
        face(0, 0, D / 2 + 0.03, L - 0.29, h - 0.31, 0.045, cream)
        const r = Math.min(L - 0.48, h - 0.46) / 5
        const pattern = letters[(i + (j % 2)) % 6]
        pattern.forEach((row, v) => {
          for (const run of row.matchAll(/1+/g)) {
            const n = run[0].length
            face((run.index - 2.5 + n * 0.5) * r, (2 - v) * r, D / 2 + 0.06, n * r, r, 0.04, c)
          }
        })
      }
    }
    function books(x, z, w, d, h, i) {
      const stack = at(x, 0, z, w >= d ? 0 : half)
      const width = Math.max(w, d),
        depth = Math.min(w, d)
      const count = Math.ceil(h / 1.26),
        height = h / count
      for (let j = 0; j < count; j++) {
        const c = paints[(i + j * 5) % 6],
          y = (j + 0.5) * height,
          side = j % 2 ? -1 : 1
        stack(0, y, 0, width - 0.05, height, depth - 0.06, cream)
        for (const k of [-1, 1]) {
          stack(0, y + k * (height * 0.5 - 0.065), 0, width, 0.13, depth, c)
          stack(
            k * (width * 0.5 - 0.48),
            y,
            side * (depth * 0.5 + 0.034),
            0.115,
            height - 0.09,
            0.06,
            gold,
          )
          stack(0, y + 0.12 * k, 0, width - 0.03, 0.031, depth - 0.03, '#e6bb85')
        }
        stack(0, y, side * (depth * 0.5 - 0.07), width, height, 0.17, c)
        stack(0, y, side * (depth * 0.5 + 0.037), width * 0.56, height * 0.44, 0.054, cream)
        stack(0, y, side * (depth * 0.5 + 0.071), width * 0.44, height * 0.15, 0.021, c)
        stack(width * 0.26, y - 0.08, -side * (depth * 0.5), 0.33, 0.07, 0.39, rose)
      }
    }
    function brick(x, z, w, d, h, i) {
      const n = Math.max(1, Math.round(h / 2.1))
      for (let j = 0; j < n; j++) {
        const c = paints[(i + 2 * j) % 6],
          y = ((j + 0.5) * h) / n
        box(x, y, z, w, h / n, d, c)
        box(x, (j * h) / n + 0.07, z, w + 0.032, 0.13, d + 0.032, navy)
        box(x, ((j + 1) * h) / n - 0.09, z, w + 0.036, 0.065, d + 0.036, cream)
        if (j === n - 1) {
          const cols = Math.round(w / 1.4),
            rows = Math.round(d / 1.4)
          for (let a = 0; a < cols; a++)
            for (let b = 0; b < rows; b++) {
              const u = x + w * ((a + 0.5) / cols - 0.5),
                v = z + d * ((b + 0.5) / rows - 0.5)
              box(u, h + 0.063, v, 0.73, 0.13, 0.73, c)
              box(u, h + 0.13, v, 0.47, 0.018, 0.47, cream)
            }
        }
      }
    }
    function pencils(x, z, w, d, h, i) {
      const trim = paints[i % 6]
      box(x, h / 2, z, w, h, d, trim)
      for (const y of [0.23, h - 0.23]) box(x, y, z, w + 0.11, 0.29, d + 0.11, cream)
      const c = at(x, h, z, w > d ? 0 : half)
      for (let j = -2; j <= 2; j++) {
        const height = 2.7 + rand() * 2.2,
          paint = paints[(j + i + 6) % 6]
        const u = j * 0.56,
          v = (j % 2) * 0.48
        c(u, height / 2, v, 0.5, height, 0.5, paint)
        c(u - 0.14, height / 2, v + 0.256, 0.062, height, 0.021, cream)
        c(u, height + 0.14, v, 0.43, 0.28, 0.43, wood)
        c(u, height + 0.39, v, 0.29, 0.26, 0.29, cream)
        c(u, height + 0.64, v, 0.15, 0.25, 0.15, paint)
      }
      for (const side of [-1, 1]) {
        const face = at(x, h / 2, z, (w > d ? 0 : half) + (side < 0 ? Math.PI : 0))
        const b = Math.min(w, d) / 2 + 0.05
        for (let j = -2; j <= 2; j++)
          face(j * 0.59, 0, b, 0.37, 1.9 + 0.38 * (j % 2), 0.07, paints[(j + 7) % 6])
      }
    }
    function teddy(t) {
      const honey = '#c77a46',
        light = '#ffbd7e',
        brown = '#763d36'
      t(0, 2.13, 0, 4.1, 4.1, 3.54, honey)
      t(0, 2, 1.51, 2.8, 2.83, 0.84, light)
      t(0, 5.75, 0, 5.6, 4.08, 4.18, honey)
      t(0, 5.75, 0, 4.5, 4.97, 4.24, honey)
      for (const k of [-1, 1]) {
        t(k * 2.39, 7.63, 0, 2, 2, 1.78, brown)
        t(k * 2.39, 7.63, 0.8, 1.24, 1.21, 0.41, light)
        t(k * 1.27, 6.11, 2.18, 0.54, 0.73, 0.23, navy)
        t(k * 1.27 - 0.11, 6.28, 2.31, 0.2, 0.2, 0.07, white)
        t(k * 1.92, 5.45, 2.13, 0.73, 0.29, 0.09, '#f77c77')
        t(k * 2.31, 2.36, 0.1, 1.48, 2.39, 1.87, honey, 0, k * 0.32)
        t(k * 1.73, 1.07, 1.55, 1.81, 2.14, 2.17, brown)
        t(k * 1.73, 1.04, 2.66, 1.27, 1.32, 0.19, light)
        t(k * 0.73, 3.67, 2.13, 1.21, 1, 0.54, rose, 0, 0.24 * k)
      }
      t(0, 3.67, 2.37, 0.68, 0.75, 0.49, '#ac2149')
      t(0, 5.05, 2.24, 2.42, 1.53, 0.81, cream)
      t(0, 5.38, 2.73, 0.92, 0.57, 0.27, navy)
      t(0, 4.95, 2.71, 0.13, 0.47, 0.13, brown)
      t(0, 4.77, 2.71, 0.8, 0.13, 0.11, brown)
    }
    function robot(t) {
      t(0, 2.22, 0, 3.34, 2.46, 2.11, jade)
      t(0, 2.37, 1.09, 2.54, 1.5, 0.14, navy)
      for (let i = -1; i <= 1; i++) t(i * 0.72, 2.36, 1.21, 0.48, 0.54, 0.24, paints[i + 1])
      t(0, 5, 0, 4.78, 2.88, 2.5, '#87efe6')
      t(0, 5.1, 1.22, 4.12, 2.11, 0.38, navy)
      t(0, 4.62, 1.48, 1.38, 0.19, 0.15, cream)
      t(0, 7, 0, 0.24, 1.54, 0.24, navy)
      t(0, 7.93, 0, 0.9, 0.9, 0.9, rose)
      for (const k of [-1, 1]) {
        t(k * 1.03, 0.62, 0.27, 1.46, 1.24, 2.08, blue)
        t(k * 2.57, 5, 0, 0.58, 1.61, 1.63, rose)
        t(k * 1.16, 5.4, 1.48, 0.67, 0.67, 0.17, gold)
        t(k * 2.3, 2.58 + 0.46 * k, 0, 0.91, 2.04, 1.1, blue, 0, k * 0.4)
        t(k * 2.76, 2.5 + 1.62 * k, 0, 1.12, 1.14, 1.33, rose)
      }
    }
    function duck(t) {
      t(0, 1.24, 0, 4.05, 2.4, 3.39, gold)
      t(0, 3.41, 0.4, 3.19, 2.79, 2.7, '#ffde47')
      t(0, 3.01, 2.01, 2.22, 0.55, 1.32, orange)
      for (const k of [-1, 1]) {
        t(k * 0.81, 3.79, 1.78, 0.42, 0.53, 0.2, navy)
        t(k * 2, 1.51, -0.1, 0.78, 1.15, 2.15, orange)
      }
    }
    function lamp(x, z, h, i) {
      const t = at(x, h, z),
        shade = i === 16 ? rose : jade
      t(0, 0.27, 0, 4, 0.58, 4, navy)
      t(0, 1.8, 0, 0.59, 3.41, 0.59, gold)
      t(0, 3.26, 0, 2.4, 2.12, 2.4, cream)
      for (let j = 0; j < 6; j++) {
        const w = 7.8 - 0.58 * j
        t(0, 3.56 + j * 0.74, 0, w, 0.76, w, j === 0 || j === 5 ? cream : shade)
      }
      t(0, 8.11, 0, 1.1, 1.12, 1.1, gold)
    }
    walls.forEach(([x, z, w, d, h], i) => {
      if (i === 13 || i === 19 || i === 0) pencils(x, z, w, d, h, i)
      else if ([1, 5, 9, 17, 18, 23, 26].includes(i)) books(x, z, w, d, h, i)
      else if ([4, 7, 11, 12, 14, 15, 20, 24].includes(i)) block(x, z, w, d, h, i)
      else brick(x, z, w, d, h, i)
      if (i === 8) teddy(at(x, h, z, half))
      if (i === 3) robot(at(x, h, z, -0.75))
      if (i === 25) duck(at(x, h, z, Math.PI))
      if (i === 16 || i === 22) lamp(x, z, h, i)
    })
    // Wallpaper, a tall mullioned window and a snowy peak in a wooden frame.
    for (let i = 0; i < 4; i++) {
      const a = i * half,
        wall = at(-Math.sin(a) * 37, 0, -Math.cos(a) * 37, a)
      wall(0, 17, 0, 75, 35, 1, '#efa37c')
      wall(0, 4, 0.54, 74, 8, 0.35, '#aa6158')
      wall(0, 8, 0.72, 74, 0.68, 0.38, cream)
      for (let j = -11; j <= 11; j++) wall(j * 3, 21, 0.55, 0.57, 26, 0.14, '#ffc399')
      if (i === 2) continue
      const window = i === 0 || i === 3
      wall(0, 20, 1, 24, 17, 1, wood)
      wall(0, 20, 1.6, 22, 15, 0.24, '#7cd4ff')
      if (window) {
        for (let j = -1; j <= 1; j++) {
          wall(6 * j, 19 + j * 3, 1.83, 5.2, 0.95, 0.18, cream)
          wall(6 * j + 0.2, 19.7 + j * 3, 1.83, 3, 0.75, 0.17, cream)
          wall(j * 5, 20, 2.07, 0.42, 15, 0.5, white)
        }
        wall(0, 20, 2.1, 22, 0.48, 0.5, white)
        wall(0, 12, 2, 25, 1, 2.1, cream)
        for (const k of [-1, 1])
          for (let n = 0; n < 4; n++)
            wall(k * (10 + n * 1.4), 19, 2 + (n % 2), 1.6, 22, 1.31, n % 2 ? jade : '#25819d')
      } else {
        for (let j = 0; j < 10; j++)
          wall(0, 13 + j, 1.8, 20 - 1.83 * j, 1.05, 0.29, j > 6 ? white : '#387596')
        wall(6.5, 23, 1.84, 4.2, 4.2, 0.38, gold)
      }
    }
    // A giant corduroy couch just beyond the south edge of the play rug.
    const sofa = at(0, 0, 31.8, Math.PI)
    sofa(0, 4.1, 0, 37, 5.6, 10, '#246b87')
    sofa(0, 10, -3, 35, 14, 4.8, '#258d9a')
    for (let i = -1; i <= 1; i++) {
      sofa(i * 10, 8, 1.1, 9.85, 3.84, 7.8, '#4dddca')
      sofa(i * 10, 13, -1.7, 9.85, 8.84, 3.22, '#29c8c0')
      for (let j = -1; j <= 1; j++) sofa(i * 10 + j * 3, 13, 0.08, 0.54, 0.54, 0.39, '#1b8595')
    }
    for (const k of [-1, 1]) {
      sofa(k * 17, 9, 0, 4.66, 7.22, 10.15, '#2cbfaf')
      sofa(k * 11, 12.8, 2, 6.68, 6.68, 2.76, k === 1 ? rose : gold, 0, k * 0.32)
      sofa(k * 11, 12.8, 3.47, 3, 3, 0.24, cream, 0, k * 0.84)
    }
  },
}
