const ink = '#20143f',
  plum = '#4a257a',
  halo = '#c596ff',
  cream = '#fff0c8',
  white = '#fff7ff',
  pink = '#ff4e97',
  orange = '#ff8856',
  lemon = '#ffe45c',
  mint = '#55ffb4',
  blue = '#43cbff',
  violet = '#aa64ff'
const spectrum = [pink, orange, lemon, mint, blue, violet]
const tau = Math.PI * 2

export default {
  name: 'Regenbogen',
  base: 0,
  sky: '#161047',
  fog: '#583296',
  ground: '#48306f',
  wall: '#8043bc',
  trim: '#ff93ca',
  accent: '#65ffeb',
  build({ box, sign, walls, rand }) {
    function at(x, y, z, a = 0) {
      const c = Math.cos(a),
        s = Math.sin(a)
      return (u, v, t, w, h, d, color, spin = 0, tilt = 0) =>
        box(x + u * c + t * s, y + v, z + t * c - u * s, w, h, d, color, a + spin, tilt)
    }
    function sparkle(add, x, y, z, size, c) {
      add(x, y, z, size, 0.135 * size, 0.14 * size, c)
      add(x, y, z, size * 0.127, size * 1.35, 0.17 * size, c)
      add(x, y, z, 0.35 * size, 0.4 * size, 0.21 * size, white)
    }
    function cloud(add, x, y, z, r) {
      add(x, y, z, 8 * r, 1.35 * r, 2.4 * r, '#9573e3')
      add(x, y + 0.62 * r, z, 9 * r, 1.15 * r, 2.6 * r, halo)
      for (let j = -1; j <= 1; j++)
        add(x + j * 2.35 * r, y + 1.53 * r, z, 3.54 * r, (j === 0 ? 3.43 : 2.1) * r, 2.58 * r, white)
    }
    // A glittering swath of stars sweeps diagonally through the whole sky.
    for (let i = 0; i < 196; i++) {
      const a = (i / 195) * Math.PI
      const x = Math.cos(a) * 39 + rand() * 5 - 2,
        z = 15 * Math.cos(a) + rand() * 12 - 6
      const y = 7 + 32 * Math.sin(a) + rand() * 4
      const r = 0.19 + rand() ** 3 * 0.89
      if (i % 11 === 0) sparkle(box, x, y, z, r * 1.9, lemon)
      else box(x, y, z, r, r, r, i % 4 === 0 ? white : spectrum[i % 6])
    }
    // Two distant sugar rainbows have a solid pixel stair-step silhouette.
    for (const dir of [-1, 1]) {
      const arc = at(0, 0, dir * 30, dir < 0 ? 0 : Math.PI)
      for (let j = -18; j <= 18; j++) {
        const y = 24 - 0.051 * j * j
        for (let band = 0; band < 6; band++)
          arc(j * 1.26, y - band * 0.92, 0, 1.28, 0.94, 1.75, spectrum[band])
        if (j % 5 === 1) sparkle(arc, j * 1.26, y + 1.65, 0, 1.4, cream)
      }
      for (const side of [-1, 1]) cloud(arc, 22 * side, 3, 1, 1.75)
    }
    for (const side of [-1, 1]) {
      const fringe = at(31 * side, 0, 0, (-side * Math.PI) / 2)
      for (let j = 0; j < 21; j++)
        sparkle(fringe, rand() * 51 - 25, 8 + rand() * 18, 0, rand() * 1.2 + 0.49, j % 2 ? lemon : blue)
      for (let i = -1; i <= 1; i++) cloud(fringe, i * 18, 6 + rand() * 7, 0, 1.42)
    }

    function palace(a) {
      // A violet cat-shaped observatory. Its green eyes are two arched windows.
      a(0, 0.27, 0, 9.3, 0.54, 6.6, plum)
      a(0, 0.62, 0, 9.6, 0.19, 6.8, lemon)
      a(0, 3.65, 0, 8.35, 6.05, 5.62, '#7253d2')
      a(0, 3.95, 0, 9.45, 3.66, 5.58, '#7253d2')
      a(0, 6.71, 0, 7.24, 0.53, 5.62, violet)
      for (const k of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          a(k * (3.46 + 0.28 * j), 6.62 + j * 0.72, 0, 2.92 - 0.62 * j, 0.74, 4.52, violet)
          if (j < 3) a(k * (3.46 + 0.28 * j), 6.61 + j * 0.68, 2.34, 1.94 - 0.64 * j, 0.71, 0.24, pink)
        }
        for (const face of [-1, 1]) {
          const z = face * 2.86
          a(k * 2.25, 4.12, z, 2.08, 2.11, 0.22, ink)
          a(k * 2.25, 4.98, z, 1.46, 1.06, 0.22, ink)
          a(k * 2.25, 4.22, z + 0.13 * face, 1.62, 1.76, 0.14, mint)
          a(k * 2.25, 4.22, z + 0.21 * face, 0.42, 1.79, 0.15, ink)
          a(k * 2.25 - 0.36, 4.74, z + 0.33 * face, 0.43, 0.48, 0.12, white)
          for (let n = 0; n < 2; n++)
            a(k * 3.97, 2.57 + n * 0.42, z, 2.91, 0.16, 0.28, cream, 0, k * (n - 0.5) * 0.51)
          a(k * 0.51, 2.13, z, 0.91, 0.24, 0.31, cream, 0, k * 0.46)
        }
        a(k * 3.44, 1.84, 2.89, 1.41, 0.4, 0.21, pink)
        a(k * 4.3, 9.34, 0, 0.62, 0.76, 0.62, lemon)
      }
      a(0, 2.94, 2.96, 1.09, 0.55, 0.49, pink)
      a(0, 2.58, 2.99, 0.53, 0.31, 0.54, pink)
      a(0, 7.44, 0, 3.32, 1, 3.39, lemon)
      for (let j = -1; j <= 1; j++) a(j * 1.36, 8.15, 0, 0.56, j ? 1.54 : 2.27, 3.25, lemon)
      a(0, 7.89, 1.76, 0.74, 0.74, 0.2, pink, 0, 0.785)
      sparkle(a, 0, 10, 0, 1.8, lemon)
    }
    function fish(t, shade) {
      t(0, 1.93, 0, 0.15, 3.93, 0.15, cream)
      t(0, 4.35, 0, 4.4, 2.46, 1.89, shade)
      t(0, 4.35, 0, 5.33, 1.47, 1.45, shade)
      t(0.08, 4.35, 0, 1.02, 2.56, 1.97, white)
      t(0.82, 4.35, 0, 0.29, 2.53, 1.96, plum)
      for (const side of [-1, 1]) {
        t(-3.29, 4.35 + side * 0.56, 0, 2, 0.97, 1.15, shade, 0, -side * 0.51)
        t(1.69, 4.58, side * 0.99, 0.69, 0.78, 0.21, ink)
        t(1.83, 4.72, side * 1.14, 0.28, 0.3, 0.11, white)
        t(-1.04, 4.35 + side * 1.31, 0, 1.27, 0.83, 0.94, lemon, 0, -side * 0.34)
      }
      sparkle(t, 3.1, 5.77, 0, 1.15, cream)
    }
    function candy(t, c) {
      t(0, 2.46, 0, 0.54, 4.93, 0.54, cream)
      for (let j = 0; j < 12; j++) {
        const a = (tau * j) / 12
        t(
          Math.sin(a) * 1.62,
          6.73 + Math.cos(a) * 1.62,
          0,
          1.31,
          2.21,
          1.18,
          j % 2 ? white : c,
          0,
          -a + 0.28,
        )
      }
      t(0, 6.73, 0, 1.46, 1.46, 1.39, lemon, 0, 0.78)
    }
    function planet(add) {
      add(0, 5, 0, 6.55, 4.9, 4.9, pink)
      add(0, 5, 0, 4.9, 6.55, 4.9, '#ffb071')
      add(0, 5, 0, 4.9, 4.9, 6.55, '#ff73bc')
      for (let j = 0; j < 34; j++) {
        const a = (tau * j) / 34
        add(
          5.05 * Math.cos(a),
          4.6 + Math.cos(a) * 1.27,
          5.05 * Math.sin(a),
          1.08,
          0.41,
          1.04,
          j % 3 ? lemon : cream,
          a,
        )
      }
      sparkle(add, 2.88, 8.56, 0.3, 1.51, blue)
    }

    const labels = {
      0: 'MIAU',
      2: 'SODA',
      3: 'ORBIT',
      5: 'ZUCKER',
      7: 'MOCHI',
      8: 'BLUBB',
      10: 'BONBON',
      18: 'POP',
      21: 'KARAMELL',
      24: 'LUNA',
    }
    walls.forEach(([x, z, w, d, h], i) => {
      const hue = spectrum[(i * 5 + 2) % 6],
        low = h < 3
      const icing = i % 2 ? cream : '#ffcde7'
      const body = [plum, '#bf4486', '#624eae', '#276f93', '#ae5676'][i % 5]
      box(x, h / 2, z, w, h, d, body)
      box(x, 0.15, z, w + 0.14, 0.26, d + 0.14, hue)
      box(x, h - 0.16, z, w + 0.17, 0.34, d + 0.17, icing)
      if (low) {
        // Wafer sandwiches with a vivid layered filling.
        for (let k = 0; k < 6; k++)
          box(x, h * 0.32 + k * 0.143, z, w + 0.04, 0.145, d + 0.04, spectrum[k])
        for (let j = 0; j < 8; j++)
          box(
            x + (rand() - 0.5) * (w - 0.49),
            h + 0.032,
            z + (rand() - 0.5) * (d - 0.49),
            0.25,
            0.04,
            0.087,
            spectrum[j % 6],
            rand() * 3,
          )
        return
      }
      for (const face of [0, 1, 2, 3]) {
        const a = (tau * face) / 4,
          span = face % 2 ? d : w,
          v = (face % 2 ? w : d) / 2
        const local = at(x, 0, z, a)
        const n = Math.floor(span / 0.69)
        for (let j = 0; j < n; j++) {
          const drop = 0.26 + rand() * 0.63
          local(
            span * ((j + 0.5) / n - 0.5),
            h - 0.29 - drop / 2,
            v + 0.028,
            (span / n) * 0.81,
            drop,
            0.087,
            icing,
          )
        }
        for (const k of [-1, 1]) {
          local(k * (span / 2 - 0.17), h / 2, v + 0.03, 0.17, h - 0.35, 0.091, hue)
          local(k * (span / 2 - 0.35), h / 2, v + 0.05, 0.08, h - 0.49, 0.11, halo)
        }
        const forward = face % 2 ? x * Math.sin(a) < 0 : z * Math.cos(a) < 0
        if (!forward || span < 2.8) continue
        const width = Math.min(span - 0.93, 3.55)
        local(0, 1.33, v + 0.06, width, 2.5, 0.16, ink)
        local(0, 1.38, v + 0.15, width - 0.29, 2.14, 0.064, i % 2 ? '#314897' : '#713797')
        local(0, 1.16, v + 0.18, 0.12, 2.33, 0.092, hue)
        local(0, 0.26, v + 0.16, width, 0.24, 0.15, hue)
        if (labels[i] && (w > d ? face % 2 === 0 : face % 2 === 1)) {
          sign(
            x + Math.sin(a) * (v + 0.22),
            3,
            z + Math.cos(a) * (v + 0.22),
            a,
            width,
            0.79,
            labels[i],
            cream,
          )
        }
        if (h >= 5) sparkle(local, 0, h * 0.66, v + 0.12, 0.93, hue)
      }
      if (i === 0) palace(at(x, h, z, 0.52))
      if (i === 3) planet(at(x, h, z))
      if (i === 8 || i === 21) fish(at(x, h, z, i === 8 ? 1.4 : -0.4), i === 8 ? orange : mint)
      if (i === 18 || i === 22 || i === 28)
        candy(at(x, h, z, i === 18 ? 0.74 : -1), i === 18 ? mint : pink)
      if (i === 5 || i === 24) {
        const t = at(x, h, z)
        for (let k = 0; k < 6; k++)
          t(0, 0.43 + k * 0.84, 0, 5.3 - k * 0.59, 0.87, 5.3 - k * 0.59, spectrum[k])
        t(0, 5.89, 0, 0.59, 1.82, 0.59, cream)
        t(0, 7.22, 0, 0.81, 0.95, 0.81, orange)
        t(0, 7.8, 0, 0.42, 0.71, 0.42, lemon)
      }
    })
  },
}
