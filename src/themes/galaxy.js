const ink = '#1c253a',
  steel = '#455467',
  alloy = '#89a3aa',
  pale = '#ffe7b0'
const cyan = '#5cfff7',
  ice = '#b9ffff',
  teal = '#008d94',
  sun = '#fff484'
const clay = '#bc6036',
  rust = '#953748',
  ochre = '#fa9737'
const names = {
  0: 'ORBIT',
  1: 'ELIO',
  2: 'LUFT',
  3: 'HAFEN',
  4: 'FUNKE',
  5: 'TITAN',
  6: 'WASSER',
  7: 'MINEN',
  8: 'BOT 7',
  9: 'TAXI',
  10: 'MARKT',
  18: 'RELAIS',
  19: 'OXID',
  21: 'FUNK',
  22: 'AURORA',
  23: 'LAB 3',
  24: 'FLOTTE',
  26: 'RELAY',
  28: 'EIS',
}

export default {
  name: 'Galaxie',
  base: 0,
  sky: '#4b538d',
  fog: '#e4a178',
  ground: '#c8814b',
  wall: '#ad5a37',
  trim: '#394256',
  accent: '#46f6ea',
  build({ box, sign, walls, rand }) {
    function local(x, y, z, a = 0, s = 1) {
      const vx = Math.sin(a),
        vz = Math.cos(a)
      return (u, v, t, w, h, d, c, rot = 0, pitch = 0) =>
        box(
          x + s * (u * vz + t * vx),
          y + s * v,
          z + s * (t * vz - u * vx),
          s * w,
          s * h,
          s * d,
          c,
          a,
          rot,
          pitch,
        )
    }
    function disk(p, y, w, h, c) {
      for (const [a, b] of [
        [1, 0.45],
        [0.8, 0.8],
        [0.45, 1],
      ])
        p(0, y, 0, w * a, h, w * b, c)
    }
    function lifter(x, z, h) {
      const p = local(x, h, z)
      // Tether tracks, transfer cab and a luminous orbital docking collar.
      disk(p, 0.32, 7, 0.65, steel)
      disk(p, 0.75, 6.43, 0.22, cyan)
      for (const k of [-1, 1]) {
        p(k * 1.16, 12, 0, 0.61, 24, 1.14, ink)
        p(k * 1.16, 12, 0, 0.23, 24, 1.18, cyan)
        p(k * 1.16, 29, 0, 0.14, 10, 0.14, alloy)
      }
      for (const y of [2, 8, 14, 20]) p(0, y, 0, 3.7, 0.26, 1.3, ochre)
      p(0, 6, 0, 4.35, 4.37, 3.07, pale)
      p(0, 6.43, 0, 4.47, 1.34, 3.18, ink)
      p(0, 6.57, 0, 4.49, 0.49, 3.19, cyan)
      p(0, 4.41, 0, 4.69, 0.75, 3.25, rust)
      for (let j = 0; j < 20; j++) {
        const a = (Math.PI * j) / 10
        box(
          x + Math.sin(a) * 5.32,
          h + 17,
          z + Math.cos(a) * 5.32,
          1.76,
          0.94,
          0.85,
          j % 5 === 0 ? ochre : steel,
          a,
        )
        box(x + Math.sin(a) * 5.38, h + 16.47, z + Math.cos(a) * 5.38, 1.42, 0.16, 0.49, cyan, a)
      }
      for (const k of [-1, 1]) {
        p(0, 17, k * 2.83, 0.56, 0.58, 4.56, steel)
        p(k * 2.93, 17, 0, 4.46, 0.58, 0.56, steel)
      }
    }
    function freighter(x, y, z, angle, size) {
      const p = local(x, y, z, angle, size)
      // Paired manta fins, a ventral cargo rack and separate ion engines.
      p(0, 0, 0, 3.73, 1.81, 10.64, steel)
      p(0, 0.66, 0.9, 3.01, 1.64, 9.94, pale)
      p(0, 0.22, 5.75, 2.25, 1.15, 3.17, pale)
      p(0, 0.36, 7.37, 1.6, 0.6, 0.18, ice)
      p(0, 1.44, 2.62, 2.71, 1.29, 3.51, ink)
      p(0, 1.63, 2.74, 2.82, 0.54, 3.53, cyan)
      for (let j = 0; j < 4; j++) p(0, -1.16, j * 1.83 - 3.23, 3.27, 0.99, 1.61, j % 2 ? rust : ochre)
      for (const k of [-1, 1]) {
        for (let j = 0; j < 6; j++) {
          const root = k * (2.37 + 1.23 * j)
          p(root, 0.05 + j * 0.25, -j * 0.68, 1.43, 0.79, 7.86 - j * 0.88, j % 3 === 0 ? teal : pale)
          p(root, -0.36 + j * 0.25, -j * 0.68, 1.39, 0.14, 7.79 - j * 0.88, ink)
          p(root, 0.12 + j * 0.25, 3.95 - j * 1.12, 1.39, 0.21, 0.23, cyan)
        }
        p(4.5 * k, 0.16, -3.78, 1.86, 1.54, 5.8, steel)
        p(4.5 * k, 0.16, -6.69, 1.55, 1.29, 0.17, ice)
        p(4.5 * k, 0.16, -7.49, 0.95, 0.92, 1.5, cyan)
        p(4.5 * k, -0.6, -2.36, 0.74, 0.34, 4.82, cyan)
        p(k * 8.83, 2.56, -3.98, 0.49, 3.61, 2.46, teal, -k * 0.42)
        p(k * 9.52, 4.16, -3.98, 0.61, 0.41, 2.56, sun, -k * 0.42)
      }
    }
    function droid(x, z, h, a, size) {
      // Three optical sensors, a telescoping aerial and articulated grippers.
      const p = local(x, h, z, a, size)
      p(0, 3.15, 0, 3.47, 2.38, 2.27, ochre)
      p(0, 3.2, 1.13, 2.24, 1.35, 0.17, ink)
      for (let i = 0; i < 5; i++) p(i * 0.36 - 0.72, 3.2, 1.29, 0.19, 0.78, 0.17, i < 3 ? cyan : steel)
      p(0, 4.58, 0, 0.86, 1.39, 0.85, steel)
      p(0, 5.98, 0, 4.19, 2.46, 2.68, pale)
      p(0, 6.07, 1.34, 3.66, 1.79, 0.31, ink)
      p(0, 6.01, 1.54, 1.14, 1.21, 0.22, teal)
      p(0, 6.01, 1.72, 0.79, 0.78, 0.26, ice)
      p(-1.33, 7.9, 0, 0.14, 1.51, 0.14, ink)
      p(-1.33, 8.74, 0, 0.54, 0.52, 0.56, '#ff5534')
      for (const k of [-1, 1]) {
        p(k * 1.32, 6, 1.56, 0.55, 0.57, 0.25, cyan)
        p(k * 1.09, 1.47, 0, 0.89, 2.12, 1.18, steel)
        p(k * 1.09, 0.44, 0.28, 1.56, 0.89, 2.46, teal)
        p(k * 2.32, 3.78, 0, 1.08, 1.37, 1.69, teal)
        p(k * 2.67, 2.7, 0.09, 0.69, 1.87, 0.82, steel, k * 0.2)
        p(k * 2.83, 1.76, 0.86, 0.81, 0.89, 2.13, pale)
        for (const t of [-1, 1]) p(k * 2.83 + t * 0.37, 1.79, 2, 0.29, 0.88, 0.79, ink)
      }
    }
    function aerial(x, y, z) {
      const p = local(x, y, z)
      disk(p, 0.51, 2.06, 1.02, steel)
      p(0, 3.18, 0, 0.23, 5.32, 0.23, ink)
      for (const v of [1.5, 3.16, 4.27]) {
        p(0, v, 0, 3.3 - v * 0.38, 0.17, 0.23, alloy)
        p(0, v, 0, 0.23, 0.17, 3.3 - v * 0.38, alloy)
      }
      p(0, 5.92, 0, 0.39, 0.39, 0.39, sun)
    }

    walls.forEach(([x, z, w, d, h], i) => {
      const short = h < 3,
        a = w >= d ? (z > 0 ? Math.PI : 0) : x < 0 ? Math.PI / 2 : -Math.PI / 2
      const len = Math.max(w, d),
        depth = Math.min(w, d)
      const col = [clay, pale, '#b76741', '#d98b60', '#ebbb83', '#b95942', '#d99568'][i % 7]
      const glow = [cyan, sun, '#ff7952', ice][i % 4]
      box(x, h / 2, z, w, h, d, short ? steel : col)
      for (const y of [0.22, h - 0.21]) box(x, y, z, w + 0.14, 0.29, d + 0.14, ink)
      if (short) {
        // Insulated fusion cells in open transport cages.
        for (const k of [-1, 1]) {
          box(x + k * w * 0.37, h / 2, z, 0.24, h + 0.05, d + 0.16, alloy)
          box(x, h / 2, z + k * d * 0.37, w + 0.16, h + 0.04, 0.21, alloy)
        }
        box(x, h * 0.55, z, w + 0.069, h * 0.34, d + 0.069, ink)
        box(x, h * 0.55, z, w + 0.072, h * 0.14, d + 0.072, glow)
        for (let j = -w / 2 + 0.24; j < w / 2; j += 0.55)
          box(x + j, h / 2, z, 0.17, h * 0.83, d + 0.13, teal)
        box(x, h + 0.023, z, w * 0.55, 0.062, d * 0.55, clay)
        box(x, h + 0.075, z, w * 0.32, 0.038, d * 0.32, glow)
        return
      }
      for (const dir of [-1, 1])
        for (const side of [-1, 1]) {
          const u = x + dir * (w / 2 - 0.06),
            v = z + side * (d / 2 - 0.06)
          box(u, h / 2, v, 0.34, h, 0.34, steel)
          box(u, h * 0.32, v, 0.38, 0.26, 0.38, glow)
        }
      for (let y = 3.64; y < h - 0.39; y += 2.34) {
        box(x, y, z, w + 0.06, 0.74, d + 0.06, ink)
        box(x, y + 0.07, z, w + 0.09, 0.29, d + 0.09, teal)
        for (let j = -w / 2 + 0.56; j < w / 2 - 0.35; j += 1.03)
          box(x + j, y + 0.08, z, 0.59, 0.22, d + 0.14, rand() < 0.64 ? glow : ink)
        for (let j = -d / 2 + 0.56; j < d / 2 - 0.35; j += 1.03)
          box(x, y + 0.08, z + j, w + 0.14, 0.22, 0.59, rand() < 0.64 ? glow : ink)
      }
      for (let side = 0; side < 4; side++) {
        const span = side % 2 ? depth : len,
          offset = (side % 2 ? len : depth) / 2,
          rot = a + (side * Math.PI) / 2
        const p = local(x + Math.sin(rot) * offset, 0, z + Math.cos(rot) * offset, rot)
        const width = Math.min(span - 0.34, 2.64)
        if (side % 2 === 0) {
          p(0, 1.35, 0.061, width, 2.6, 0.15, steel)
          p(0, 1.25, 0.126, width - 0.29, 2.47, 0.16, ink)
          for (const k of [-1, 1]) {
            p(k * (width * 0.24 - 0.11), 1.19, 0.18, width * 0.39, 2.22, 0.11, alloy)
            p(k * (width * 0.24 - 0.11), 1.62, 0.24, width * 0.31, 0.33, 0.06, teal)
            p(k * (width * 0.24 - 0.11), 0.65, 0.24, width * 0.22, 0.19, 0.06, ink)
          }
          p(0, 2.54, 0.18, width * 0.67, 0.13, 0.14, glow)
          if (side === 0)
            sign(
              x + Math.sin(a) * (offset + 0.25),
              2.95,
              z + Math.cos(a) * (offset + 0.25),
              a,
              Math.min(3.12, len - 0.4),
              0.62,
              names[i],
              glow,
            )
        } else {
          // Vented cooling ducts and segmented power conduits.
          p(0, 1.53, 0.08, width * 0.88, 1.87, 0.18, steel)
          for (let j = 0; j < 5; j++) p(0, 0.89 + j * 0.29, 0.19, width * 0.71, 0.16, 0.083, ink)
          p(0.32, 1.99, 0.23, 0.38, 0.099, 0.063, glow)
        }
      }
      if (i === 0) lifter(x, z, h)
      else if (i === 8 || i === 5) droid(x, z, h, a, i === 8 ? 1.12 : 0.87)
      else if (h >= 6) {
        const p = local(x, h, z, a)
        const span = Math.min(w, d)
        for (let j = 0; j < 4; j++)
          disk(p, 0.26 + j * 0.47, span * (1 - j * 0.16), 0.49, j === 1 ? clay : pale)
        if (i % 2 === 0 || i === 3) aerial(x, h + 1.96, z)
        else disk(p, 2, span * 0.33, 0.32, glow)
      }
    })
    freighter(12, 18, -8, -0.81, 1.09)
    freighter(-10, 15, 12, 1.91, 0.73)
    // Paired suns with stepped, glowing equatorial bands.
    for (const [x, y, z, s, c] of [
      [-7, 21, -34, 5.2, '#ff9945'],
      [4, 25, -35, 3.12, '#ffc270'],
    ]) {
      const p = local(x, y, z, 0, s)
      for (let i = -5; i <= 5; i++) {
        const diameter = 2 * Math.sqrt(1 - (i / 5.5) ** 2)
        disk(p, i * 0.181, diameter, 0.189, i >= 0 ? moonTint(i) : c)
      }
    }
    function moonTint(i) {
      return i > 2 ? '#ffffd3' : '#ffdc76'
    }
    for (let i = 0; i < 110; i++)
      box(
        rand() * 49 - 24.5,
        0.019,
        rand() * 49 - 24.5,
        rand() * 0.83 + 0.12,
        0.021,
        rand() * 0.11 + 0.042,
        i % 2 ? '#97573d' : '#edac68',
        -0.4,
      )
  },
}
