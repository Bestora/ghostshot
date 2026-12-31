const ink = '#150f31',
  steel = '#3e3765',
  azure = '#2876d5',
  coral = '#f62d53',
  orange = '#ff7727',
  gold = '#ffd325',
  pink = '#ff4795',
  aqua = '#32eff6',
  green = '#98ff30',
  ivory = '#fff4cb',
  purple = '#8040cd'
const quarter = Math.PI / 2,
  turn = 2 * Math.PI

export default {
  name: 'Superhelden',
  base: 1,
  sky: '#258ac8',
  fog: '#856ac7',
  ground: '#3a355a',
  wall: '#534479',
  trim: '#fff7db',
  accent: '#ffd52d',
  build({ box, sign, walls, rand }) {
    function at(x, y, z, a = 0) {
      const c = Math.cos(a),
        s = Math.sin(a)
      return (u, v, t, w, h, d, color, spin = 0, tilt = 0) =>
        box(x + u * c + t * s, y + v, z + t * c - u * s, w, h, d, color, a + spin, tilt)
    }
    function burst(t, size, color) {
      for (let j = 0; j < 20; j++) {
        const a = (turn * j) / 20,
          len = size * (0.81 + rand() * 0.45)
        for (const [w, h, c] of [
          [0.22, 1, ink],
          [0.16, 0.9, color],
          [0.09, 0.6, gold],
        ])
          t(
            Math.sin(a) * len * 0.61,
            Math.cos(a) * len * 0.61,
            w === 0.22 ? 0 : 0.18,
            w * size,
            h * len,
            0.13,
            c,
            0,
            -a,
          )
        if (j % 2 === 0)
          t(Math.sin(a) * len * 1.23, Math.cos(a) * len * 1.23, 0.1, 0.23, 0.49, 0.21, gold, 0, -a)
      }
    }
    function bubble(x, y, z, text, tint, boom = false) {
      const a = Math.atan2(-x, -z),
        b = at(x, y, z, a)
      if (boom) burst(b, 5.51, coral)
      else {
        for (let i = 0; i < 3; i++) {
          b(-2.22 - i * 0.55, -2.16 - i * 0.62, 0, 1.63 - i * 0.4, 1.32 - i * 0.21, 0.48, ink)
          b(-2.22 - i * 0.55, -2.16 - i * 0.62, 0.26, 1.28 - i * 0.4, 0.98 - i * 0.21, 0.11, ivory)
        }
      }
      b(0, 0, 0.37, 11, 3.54, 0.48, ink)
      b(0, 0, 0.37, 9.24, 4.87, 0.48, ink)
      b(0, 0, 0.64, 10.48, 3.12, 0.21, ivory)
      b(0, 0, 0.64, 8.94, 4.25, 0.21, ivory)
      sign(x + Math.sin(a) * 0.81, y, z + Math.cos(a) * 0.81, a, 8.9, 2.77, text, tint)
    }

    // The city's guardian wears a comet crest, flared pauldrons and a visor.
    function monument(t) {
      t(0, 0.35, 0, 7.3, 0.74, 6.1, ink)
      t(0, 0.93, 0, 6.72, 0.47, 5.53, gold)
      for (const k of [-1, 1]) {
        t(k * 1.73, 1.84, 0.39, 2.23, 1.39, 3.42, purple)
        t(k * 1.5, 3.64, 0, 1.68, 3.97, 2.11, ink, 0, k * 0.17)
        t(k * 1.61, 2.96, 0, 1.97, 0.91, 2.44, gold, 0, k * 0.17)
        t(k * 1.48, 4.31, 1.01, 1.1, 2.01, 0.26, purple, 0, k * 0.17)
        t(k * 2.7, 8.03, 0, 1.94, 2.11, 3.09, orange)
        t(k * 2.78, 8.83, 0, 2.06, 0.51, 3.24, gold)
        t(k * 2.39, 10.78, 0, 0.94, 1.96, 2.01, purple)
      }
      t(0, 6.83, 0, 4.52, 4.03, 2.96, purple)
      t(0, 5.38, 0, 4.63, 0.69, 3.06, ink)
      t(0, 5.38, 1.59, 1.32, 0.81, 0.26, gold)
      t(0, 7.29, 1.49, 2.5, 2.5, 0.42, ink, 0, 0.785)
      t(0.38, 7.52, 1.78, 1.24, 1.24, 0.23, aqua, 0, 0.785)
      for (let i = 0; i < 3; i++)
        t(-0.61 - i * 0.23, 6.86 + i * 0.37, 1.78, 1.13, 0.21, 0.23, ivory, 0, 0.35)
      t(0, 10.56, 0, 4.29, 3.73, 3.54, orange)
      t(0, 10.62, 1.79, 4.52, 1.69, 0.55, ink)
      t(0, 10.8, 2.09, 3.84, 0.76, 0.14, aqua)
      t(-0.97, 10.83, 2.18, 0.34, 0.81, 0.07, ivory, 0, -0.29)
      for (let j = 0; j < 3; j++) t(0, 12.58 + j * 0.59, -j * 0.65, 1.08, 0.72, 3 - j * 0.53, pink)
      t(-3.52, 6.51, -0.08, 1.56, 3.31, 2.04, ink, 0, -0.49)
      t(-3.49, 5.11, 0.61, 2.02, 1.85, 2.24, orange)
      t(3.82, 10.16, 0, 1.66, 4.03, 1.99, ink, 0, -0.44)
      t(4.41, 12.07, 0, 2.1, 1.01, 2.22, gold)
      t(4.53, 13.61, 0, 2.21, 2.21, 2.22, orange)
      for (let k = -1; k <= 1; k++) t(4.53 + 0.68 * k, 14.61, 0.39, 0.61, 0.94, 1.43, gold)
      t(3.67, 13.5, 1.03, 1.15, 1.19, 0.88, gold)
    }
    // A winged messenger racing between the skyline and the elevated streets.
    function flyer(t) {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 4; j++)
          t(
            -0.56 - j * 0.47,
            1.17 + j * 0.38,
            side * (1.15 + j * 0.69),
            2.72 - j * 0.34,
            0.42,
            1.14,
            j % 2 ? aqua : ivory,
          )
        t(-2.31, side * 0.37, side * 0.49, 3.58, 0.85, 0.82, ink, 0, side * 0.13)
        t(-4.14, side * 0.61, side * 0.49, 1.39, 0.96, 1.02, pink)
        for (let j = 0; j < 3; j++)
          t(
            -7 - j * 1.33,
            side * 0.62,
            side * (0.57 + j * 0.39),
            3.7 + j,
            0.13,
            0.14,
            j % 2 ? ivory : gold,
          )
      }
      t(0.14, 0, 0, 3.7, 1.99, 2.22, pink)
      t(2.33, 0.45, 0, 2.16, 2.11, 2.27, ink)
      t(2.47, 0.53, 0, 2.21, 0.95, 2.36, gold)
      t(3.48, 0.57, 0, 0.32, 0.5, 2.12, aqua)
      t(2.01, -0.74, 1.02, 4.2, 0.92, 0.89, ink)
      t(4.14, -0.74, 1.02, 1.09, 1.26, 1.22, aqua)
    }
    function spill(t) {
      for (let j = 0; j < 5; j++) {
        const a = (j * turn) / 5
        t(Math.sin(a) * 1.03, 1.5, Math.cos(a) * 1.03, 0.86, 3.09, 0.93, green, a)
        t(Math.sin(a) * 2, 3.4, Math.cos(a) * 2, 0.66, 3.27, 0.61, j % 2 ? green : gold, a, -0.65)
      }
      for (let i = 0; i < 23; i++) {
        const a = rand() * turn,
          r = rand() * 3.92,
          w = 0.3 + rand() * 0.71
        t(Math.sin(a) * r, 3 + rand() * 5.71, Math.cos(a) * r, w, w, w, i % 3 ? green : aqua, a, 0.51)
      }
      t(0, 1.07, 0, 3.41, 2.23, 3.41, steel)
      for (let j = 0; j < 3; j++) t(0, 0.21 + j * 0.94, 0, 3.63, 0.19, 3.63, ivory)
      t(0, 1.14, 1.94, 1.32, 1.32, 0.2, gold, 0, 0.785)
      t(0, 1.33, 2.12, 0.27, 0.68, 0.19, ink)
      t(0, 0.72, 2.12, 0.27, 0.27, 0.19, ink)
    }
    const names = {
      0: 'KIOSK',
      2: 'TV',
      3: 'LAB 09',
      5: 'POST',
      6: 'BANK',
      8: 'NOVA',
      9: 'POLIZEI',
      13: 'TOWER',
      16: 'NEWS',
      19: 'CITY',
      22: 'FUNK',
      25: 'PIZZA',
    }
    // Inked panels, illuminated office rows, bold split-colour street entrances.
    walls.forEach(([x, z, w, d, h], i) => {
      const hue = [gold, pink, aqua, green, coral][i % 5]
      const color = [azure, '#8e3b63', '#583fa1', '#126d86', '#bb3d46'][i % 5]
      const low = h < 3
      box(x, h / 2, z, w, h, d, color)
      box(x, 0.15, z, w + 0.14, 0.3, d + 0.14, ink)
      box(x, h - 0.16, z, w + 0.15, 0.35, d + 0.15, ink)
      box(x, h - 0.42, z, w + 0.16, 0.17, d + 0.16, hue)
      for (let j = 0; j < 4; j++) {
        const a = quarter * j,
          l = j % 2 ? d : w,
          v = (j % 2 ? w : d) / 2,
          face = at(x, 0, z, a)
        for (const k of [-1, 1]) face(k * (l * 0.5 - 0.09), h * 0.5, v + 0.024, 0.21, h, 0.08, ink)
        if (low) {
          for (let k = -1; k <= 1; k++) face(k * 0.36, 1.05, v + 0.062, 0.17, 0.89, 0.091, hue, 0, -0.44)
          continue
        }
        const rows = Math.floor((h - 3) / 1.44),
          cols = Math.max(1, Math.floor(l / 1.26))
        for (let k = 0; k < rows; k++) {
          face(0, 3.36 + 1.44 * k, v + 0.038, l - 0.33, 1.1, 0.105, ink)
          for (let b = 0; b < cols; b++) {
            const size = (l - 0.63) / cols
            face(
              (b - (cols - 1) / 2) * size,
              3.42 + 1.44 * k,
              v + 0.123,
              size - 0.16,
              0.73,
              0.081,
              rand() > 0.42 ? hue : steel,
            )
          }
        }
        const front = x * Math.sin(a) + z * Math.cos(a) < 0
        if (!front) {
          face(0, 1.34, v + 0.07, 1.29, 1.29, 0.17, ink, 0, 0.785)
          face(0, 1.34, v + 0.17, 0.86, 0.86, 0.11, hue, 0, 0.785)
          face(0, 1.34, v + 0.23, 0.41, 0.41, 0.07, ink, 0, 0.785)
          continue
        }
        face(0, 1.35, v + 0.065, l - 0.29, 2.42, 0.16, ink)
        face(0, 1.09, v + 0.17, l - 0.64, 1.76, 0.08, steel)
        face(0, 1.09, v + 0.21, 0.13, 1.76, 0.067, ink)
        face(0, 2.68, v + 0.123, l, 0.23, 0.22, hue)
        if (names[i] && (w >= d ? j % 2 === 0 : j % 2 === 1))
          sign(
            x + Math.sin(a) * (v + 0.22),
            2.21,
            z + Math.cos(a) * (v + 0.22),
            a,
            Math.min(l - 0.34, 4.42),
            0.78,
            names[i],
            ivory,
          )
      }
      if (i === 8) monument(at(x, h, z, turn * 0.28))
      if (i === 3) spill(at(x, h, z, -0.75))
      if (i === 16 || i === 22) {
        for (let j = 0; j < 7; j++)
          box(x, h + 0.62 + j * 1.2, z, 2.71 - 0.37 * j, 1.24, 2.71 - 0.37 * j, j % 2 ? coral : ivory)
        for (const k of [-1, 1]) box(x + k * 1.63, h + 5.88, z, 3.4, 0.51, 0.51, ink)
        box(x, h + 8.66, z, 0.81, 0.81, 0.81, gold)
      }
    })
    flyer(at(-1, 15, -9, 0.35))
    flyer(at(2, 12, 16, Math.PI))
    bubble(-14, 14, -20, 'ZACK!', aqua)
    bubble(15, 21, -14, 'BOOM!', gold, true)
    bubble(17, 12, 15, 'POW!', pink, true)
    bubble(-11, 12, 21, 'HUI!', green)
    for (let i = 0; i < 20; i++) {
      const a = (turn * i) / 20,
        x = 34 * Math.sin(a),
        z = 34 * Math.cos(a),
        t = at(x, 0, z, a + Math.PI)
      const h = 10 + rand() * 15
      t(0, h / 2, 0, 7, h, 6, i % 2 ? ink : steel)
      for (let k = 0; k < 4; k++) t(0, h - 2 - k * 1.45, 3.1, 5.64, 0.53, 0.26, k % 2 ? azure : purple)
      t(0, h + 0.66, 0, 4, 1.36, 3.87, ink)
    }
  },
}
