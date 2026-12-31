const midnight = '#241844',
  berry = '#61265f',
  lilac = '#9861ea',
  amber = '#ffbf4a',
  moon = '#fff5a9'
const wood = '#674051',
  leaf = '#177973',
  fern = '#3fd28d',
  ice = '#7efaff',
  paper = '#ffe6bc'
const books = ['#d65379', '#348a9b', '#e18c42', '#9661eb', '#259573', '#f46852']
const shop = {
  0: 'ARCANA',
  1: 'ELIXIER',
  2: 'LUNA',
  3: 'GRIMOIRE',
  4: 'FUNKE',
  5: 'ASTRAL',
  6: 'WALD',
  7: 'MANA',
  8: 'FARN',
  9: 'TINTA',
  10: 'RUNEN',
  18: 'ORAKEL',
  19: 'QUELLE',
  21: 'ELFEN',
  22: 'MOND',
  23: 'URHAIN',
  24: 'STERNE',
  26: 'LICHT',
  28: 'MOOS',
}
export default {
  name: 'Zauberwald',
  sky: '#644ea6',
  fog: '#9573b4',
  ground: '#285761',
  wall: '#473668',
  trim: '#241945',
  accent: '#89ffcf',
  build({ box, sign, walls, rand }) {
    function plane(x, z, a, offset = 0) {
      const dx = Math.sin(a),
        dz = Math.cos(a)
      return (u, y, v, w, h, d, c, rot = 0) =>
        box(x + u * dz + (v + offset) * dx, y, z - u * dx + (v + offset) * dz, w, h, d, c, a, rot)
    }
    function star(x, y, z, s, c) {
      box(x, y, z, 0.16 * s, 1.52 * s, 0.16 * s, c)
      box(x, y, z, 1.08 * s, 0.18 * s, 0.18 * s, c)
      box(x, y, z, 0.18 * s, 0.18 * s, 1.11 * s, c)
      box(x, y, z, 0.42 * s, 0.42 * s, 0.42 * s, moon)
    }
    function mushroom(x, y, z, s, tone) {
      // A stepped dome with a bioluminescent underside.
      const place = (u, v, t, w, h, d, c) => box(x + u * s, y + v * s, z + t * s, w * s, h * s, d * s, c)
      const cap = ['#ff4079', '#9d54ec', '#18cdd0'][tone]
      const spot = ['#fff2b0', '#ffb9fa', '#d1fff1'][tone]
      for (const [dy, w, c] of [
        [0, 5.1, berry],
        [0.37, 6.8, spot],
        [0.79, 7.36, cap],
        [1.28, 6.72, cap],
        [1.76, 5.86, cap],
        [2.25, 4.78, cap],
        [2.73, 3.54, cap],
        [3.18, 2.01, spot],
      ]) {
        for (const [sx, sz] of [
          [1, 0.45],
          [0.45, 1],
          [0.81, 0.81],
        ])
          place(0, dy, 0, w * sx, 0.5, w * sz, c)
      }
      for (const dir of [-1, 1]) {
        for (const k of [-1, 1]) {
          place(k * 1.89, 1.49, dir * 2.7, 0.84, 0.83, 0.68, spot)
          place(k * 2.72, 1.45, dir * 1.88, 0.69, 0.79, 0.74, spot)
          place(k * 1.64, 2.71, dir * 1.39, 0.72, 0.48, 0.74, spot)
          place(k * 1.51, -0.42, dir * 1.51, 0.35, 0.93, 0.35, ice)
        }
        place(0, 2.18, dir * 2.53, 0.81, 0.76, 0.53, spot)
        place(dir * 2.56, 1.98, 0, 0.51, 0.73, 0.92, spot)
      }
    }
    function wizardTower(x, z, h, w, d) {
      const radius = Math.max(w, d) + 1.55
      box(x, h + 0.16, z, w + 0.51, 0.45, d + 0.54, amber)
      box(x, h + 0.55, z, radius, 0.49, radius, midnight)
      for (let j = 0; j < 9; j++) {
        const span = radius * (0.89 - 0.09 * j)
        box(
          x + j * j * 0.025,
          h + 1 + j * 0.63,
          z,
          span,
          0.69,
          span,
          j === 2 ? amber : j % 2 ? '#7341aa' : '#513397',
        )
      }
      star(x + 1.79, h + 7.13, z, 1.43, amber)
      for (let i = 0; i < 5; i++) {
        const a = i * 1.25
        star(
          x + Math.cos(a) * radius * 0.5,
          h + 2 + rand() * 2.9,
          z + Math.sin(a) * radius * 0.5,
          0.34 + rand() * 0.31,
          ice,
        )
      }
    }
    function floatingBook(x, y, z, s, a, c) {
      const p = plane(x, z, a)
      for (const dir of [-1, 1]) {
        p(dir * 0.79 * s, y, 0, 1.79 * s, 0.19 * s, 2.23 * s, c, dir * 0.39)
        p(dir * 0.72 * s, y + 0.23 * s, 0, 1.54 * s, 0.36 * s, 2 * s, paper, dir * 0.39)
        p(dir * 0.76 * s, y + 0.45 * s, 0, 1.45 * s, 0.083 * s, 2.02 * s, moon, dir * 0.39)
        p(dir * 1.49 * s, y + 0.14 * s, 0, 0.15 * s, 0.125 * s, 2.18 * s, amber, dir * 0.4)
      }
      p(0, y - 0.2 * s, 0, 0.32 * s, 0.41 * s, 2.29 * s, amber)
      p(0, y - 0.54 * s, 1.08 * s, 0.26 * s, 0.81 * s, 0.13 * s, '#fe4373')
    }
    function vial(face, u, y, s, c) {
      const b = (v, w, h, d, shade) => face(u, y + v * s, 0.16, w * s, h * s, d, shade)
      b(0.25, 0.55, 0.44, 0.16, c)
      b(0.31, 0.44, 0.61, 0.16, c)
      b(0.61, 0.26, 0.23, 0.14, ice)
      b(0.77, 0.32, 0.11, 0.17, amber)
      face(u - 0.12 * s, y + 0.34 * s, 0.25, 0.081 * s, 0.21 * s, 0.05, moon)
    }

    walls.forEach(([x, z, w, d, h], i) => {
      const a = w >= d ? (z > 0 ? Math.PI : 0) : x < 0 ? Math.PI / 2 : -Math.PI / 2
      const len = Math.max(w, d),
        depth = Math.min(w, d)
      const front = plane(x, z, a, depth / 2)
      const shroom = [0, 5, 8, 19, 21, 23, 26, 28].includes(i)
      const tower = [2, 18, 22, 24].includes(i)
      const library = [3, 9, 13, 16, 20, 25].includes(i)
      const apothecary = [1, 7, 10, 12, 14, 17, 27].includes(i)
      const hue = [ice, '#fa79c1', '#b294ff', moon][i % 4]
      const base = shroom ? '#d18b7e' : library ? wood : apothecary ? '#246267' : tower ? '#514278' : leaf
      box(x, h / 2, z, w, h, d, base)
      if (h < 3 && !library && !apothecary) {
        // Giant closed spellbooks disguised as low cover.
        for (let j = 0; j < 3; j++) {
          const y = ((j + 0.5) * h) / 3,
            c = books[(j + i) % books.length]
          box(x, y, z, w + 0.045, h / 3 - 0.17, d + 0.045, paper)
          for (const k of [-1, 1]) box(x, y + k * (h / 6 - 0.044), z, w + 0.18, 0.089, d + 0.18, c)
          front(0, y, 0.057, len + 0.14, h / 3 - 0.04, 0.075, c)
          for (const k of [-1, 1]) front(k * len * 0.31, y, 0.109, 0.13, h / 3, 0.056, amber)
        }
        return
      }
      for (const dir of [-1, 1])
        for (const k of [-1, 1]) {
          const u = x + dir * (w / 2 - 0.055),
            v = z + k * (d / 2 - 0.055)
          box(u, h / 2, v, 0.259, h, 0.259, shroom ? wood : midnight)
          box(u, Math.min(1.12, h / 2), v, 0.3, 0.25, 0.3, amber)
        }
      for (const y of [0.21, h - 0.18]) box(x, y, z, w + 0.14, 0.22, d + 0.14, shroom ? leaf : midnight)
      if (library || apothecary) {
        const f = front
        const levels = Math.min(4, Math.floor(h / 0.95))
        for (let j = 0; j < levels; j++) {
          const floor = 0.29 + j * 0.95
          f(0, floor, 0.08, len - 0.17, 0.13, 0.21, '#ad6653')
          f(0, floor + 0.46, 0.051, len - 0.35, 0.82, 0.084, midnight)
          if (apothecary) {
            const count = Math.floor(len / 1.02)
            for (let k = 0; k < count; k++) {
              const hue = [ice, '#ff4979', '#a6ff63', '#c881ff'][Math.floor(rand() * 4)]
              vial(f, ((k + 0.5) / count - 0.5) * (len - 0.45), floor + 0.09, 0.61 + rand() * 0.27, hue)
            }
          } else {
            const n = Math.floor(len / 0.45)
            for (let k = 0; k < n; k++) {
              const u = ((k + 0.5) / n - 0.5) * (len - 0.38),
                rise = 0.44 + rand() * 0.35
              f(
                u,
                floor + 0.04 + rise / 2,
                0.138,
                (len - 0.38) / n - 0.044,
                rise,
                0.18,
                books[(j + k) % books.length],
              )
              if (k % 2 === 0) f(u, floor + rise * 0.78, 0.233, 0.22, 0.059, 0.046, moon)
            }
          }
        }
        if (i === 3) {
          floatingBook(x, h + 1.91, z, 1.99, a, berry)
          floatingBook(x - 3.63, h + 5.57, z + 2, 1.04, a + 0.72, '#137777')
          floatingBook(x + 1.92, h + 4.78, z - 3, 0.98, a - 0.65, '#bf3876')
          star(x, h + 5, z, 1.64, ice)
        }
      } else {
        for (const side of [0, 2, i % 2 ? 1 : 3]) {
          const span = side % 2 ? depth : len
          const p = plane(x, z, a + (side * Math.PI) / 2, (side % 2 ? len : depth) / 2)
          // Keyhole doors, brass handles and faceted glowing windows.
          p(0, 1.16, 0.07, 1.74, 2.17, 0.145, midnight)
          p(0, 2.24, 0.07, 1.29, 0.49, 0.145, midnight)
          p(0, 1.22, 0.136, 1.39, 1.87, 0.094, wood)
          p(0, 2.14, 0.176, 0.62, 0.62, 0.11, hue, Math.PI / 4)
          p(0.41, 1.07, 0.23, 0.18, 0.18, 0.09, amber)
          if (span >= 3.8)
            for (const dir of [-1, 1]) {
              p(dir * span * 0.34, 1.82, 0.12, 0.59, 0.78, 0.22, midnight)
              p(dir * span * 0.34, 1.82, 0.204, 0.42, 0.53, 0.133, moon)
            }
          for (let y = 4.2; y < h - 0.41; y += 2.01) {
            p(0, y, 0.076, 0.93, 0.93, 0.129, midnight, Math.PI / 4)
            p(0, y, 0.149, 0.64, 0.64, 0.109, hue, Math.PI / 4)
          }
        }
        if (tower) wizardTower(x, z, h, w, d)
        if (shroom) {
          mushroom(x, h, z, len / 6 + 0.19, i % 3)
          for (let j = 0; j < 5; j++) {
            const u = len * (rand() - 0.5) * 0.81
            front(u, h - 0.54 - rand(), 0.074, 0.34, 0.72 + rand(), 0.122, j % 2 ? fern : leaf)
          }
        }
      }
      if (h > 3 && shop[i]) {
        const width = Math.min(2.83, len - 0.42)
        const y = library || apothecary ? Math.min(h - 0.55, 4.53) : 2.99
        front(0, y, 0.119, width + 0.21, width * 0.28 + 0.11, 0.141, amber)
        sign(
          x + Math.sin(a) * (depth / 2 + 0.24),
          y,
          z + Math.cos(a) * (depth / 2 + 0.24),
          a,
          width,
          width * 0.28,
          shop[i],
          hue,
        )
      }
    })
    for (const [x, z] of [
      [-27, -2],
      [26, -17],
    ]) {
      box(x, 4.69, z, 2.33, 9.41, 2.33, wood)
      mushroom(x, 9.4, z, 1.32, Math.floor(rand() * 3))
    }
    for (let i = 0; i < 23; i++)
      star(rand() * 48 - 24, 4 + rand() * 10, rand() * 48 - 24, 0.19 + rand() * 0.29, i % 2 ? ice : amber)
  },
}
