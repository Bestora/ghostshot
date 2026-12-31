const red = '#ff4851',
  ketchup = '#972745',
  pink = '#ff65be',
  gold = '#ffb42c',
  lemon = '#fff75c',
  ivory = '#fff3c9',
  ice = '#92ecff',
  aqua = '#21ebec',
  lime = '#9bff54',
  black = '#1d1535',
  cobalt = '#254280',
  steel = '#8482ae',
  glass = '#1a3562'
const turn = Math.PI / 2,
  tau = 2 * Math.PI

export default {
  name: 'Space (witzig)',
  base: 1,
  sky: '#100b33',
  fog: '#43367f',
  ground: '#30335a',
  wall: '#555688',
  trim: '#91f4ff',
  accent: '#ff6842',
  build({ box, sign, walls, rand }) {
    function at(x, y, z, a = 0) {
      const c = Math.cos(a),
        s = Math.sin(a)
      return (u, v, t, w, h, d, color, spin = 0, tilt = 0) =>
        box(x + u * c + t * s, y + v, z + t * c - u * s, w, h, d, color, a + spin, tilt)
    }
    function disk(draw, y, width, height, c) {
      for (const [w, d] of [
        [1, 0.45],
        [0.8, 0.8],
        [0.45, 1],
      ])
        draw(0, y, 0, w * width, height, d * width, c)
    }
    function saucer(t) {
      // A flying cheeseburger with thrusters in its chrome pie plate.
      for (let j = 0; j < 8; j++) {
        const a = (tau * j) / 8
        t(4.05 * Math.cos(a), -1.6, 4.05 * Math.sin(a), 1.69, 1.52, 1.69, black, a)
        t(4.05 * Math.cos(a), -2.27, 4.05 * Math.sin(a), 1.22, 0.42, 1.22, aqua, a)
      }
      disk(t, -0.91, 12.4, 1.67, cobalt)
      disk(t, -0.56, 14.4, 0.99, steel)
      disk(t, -0.5, 14.66, 0.3, aqua)
      disk(t, 0.09, 13.8, 0.38, ice)
      disk(t, 0.89, 11.44, 1.27, '#ed8131')
      disk(t, 1.65, 11.9, 0.55, lime)
      disk(t, 2.14, 11.61, 0.64, red)
      disk(t, 3.04, 12.15, 1.42, '#753537')
      disk(t, 3.97, 12.62, 0.52, lemon)
      for (let k = 0; k < 8; k++) {
        const a = (tau * k) / 8
        t(5.35 * Math.sin(a), 3.62, 5.35 * Math.cos(a), 1.65, 1.66, 1.99, gold, a, 0.78)
      }
      disk(t, 4.51, 11.65, 0.78, '#f58737')
      disk(t, 5.28, 12.02, 0.92, gold)
      disk(t, 6.12, 10.44, 0.85, gold)
      disk(t, 6.71, 7.67, 0.43, '#ffd267')
      for (let j = 0; j < 20; j++) {
        const a = (tau * j) / 20
        const r = j % 2 ? 4.44 : 2.66
        t(r * Math.sin(a), j % 2 ? 6.58 : 6.99, r * Math.cos(a), 0.28, 0.19, 0.59, ivory, a)
      }
      disk(t, 7.82, 3.53, 1.99, glass)
      disk(t, 8.52, 2.48, 1.46, ice)
      t(0, 10.31, 0, 0.24, 2.46, 0.24, ivory)
      t(0, 11.52, 0, 0.88, 0.88, 0.88, red)
    }
    function happyPlanet(t, c, size) {
      const p = (x, y, z, w, h, d, col, a = 0) =>
        t(x * size, y * size, z * size, w * size, h * size, d * size, col, a)
      for (const [w, h, d] of [
        [8, 5, 5],
        [6, 7, 5],
        [6, 5, 7],
        [5, 8, 5],
        [5, 5, 8],
      ])
        p(0, 0, 0, w, h, d, c)
      for (const j of [-1, 1]) {
        p(j * 1.41, 0.84, 4.08, 0.81, 1.46, 0.34, black)
        p(j * 1.41 - 0.19, 1.21, 4.29, 0.43, 0.48, 0.12, ivory)
        p(j * 1.87, -0.47, 4.19, 0.99, 0.42, 0.18, red)
        p(j * 0.99, -1.08, 4.16, 0.41, 0.69, 0.34, black)
      }
      p(0, -1.46, 4.16, 1.91, 0.54, 0.34, black)
      p(0, -1.97, 4.17, 0.93, 0.91, 0.36, pink)
      for (let j = 0; j < 43; j++) {
        const a = (tau * j) / 43
        p(
          Math.sin(a) * 6.8,
          Math.sin(a) * 2.21 - 1.34,
          Math.cos(a) * 6.8,
          1.18,
          0.46,
          1.53,
          j % 3 ? ice : ivory,
          a,
        )
      }
    }
    function fries(t) {
      for (let j = -4; j <= 4; j++) {
        const h = 3 + rand() * 2.9
        t(j * 0.56, 3 + h / 2, (j % 2) * 0.62, 0.58, h, 0.61, j % 2 ? lemon : gold, 0, -0.093 * j)
      }
      t(0, 1.53, 0, 4.62, 3.2, 3.52, red)
      t(0, 0.29, 0, 4.04, 0.61, 3.59, ketchup)
      for (const k of [-1, 1]) {
        t(k * 2.08, 3.4, 0, 0.75, 0.91, 3.52, red)
        t(0, 1.8, k * 1.85, 1.43, 1.43, 0.2, lemon, 0, 0.78)
        t(0, 1.8, k * 1.98, 0.49, 0.49, 0.21, red, 0, 0.78)
      }
    }
    function waiter(t, c) {
      // Three eyes, two antennae, one immaculate bow tie.
      disk(t, 1.03, 4.53, 2.31, c)
      t(0, 3.72, 0, 5.48, 3.51, 3.82, c)
      t(0, 4.17, 0, 6.32, 2.35, 3.14, c)
      for (let j = -1; j <= 1; j++) {
        t(j * 1.7, 4.85 - Math.abs(j) * 0.6, 1.92, 1.44, 1.64, 0.38, ivory)
        t(j * 1.52, 4.8 - Math.abs(j) * 0.6, 2.15, 0.84, 0.97, 0.18, black)
        t(j * 1.52 - 0.21, 5.01 - Math.abs(j) * 0.6, 2.25, 0.25, 0.25, 0.1, white)
      }
      for (const k of [-1, 1]) {
        t(k * 1.67, 6.18, 0, 0.28, 2.46, 0.28, c, 0, -k * 0.43)
        t(k * 2.19, 7.24, 0, 0.81, 0.81, 0.81, gold)
        t(k * 0.78, 1.38, 2.28, 1.42, 1.09, 0.55, red, 0, k * 0.3)
        t(k * 2.92, 2.22, 0, 2.78, 0.74, 1.03, c, 0, 0.77 * k)
      }
      t(0, 1.41, 2.54, 0.71, 0.72, 0.44, ketchup)
      t(0, 2.92, 1.99, 2.17, 0.58, 0.21, black)
      t(0.42, 3.04, 2.13, 0.37, 0.45, 0.16, ivory)
    }
    function rocket(t) {
      disk(t, 0.57, 3.1, 1.14, black)
      disk(t, 1.44, 3.73, 0.69, red)
      disk(t, 4.92, 3.32, 6.41, ivory)
      disk(t, 3.1, 3.39, 0.51, aqua)
      for (let j = 0; j < 5; j++) disk(t, 8.21 + j * 0.53, 3.34 - j * 0.64, 0.57, red)
      for (const k of [-1, 1]) {
        t(0, 5.82, k * 1.72, 1.93, 1.93, 0.36, steel)
        t(0, 5.82, k * 1.93, 1.49, 1.49, 0.18, glass)
        t(0.22, 6.14, k * 2.06, 0.53, 0.42, 0.09, ice)
        t(2.07 * k, 2.24, 0, 1.27, 4.19, 1.09, red, 0, k * 0.42)
      }
    }
    const white = '#ffffff'
    saucer(at(-1, 15, 2))
    happyPlanet(at(0, 15, -32), gold, 1.74)
    happyPlanet(at(30, 14, 9, -turn), pink, 1.41)
    happyPlanet(at(-27, 16, 24, turn * 1.52), lime, 1.35)
    for (let i = 0; i < 196; i++) {
      const a = i * 2.39,
        r = 34 + rand() * 8,
        y = 4 + rand() * 29,
        k = rand() ** 3 * 0.62 + 0.07
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r
      box(x, y, z, k, k, k, i % 5 ? white : ice)
      if (i % 8 === 0) {
        box(x, y, z, 0.15, 2.4, 0.15, ice)
        box(x, y, z, 1.83, 0.15, 0.15, ice, a)
      }
    }
    const labels = {
      0: 'POMMES',
      2: 'BAR',
      3: 'ORBIT',
      5: 'MILCH',
      6: 'TAXI',
      8: 'ALIEN',
      9: 'NUGGET',
      13: 'LIFT',
      16: 'START',
      19: 'HOTDOG',
      22: 'MARS',
      25: 'BISS',
    }
    walls.forEach(([x, z, w, d, h], i) => {
      const trim = [red, aqua, pink, gold, lime][i % 5]
      const paint = [ketchup, glass, '#885187', cobalt, '#4e5182'][i % 5]
      box(x, h / 2, z, w, h, d, paint)
      box(x, 0.15, z, w + 0.077, 0.31, d + 0.077, black)
      box(x, 0.38, z, w + 0.094, 0.09, d + 0.094, trim)
      box(x, h - 0.16, z, w + 0.15, 0.33, d + 0.15, ivory)
      box(x, h - 0.47, z, w + 0.19, 0.28, d + 0.19, red)
      const low = h < 3
      if (low) {
        box(x, h * 0.48, z, w + 0.06, 0.48, d + 0.06, steel)
        for (let j = -1; j <= 1; j++)
          box(x + j * w * 0.24, h + 0.021, z, w * 0.17, 0.043, d * 0.69, j ? black : trim)
      }
      for (let face = 0; face < 4; face++) {
        const a = face * turn,
          width = face % 2 ? d : w,
          v = (face % 2 ? w : d) / 2
        const add = at(x, 0, z, a)
        const n = Math.floor(width / 0.45),
          unit = width / n
        if (low) {
          for (let j = -1; j <= 1; j++) add(j * 0.32, 1, v + 0.076, 0.15, 0.39, 0.083, j ? ivory : trim)
          continue
        }
        // Checkerboard tile course at eye level, below a chrome awning.
        add(0, 0.77, v + 0.053, width, 0.65, 0.14, ivory)
        for (let j = 0; j < n; j++)
          add((j + 0.5 - n / 2) * unit, 0.608 + (j % 2) * 0.325, v + 0.137, unit, 0.329, 0.061, black)
        add(0, 1.99, v + 0.058, width - 0.35, 1.64, 0.13, glass)
        add(0, 2.9, v + 0.119, width - 0.11, 0.28, 0.22, trim)
        for (let j = -1; j <= 1; j++) {
          add(j * width * 0.31, 2.1, v + 0.133, 0.11, 1.35, 0.052, ice)
          if (h > 4.5)
            add(j * width * 0.31, h - 1.36, v + 0.078, width * 0.21, 0.65, 0.16, j ? black : trim)
        }
        if (h > 7) {
          for (let y = 4.37; y < h - 2; y += 1.55)
            add(0, y, v + 0.063, width - 0.45, 0.22, 0.14, y < 7 ? ivory : steel)
        }
        if (
          labels[i] &&
          (w >= d ? face % 2 === 0 : face % 2 === 1) &&
          x * Math.sin(a) + z * Math.cos(a) < 0
        )
          sign(
            x + Math.sin(a) * (v + 0.22),
            1.96,
            z + Math.cos(a) * (v + 0.22),
            a,
            Math.min(width - 0.37, 4.36),
            1,
            labels[i],
            gold,
          )
      }
      const top = at(x, h, z, Math.atan2(-x, -z))
      if (i === 8 || i === 25) waiter(top, i === 8 ? lime : aqua)
      if (i === 0 || i === 3) fries(top)
      if (i === 16 || i === 22) rocket(top)
    })
  },
}
