const ivory = '#fff9de',
  pink = '#ff84a3',
  cheek = '#ffa9ae',
  red = '#e12c40',
  brown = '#793630',
  dark = '#322644',
  honey = '#ffba25',
  cheese = '#ffda47',
  straw = '#ffc147',
  cyan = '#36c8f2'
const quarter = Math.PI / 2

export default {
  name: 'Cow Level',
  sky: '#71d6ff',
  fog: '#d6f1c8',
  ground: '#77ad45',
  wall: '#ad6639',
  trim: '#ffefa9',
  accent: '#ff6979',
  build({ box, sign, walls, rand }) {
    // Local right, up and forward make each barn and its residents face the road.
    function frame(x, y, z, a = 0, scale = 1) {
      const c = Math.cos(a),
        s = Math.sin(a)
      return (u, v, t, w, h, d, col, roll = 0) =>
        box(
          x + (u * c + t * s) * scale,
          y + v * scale,
          z + (t * c - u * s) * scale,
          w * scale,
          h * scale,
          d * scale,
          col,
          a,
          roll,
        )
    }

    function cow(x, y, z, a, scale, patch, crown) {
      const b = frame(x, y, z, a, scale)
      // Bell, hooves and the flicking tail are separate from the spotted coat.
      b(0, 2.44, -0.52, 3.8, 2.88, 4.87, ivory)
      b(0, 2.7, -0.67, 3.35, 2.88, 4.01, ivory)
      b(0, 1.14, -1.03, 1.79, 1, 1.89, cheek)
      b(0, 3.02, 1.51, 4.04, 0.64, 1.01, red)
      b(0, 2.41, 2.17, 0.8, 0.93, 0.47, honey)
      b(0, 1.91, 2.17, 1.13, 0.23, 0.52, cheese)
      b(0, 1.69, 2.18, 0.38, 0.31, 0.31, brown)
      b(0.39, 3.35, -3.22, 0.26, 1.6, 0.31, ivory, -0.48)
      b(0.89, 4.02, -3.19, 0.54, 0.71, 0.57, patch, -0.48)
      b(0, 4.83, 1.36, 4.15, 3.55, 2.81, ivory)
      b(0, 3.96, 2.84, 3.85, 1.44, 1.07, pink)
      b(0, 4.31, 2.98, 3.47, 0.89, 0.89, cheek)
      b(0, 3.54, 3.4, 0.63, 0.13, 0.09, brown)
      b(-1.28, 5.68, 2.78, 1.56, 1.85, 0.18, patch)
      for (const k of [-1, 1]) {
        for (const t of [-1, 1]) {
          b(k * 1.35, 0.84, -0.46 + t * 1.68, 0.83, 1.53, 0.82, ivory)
          b(k * 1.35, 0.21, -0.46 + t * 1.68, 0.91, 0.42, 0.94, patch)
          b(k * 0.49, 0.47, -1.03 + t * 0.44, 0.26, 0.44, 0.25, pink)
        }
        b(k * 1.9, 2.47, -1.59, 0.11, 1.74, 1.63, patch)
        b(k * 1.91, 3.31, -0.39, 0.14, 0.91, 1.35, patch)
        b(k * 1.91, 1.7, 0.79, 0.12, 0.82, 0.79, patch)
        b(k * 2.35, 5.77, 1.39, 1.41, 0.82, 0.86, patch, k * 0.26)
        b(k * 2.5, 5.74, 1.85, 0.82, 0.38, 0.11, pink, k * 0.26)
        b(k * 1.64, 6.83, 1.12, 0.58, 0.94, 0.72, honey, -k * 0.29)
        b(k * 1.86, 7.37, 1.12, 0.31, 0.62, 0.48, cheese, -k * 0.44)
        b(k * 1.09, 5.48, 2.92, 1.08, 1.2, 0.22, '#ffffff')
        b(k * 0.99, 5.42, 3.09, 0.61, 0.84, 0.16, dark)
        b(k * 0.99 - 0.09, 5.62, 3.21, 0.24, 0.26, 0.11, '#ffffff')
        b(k * 0.94, 4.13, 3.46, 0.45, 0.44, 0.11, brown, k * 0.18)
        b(k * 1.08, 6.29, 2.95, 0.87, 0.17, 0.14, patch, k * 0.17)
      }
      if (crown) {
        b(0, 6.86, 1.34, 2.32, 0.68, 1.89, honey)
        for (let k = -1; k <= 1; k++) {
          b(k * 0.92, 7.33, 1.46, 0.45, 0.85, 1.64, cheese)
          b(k * 0.92, 7.8, 1.46, 0.57, 0.39, 0.59, red)
        }
        b(0, 6.91, 2.34, 0.49, 0.47, 0.22, cyan)
      }
    }

    function hen(x, y, z, a, size) {
      const b = frame(x, y, z, a, size)
      b(0, 0.84, 0, 1.64, 1.28, 2.06, ivory)
      b(0, 1.71, 0.66, 1.24, 1.38, 1.17, ivory)
      b(0, 1.51, 1.41, 0.7, 0.32, 0.63, honey)
      b(0, 1.21, 1.27, 0.38, 0.48, 0.35, red)
      b(0, 2.47, 0.61, 0.34, 0.45, 1.09, red)
      b(0, 2.75, 0.48, 0.33, 0.32, 0.29, red)
      for (const k of [-1, 1]) {
        b(k * 0.45, 0.16, 0, 0.33, 0.32, 0.63, honey)
        b(k * 0.36, 1.96, 1.28, 0.21, 0.26, 0.13, dark)
        b(k * 0.87, 0.91, -0.13, 0.4, 0.77, 1.31, '#ffdea2', k * 0.26)
      }
    }
    const names = {
      0: 'HOF 01',
      2: 'CHEDDAR',
      3: 'MUH!',
      5: 'GOUDA',
      6: 'EDAM',
      8: 'KÖNIGIN',
      9: 'EIER',
      13: 'MILCH',
      16: 'BLAUBEER',
      19: 'QUARK',
      22: 'ERDBEER',
      25: 'MÜHLE',
    }
    for (const [i, [x, z, w, d, h]] of walls.entries()) {
      const hay = h < 3,
        carton = [13, 16, 22].includes(i),
        castle = [2, 5, 6, 19, 21, 23].includes(i)
      const flavor = i === 22 ? pink : i === 13 ? '#8381e2' : cyan
      const color = hay ? straw : carton ? ivory : castle ? cheese : i === 3 ? '#ae4850' : red
      box(x, h / 2, z, w, h, d, color)
      for (let f = 0; f < 4; f++) {
        const a = f * quarter,
          span = f % 2 ? d : w,
          offset = (f % 2 ? w : d) / 2
        const u = Math.sin(a),
          v = Math.cos(a)
        const face = frame(x + offset * u, 0, z + offset * v, a)
        if (hay) {
          for (let j = 0; j < 7; j++) {
            const l = span * (0.16 + rand() * 0.32)
            face(
              (rand() - 0.5) * (span - l),
              0.21 + (j * (h - 0.41)) / 6,
              0.021,
              l,
              0.093,
              0.064,
              j % 2 ? '#ee8d26' : '#ffed86',
            )
          }
          for (const k of [-1, 1]) face(k * span * 0.26, h / 2, 0.077, 0.13, h, 0.09, brown)
          continue
        }
        if (carton) {
          face(0, h * 0.22, 0.031, span, h * 0.44, 0.08, flavor)
          face(0, h * 0.87, 0.031, span, h * 0.17, 0.08, flavor)
          for (let k = 0; k < 6; k++) {
            const dy = 0.36 + Math.sin(k * 1.2) * 0.28
            face(((k - 2.5) * span) / 6, h * 0.44 + dy / 2, 0.033, span / 6, dy, 0.079, flavor)
          }
          for (const k of [-1, 1]) {
            face(k * span * 0.23, h * 0.235, 0.092, 0.35, 0.64, 0.088, dark)
            face(k * span * 0.23 - 0.048, h * 0.235 + 0.151, 0.151, 0.13, 0.16, 0.052, ivory)
          }
          face(0, h * 0.15, 0.096, 0.51, 0.13, 0.11, dark)
        } else if (castle) {
          face(0, 0.29, 0.056, span, 0.54, 0.135, '#f48220')
          face(0, h - 0.17, 0.061, span, 0.32, 0.14, honey)
          for (let j = 0; j < 9; j++) {
            const size = 0.19 + rand() * 0.48
            const dx = (rand() - 0.5) * (span - size),
              dy = 0.88 + rand() * (h - 1.6)
            face(dx, dy, 0.036, size, size * 0.62, 0.091, '#e98523')
            face(dx, dy, 0.037, size * 0.62, size, 0.089, '#e98523')
            face(dx, dy + size * 0.27, 0.094, size * 0.54, size * 0.17, 0.051, '#c96920')
          }
        } else {
          for (let j = 0; j < Math.ceil(span / 0.55); j++)
            face(-span / 2 + 0.25 + j * 0.55, h / 2, 0.019, 0.078, h, 0.074, '#a8243d')
          for (const k of [-1, 1]) face(k * (span / 2 - 0.12), h / 2, 0.051, 0.25, h, 0.13, ivory)
          face(0, h - 0.21, 0.072, span, 0.35, 0.14, ivory)
          const b = Math.min(span - 0.59, 2.61)
          face(0, 1.3, 0.102, b, 2.6, 0.09, brown)
          for (const k of [-1, 1])
            face(0, 1.31, 0.161, Math.hypot(b, 2.51), 0.19, 0.11, ivory, k * Math.atan2(2.51, b))
          face(0, 2.66, 0.11, b + 0.24, 0.17, 0.23, ivory)
          if (h >= 6) {
            face(0, h - 1.62, 0.066, 1.62, 1.68, 0.11, ivory)
            face(0, h - 1.62, 0.125, 1.31, 1.37, 0.071, dark)
            for (const k of [-1, 1]) face(k * 0.34, h - 1.62, 0.168, 0.078, 1.38, 0.054, ivory)
          }
        }
        if (names[i] && (f === (x > 0 ? 3 : 1) || (carton && f === 2)))
          sign(
            x + u * (offset + 0.211),
            carton ? h * 0.62 : 3.24,
            z + v * (offset + 0.211),
            a,
            Math.min(span - 0.28, 4.12),
            0.93,
            names[i],
            carton ? flavor : ivory,
          )
      }
      if (hay) for (const k of [-1, 1]) box(x + k * w * 0.26, h + 0.019, z, 0.13, 0.035, d, brown)
      if (carton) {
        for (let k = 0; k < 6; k++)
          box(x, h + 0.15 + 0.29 * k, z, w, 0.31, d * (1 - k / 6), k % 2 ? ivory : '#cae7f2')
        box(x, h + 1.97, z, w, 0.63, 0.22, flavor)
        box(x + w / 4, h + 2.55, z + 0.62, 0.37, 3.72, 0.37, red, 0, 0.28)
        for (let k = 0; k < 4; k++)
          box(
            x + w / 4 - (k - 1.5) * 0.24,
            h + 2.55 + (k - 1.5) * 0.83,
            z + 0.62,
            0.39,
            0.34,
            0.39,
            ivory,
            0,
            0.28,
          )
      }
      if (castle && h > 4.8)
        for (const k of [-1, 1])
          for (const t of [-1, 1])
            box(x + (w / 2 - 0.47) * k, h + 0.44, z + (d / 2 - 0.47) * t, 1.06, 0.88, 1.06, honey)
    }
    const perch = (index, dx = 0) => {
      const [x, z, , , h] = walls[index]
      return [x + dx, h, z]
    }
    cow(...perch(8), 1.37, 1.18, dark, true)
    cow(...perch(3), -0.74, 1.02, brown, false)
    cow(...perch(0), 0.49, 0.87, '#6546a7', false)
    hen(...perch(9, -0.5), Math.PI, 1.64)
    hen(...perch(9, 2.27), 3.54, 0.7)
    hen(...perch(18), -0.54, 1.57)
    hen(...perch(27 in walls ? 27 : 24), 1.94, 1)
    // Four pink-and-white sails mark the dairy on the southern ridge.
    const mill = frame(...perch(25), Math.PI)
    for (let i = 0; i < 6; i++) mill(0, i * 0.57 + 0.27, 0, 4.2 - i * 0.22, 0.6, 3, i % 2 ? pink : ivory)
    for (let i = 0; i < 5; i++) mill(0, 3.63 + i * 0.47, 0, 4.55 - i * 0.88, 0.51, 3.73 - i * 0.69, red)
    for (let i = 0; i < 4; i++) {
      const a = i * quarter + 0.41
      const sail = (d, t, w, h, color) =>
        mill(
          d * Math.cos(a) - t * Math.sin(a),
          2.64 + d * Math.sin(a) + t * Math.cos(a),
          2.21,
          w,
          h,
          0.21,
          color,
          a,
        )
      sail(2.65, 0, 5.33, 0.21, brown)
      sail(3.12, 0.67, 4.01, 1.14, ivory)
      for (let j = 0; j < 4; j++) sail(1.59 + j * 0.92, 0.69, 0.31, 1.18, pink)
    }
    mill(0, 2.64, 2.42, 1.09, 1.09, 0.57, honey)
  },
}
