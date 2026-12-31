const ink = '#25253b',
  timber = '#592e33',
  red = '#d93d36',
  silk = '#fff0ce',
  gold = '#ffc75c'
const jade = '#215768',
  moss = '#769452',
  slate = '#5a606e',
  flame = '#ff8945'
const names = {
  0: 'KATANA',
  2: 'DOJO',
  3: 'SHOGUN',
  5: 'ONSEN',
  6: 'UDON',
  8: 'SAKURA',
  9: 'TORII',
  13: 'HANA',
  16: 'KUMO',
  19: 'TAIKO',
  21: 'MATCHA',
  22: 'HIME',
  23: 'RYOKAN',
  25: 'TSUKI',
  27: 'INARI',
}

export default {
  name: 'Kirschblütental',
  base: 1,
  sky: '#8cc8ef',
  fog: '#f2b8c2',
  ground: '#94857e',
  wall: '#626073',
  trim: '#263948',
  accent: '#f95748',
  build({ box, sign, walls, rand }) {
    function plane(x, z, a, offset = 0) {
      const nx = Math.sin(a),
        nz = Math.cos(a)
      return (u, y, v, w, h, d, c, tilt = 0) =>
        box(x + u * nz + nx * (offset + v), y, z - u * nx + nz * (offset + v), w, h, d, c, a, tilt)
    }
    function lantern(front, u, y, scale) {
      front(u, y, 0.133, 0.4 * scale, 0.9 * scale, 0.19, ink)
      front(u, y, 0.155, 0.48 * scale, 0.72 * scale, 0.21, red)
      front(u, y, 0.17, 0.57 * scale, 0.51 * scale, 0.23, flame)
      front(u, y, 0.19, 0.3 * scale, 0.37 * scale, 0.23, gold)
      front(u, y - 0.57 * scale, 0.183, 0.076 * scale, 0.32 * scale, 0.086, red)
    }
    function roof(x, z, y, w, d, k) {
      // Curved jade eaves with stepped corners and gilt ridge end caps.
      box(x, y, z, w, 0.16 * k, d, timber)
      box(x, y + 0.13 * k, z, w + 0.14, 0.12 * k, d + 0.14, gold)
      for (let j = 0; j < 4; j++)
        box(
          x,
          y + (0.33 + j * 0.23) * k,
          z,
          w * (1 - 0.15 * j),
          0.28 * k,
          d * (1 - 0.2 * j),
          j === 1 ? '#38747b' : jade,
        )
      box(x, y + 1.23 * k, z, w * 0.65, 0.24 * k, 0.41, ink)
      for (const dir of [-1, 1]) {
        box(x + dir * w * 0.32, y + 1.44 * k, z, 0.23, 0.47 * k, 0.39, gold)
        for (const side of [-1, 1]) {
          box(
            x + dir * (w * 0.5 - 0.28),
            y + 0.52 * k,
            z + side * (d * 0.5 - 0.28),
            0.75,
            0.4 * k,
            0.75,
            jade,
          )
          box(
            x + dir * (w * 0.5 - 0.12),
            y + 0.83 * k,
            z + side * (d * 0.5 - 0.12),
            0.34,
            0.27 * k,
            0.34,
            gold,
          )
        }
      }
    }
    function castle(x, z, h, w, d, floors) {
      // Each white tower tapers to a tiled watch room.
      for (let level = 0; level < floors; level++) {
        const spanX = w + 1 - level * 0.87,
          spanZ = d + 1 - level * 0.59
        const base = h + level * 3
        box(x, base + 0.95, z, spanX, 2.1, spanZ, silk)
        box(x, base + 0.17, z, spanX + 0.18, 0.29, spanZ + 0.18, ink)
        for (const side of [-1, 1]) {
          for (let q = -1; q <= 1; q++) {
            box(x + q * spanX * 0.28, base + 1.12, z + (side * spanZ) / 2, 0.67, 0.95, 0.15, ink)
            box(x + q * spanX * 0.28, base + 1.13, z + side * (spanZ / 2 + 0.065), 0.4, 0.74, 0.08, gold)
            box(x + (side * spanX) / 2, base + 1.1, z + q * spanZ * 0.28, 0.14, 0.95, 0.58, ink)
          }
          box(x + side * (spanX * 0.5 - 0.12), base + 0.91, z, 0.23, 1.82, spanZ + 0.14, timber)
        }
        roof(x, z, base + 1.94, spanX + 1.56, spanZ + 1.56, 0.94)
      }
    }
    function blossom(x, y, z, s) {
      const grow = (u, v, t, w, h, d, c) => box(x + u * s, y + v * s, z + t * s, w * s, h * s, d * s, c)
      grow(0, 1.37, 0, 0.92, 2.81, 0.94, timber)
      grow(0.35, 2.81, 0.25, 0.71, 2.15, 0.82, timber)
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4,
          radius = j === 0 ? 0 : 1.75 + rand() * 1.34
        const u = Math.cos(a) * radius,
          v = j === 0 ? 5.88 : 3.26 + rand() * 1.82,
          t = Math.sin(a) * radius
        for (let i = 1; i <= 3; i++)
          grow((u * i) / 3, 1.86 + ((v - 1.86) * i) / 3, (t * i) / 3, 1.24, 1.09, 1.26, timber)
        grow(u, v, t, 3.54, 1.42, 3.14, '#dc5081')
        grow(u + 0.18, v + 0.57, t - 0.29, 3.63, 1.27, 3.51, '#ff88ad')
        grow(u - 0.12, v + 1.34, t, 2.49, 0.62, 2.69, '#ffc1cd')
        for (let i = 0; i < 5; i++) {
          const side = i % 2 ? 1 : -1
          grow(
            u + (rand() - 0.5) * 3.35,
            v + rand() * 1.24,
            t + side * 1.72,
            0.44,
            0.44,
            0.36,
            i % 2 ? '#ffdece' : '#ffb8d2',
          )
        }
        if (j % 2) {
          grow(u, v - 1, t, 0.08, 1.42, 0.08, timber)
          grow(u, v - 1.91, t, 0.48, 0.88, 0.48, red)
          grow(u, v - 1.91, t, 0.59, 0.56, 0.59, gold)
        }
      }
    }
    function sword(x, z, y, angle) {
      // Blade and wrapped hilt share a tilted local axis.
      const place = plane(x, z, angle)
      const blade = (u, v, w, h, c) =>
        place(u * 0.82 - v * 0.57, y + u * 0.57 + v * 0.82, 0, w, h, 0.51, c, 0.608)
      blade(0, 1.2, 0.53, 2.99, ink)
      for (let i = 0; i < 6; i++) blade(0, 0.15 + i * 0.39, 0.56, 0.12, red)
      blade(0, 2.59, 2.54, 0.46, gold)
      for (let i = 0; i < 6; i++) {
        const shift = i * i * 0.036
        blade(shift, 3.38 + i * 1.03, 0.96 - i * 0.084, 1.19, '#9bbee6')
        blade(shift + 0.48 - i * 0.042, 3.38 + i * 1.03, 0.17, 1.19, '#fffde9')
      }
      blade(1.11, 9.21, 0.25, 0.85, silk)
    }
    walls.forEach(([x, z, w, d, h], i) => {
      const a = w >= d ? (z > 0 ? Math.PI : 0) : x < 0 ? Math.PI / 2 : -Math.PI / 2
      const len = Math.max(w, d),
        depth = Math.min(w, d)
      const front = plane(x, z, a, depth / 2)
      const shrine = i === 2 || i === 9 || i === 27
      const tower = i === 3 || i === 16 || i === 22
      const tree = i === 8 || i === 13
      const low = h < 3
      box(
        x,
        h / 2,
        z,
        w,
        h,
        d,
        low
          ? slate
          : shrine
            ? '#a72331'
            : tower
              ? silk
              : tree
                ? '#965555'
                : i % 2
                  ? '#cf885b'
                  : '#eee1c6',
      )
      if (low) {
        // Raised Zen beds with raked sand, moss edging and dressed stone.
        for (let j = 0; j < 4; j++)
          box(
            x,
            ((j + 0.51) * h) / 4,
            z,
            w + 0.06,
            h / 4 - 0.052,
            d + 0.06,
            j % 2 ? '#7b7980' : '#939199',
          )
        for (const k of [-1, 1]) {
          box(x + k * (w / 2 - 0.14), h, z, 0.29, 0.12, d, moss)
          box(x, h, z + k * (d / 2 - 0.14), w - 0.56, 0.12, 0.28, moss)
        }
        box(x, h + 0.014, z, w - 0.49, 0.045, d - 0.49, '#ecd19c')
        for (let j = -w / 2 + 0.42; j < w / 2 - 0.3; j += 0.25)
          box(x + j, h + 0.042, z, 0.046, 0.026, d - 0.58, '#bba176')
        for (let j = 0; j < 4; j++) {
          const u = x + (rand() - 0.5) * (w - 0.84),
            t = z + (rand() - 0.5) * (d - 0.81)
          box(u, h + 0.063, t, 0.46, 0.085, 0.38, moss)
          box(u, h + 0.11, t, 0.28, 0.13, 0.23, slate)
        }
        for (let j = -len / 2 + 0.57; j < len / 2; j += 1.02)
          front(j, h * 0.5, 0.05, 0.083, h - 0.12, 0.089, '#494353')
        return
      }
      for (const k of [-1, 1])
        for (const dir of [-1, 1])
          box(
            x + k * (w / 2 - 0.09),
            h / 2,
            z + dir * (d / 2 - 0.09),
            0.34,
            h,
            0.34,
            shrine ? red : timber,
          )
      for (const y of [0.23, 2.91, h - 0.22]) box(x, y, z, w + 0.19, 0.31, d + 0.19, ink)
      // Warm paper windows on every side, with deep brown timber mullions.
      for (let y = 4.46; y < h - 0.76; y += 2.43) {
        box(x, y - 0.88, z, w + 0.14, 0.21, d + 0.14, timber)
        for (const dir of [-1, 1]) {
          box(x + w * dir * 0.2, y, z, w * 0.31, 1.41, d + 0.053, timber)
          box(x + w * dir * 0.2, y, z, w * 0.26, 1.13, d + 0.084, gold)
          box(x, y, z + d * dir * 0.2, w + 0.056, 1.41, d * 0.3, timber)
          box(x, y, z + d * dir * 0.2, w + 0.086, 1.13, d * 0.25, gold)
        }
        box(x, y, z, w + 0.11, 0.088, d + 0.11, ink)
      }
      for (let side = 0; side < 4; side++) {
        const span = side % 2 ? depth : len
        const face = plane(x, z, a + (side * Math.PI) / 2, (side % 2 ? len : depth) / 2)
        face(0, 1.38, 0.074, span - 0.37, 2.54, 0.089, timber)
        if (shrine && side % 2 === 0) {
          face(0, 1.43, 0.137, 2.06, 2.43, 0.063, ink)
          for (const k of [-1, 1]) {
            face(k * 1.24, 1.79, 0.139, 0.31, 3.58, 0.2, red)
            face(k * 1.24, 0.39, 0.166, 0.39, 0.77, 0.24, ink)
            face(k * 1.24, 0.88, 0.17, 0.41, 0.13, 0.27, gold)
            face(k * 1.94, 3.68, 0.17, 0.71, 0.29, 0.25, ink)
          }
          face(0, 2.51, 0.18, 3.71, 0.19, 0.14, red)
          face(0, 3.32, 0.17, 4.27, 0.36, 0.19, red)
          face(0, 3.54, 0.17, 4.51, 0.18, 0.26, ink)
        } else {
          const n = Math.max(2, Math.floor(span / 0.8))
          for (let j = 0; j < n; j++)
            face(
              ((j - (n - 1) / 2) * (span - 0.46)) / n,
              1.39,
              0.132,
              (span - 0.46) / n - 0.093,
              2.11,
              0.064,
              i === 0 ? flame : '#ffdc92',
            )
          for (const y of [0.74, 1.36, 1.97]) face(0, y, 0.178, span - 0.49, 0.071, 0.047, timber)
          face(0, 2.69, 0.13, span, 0.17, 0.26, jade)
        }
        if (side === 0) for (const k of [-1, 1]) lantern(face, k * (len / 2 - 0.42), 1.85, 0.94)
      }
      const width = Math.min(len - 1.2, 2.53)
      sign(
        x + Math.sin(a) * (depth / 2 + 0.29),
        shrine ? 2.91 : 2.17,
        z + Math.cos(a) * (depth / 2 + 0.29),
        a,
        width,
        width * 0.25,
        names[i],
        gold,
      )
      if (tower) castle(x, z, h, w, d, i === 3 ? 3 : 2)
      else if (tree) blossom(x, h, z, i === 8 ? 1.31 : 0.95)
      else if (h >= 6) {
        roof(x, z, h, w + 1, d + 1, 1)
        if (i === 0) sword(x, z, h + 1.12, a)
      } else {
        box(x, h - 0.16, z, w + 0.24, 0.29, d + 0.24, jade)
        box(x, h - 0.31, z, w + 0.25, 0.047, d + 0.25, gold)
      }
    })
    for (let i = 0; i < 92; i++) {
      const s = 0.053 + rand() * 0.094
      box(
        rand() * 49 - 24.5,
        0.024,
        rand() * 49 - 24.5,
        s,
        0.025,
        s * 0.71,
        i % 2 ? '#ffbaca' : '#ffe0e4',
        rand() * Math.PI,
      )
    }
    for (const [x, z] of [
      [-28, -5],
      [3, 28],
    ])
      blossom(x, 4, z, 1.13)
  },
}
