const umber = '#502a31',
  wood = '#83412e',
  pine = '#e29b55',
  bone = '#fff2be'
const iron = '#3b3541',
  dusk = '#223140',
  sun = '#ffd05d',
  vermilion = '#d34733'
const shops = [
  'SHERIFF',
  'POST',
  'BANK',
  'SALOON',
  'SPURS',
  'BISON',
  'BARBER',
  'POKER',
  'WATER',
  'STABLES',
  'GOLD',
]

export default {
  name: 'Staubtal',
  base: 0,
  sky: '#7ac9da',
  fog: '#eda36e',
  ground: '#d48a4a',
  wall: '#bc5734',
  trim: '#613536',
  accent: '#ffce67',
  build({ box, sign, walls, rand }) {
    // Work in facade coordinates, with positive local Z pointing into the street.
    function front(x, z, angle, depth = 0) {
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      return (u, y, v, w, h, d, color, spin = 0) =>
        box(x + u * dz + (depth + v) * dx, y, z - u * dx + (depth + v) * dz, w, h, d, color, angle, spin)
    }
    function cactus(x, y, z, s, angle) {
      const place = front(x, z, angle)
      const part = (u, v, w, h, col) => place(u * s, y + v * s, 0, w * s, h * s, 0.52 * s, col)
      const dark = '#29765c',
        light = '#72b955'
      part(0, 1.92, 0.76, 3.84, dark)
      part(0, 3.93, 0.48, 0.21, light)
      place(-0.16 * s, y + 1.98 * s, 0.27 * s, 0.14 * s, 3.58 * s, 0.045 * s, light)
      for (const k of [-1, 1]) {
        const Y = k > 0 ? 1.57 : 1.04
        part(k * 0.69, Y, 1.07, 0.51, dark)
        part(k * 1.04, Y + 0.69, 0.49, 1.63, dark)
        part(k * 1.04, Y + 1.58, 0.33, 0.2, light)
        place(k * 1.12 * s, y + (Y + 0.64) * s, 0.283 * s, 0.09 * s, 1.46 * s, 0.04 * s, light)
      }
      part(1.02, 3.39, 0.24, 0.31, '#ff315d')
      part(-0.12, 4.14, 0.31, 0.31, '#ff657b')
    }
    // A monumental bison on the southern trading post faces north.
    function bison(x, y, z) {
      const put = front(x, z, Math.PI)
      const b = (u, v, t, w, h, d, c) => put(u, y + v, t, w, h, d, c)
      b(0, 2.52, -0.72, 4.71, 3.3, 4.6, '#874034')
      b(0, 3.6, 0.32, 5.51, 3.71, 3.29, '#602f2b')
      b(0, 5.11, 0.2, 4.31, 1.88, 2.67, '#753528')
      b(0, 4.06, 2.05, 4.49, 3.64, 2.57, '#47252b')
      b(0, 5.71, 2.23, 3.48, 1.01, 2.51, '#362433')
      b(0, 2.75, 3.32, 2.72, 1.24, 1.16, '#d28b68')
      b(0, 1.7, 2.74, 1.44, 0.95, 0.89, umber)
      for (const k of [-1, 1]) {
        for (const t of [-1.76, 0.86]) {
          b(k * 1.47, 0.84, t, 0.95, 1.65, 1.17, wood)
          b(k * 1.47, 0.24, t, 1.02, 0.57, 1.29, dusk)
        }
        b(k * 1.24, 4.01, 3.41, 0.84, 0.83, 0.3, bone)
        b(k * 1.12, 3.94, 3.63, 0.43, 0.65, 0.16, dusk)
        b(k * 0.79, 2.85, 3.98, 0.44, 0.47, 0.21, umber)
        b(k * 2.88, 4.86, 2.24, 1.75, 0.71, 0.83, bone)
        b(k * 3.86, 5.42, 2.24, 0.72, 1.38, 0.67, bone)
        b(k * 4.02, 6.45, 2.24, 0.4, 0.82, 0.39, sun)
        b(k * 2.63, 3.93, 2.22, 1.23, 0.56, 0.67, wood)
      }
    }
    function tank(x, z, h) {
      const vat = front(x, z, Math.PI / 2)
      const y = h + 2.6
      for (const [w, d] of [
        [5.3, 2.4],
        [4.4, 4.4],
        [2.4, 5.3],
      ]) {
        vat(0, y, 0, w, 5.21, d, '#b76a45')
        for (const v of [-2.32, -1.47, 1.47, 2.32]) vat(0, y + v, 0, w + 0.12, 0.21, d + 0.12, iron)
      }
      sign(x + 2.73, y, z, Math.PI / 2, 3.62, 0.94, 'WATER', '#6aebf4')
      for (let j = 0; j < 5; j++)
        vat(0, y + 2.79 + j * 0.32, 0, 6 - j * 1.17, 0.35, 6 - j * 1.17, '#267e7c')
      vat(0, y + 4.33, 0, 0.39, 0.61, 0.39, sun)
    }
    walls.forEach(([x, z, w, d, h], i) => {
      const ridge = [18, 22, 23, 24, 28].includes(i)
      const angle = w >= d ? (z > 0 ? Math.PI : 0) : x > 0 ? -Math.PI / 2 : Math.PI / 2
      const length = Math.max(w, d),
        depth = Math.min(w, d)
      const fac = front(x, z, angle, depth / 2)
      const hues = [
        '#ad463c',
        '#488e89',
        '#ecb358',
        '#b83437',
        '#84709d',
        '#c46b37',
        '#267079',
        '#bd5155',
        '#99603d',
        '#a05b3a',
        '#327882',
      ]
      const col = hues[i % hues.length]
      box(x, h / 2, z, w, h, d, ridge ? '#b7482b' : h < 3 ? wood : col)
      if (ridge) {
        // Wind-cut sandstone layers and stepped capstone silhouettes.
        const strata = ['#ce6335', '#e57b40', '#f49e4c', '#b74532', '#b75629', '#ed8751']
        for (let j = 0; j < 10; j++) {
          const lip = 0.03 + rand() * 0.21
          box(x, ((j + 0.5) * h) / 10, z, w + lip, h / 10, d + lip, strata[(i + j) % strata.length])
        }
        box(x, h + 0.16, z, w + 0.28, 0.34, d + 0.28, '#ffbd62')
        cactus(x, h + 0.31, z, 0.88 + rand() * 0.55, angle)
        return
      }
      if (h < 3) {
        const hay = [11, 13, 16, 20, 27].includes(i)
        if (hay)
          for (let j = 0; j < 3; j++)
            box(
              x,
              ((j + 0.5) * h) / 3,
              z,
              w + 0.034,
              h / 3 - 0.055,
              d + 0.034,
              ['#efaa3d', '#ffc95a', '#d88d38'][j],
            )
        for (const k of [-1, 1]) {
          box(x + k * w * 0.31, h / 2, z, 0.135, h + 0.046, d + 0.09, hay ? wood : iron)
          box(x, h * 0.5 + k * h * 0.4, z, w + 0.08, 0.16, d + 0.075, hay ? '#f7ce6f' : pine)
        }
        if (!hay) {
          fac(0, h / 2, 0.08, length * 0.77, h * 0.69, 0.09, vermilion)
          for (const k of [-1, 1]) fac(0, h / 2, 0.16, length * 0.82, 0.17, 0.078, bone, k * 0.64)
        } else
          for (let j = 0; j < 5; j++)
            fac((rand() - 0.5) * length * 0.77, 0.3 + rand() * (h - 0.6), 0.084, 0.3, 0.042, 0.034, bone)
        return
      }
      // Painted lap siding and timber corner posts wrap all four elevations.
      for (let y = 0.4; y < h - 0.2; y += 0.52) box(x, y, z, w + 0.036, 0.055, d + 0.036, wood)
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          box(x + a * (w / 2 - 0.06), h / 2, z + b * (d / 2 - 0.06), 0.29, h, 0.29, umber)
      for (const y of [0.23, h - 0.19]) box(x, y, z, w + 0.23, 0.27, d + 0.23, bone)
      for (let level = 3; level < h - 0.9; level += 2.75) {
        box(x, level, z, w + 0.25, 0.19, d + 0.25, umber)
        if (i === 8) {
          for (const k of [-1, 1]) fac(0, level - 1.38, 0.1, length * 0.99, 0.28, 0.16, wood, k * 0.44)
          continue
        }
        for (const k of [-1, 1]) {
          box(x + k * w * 0.22, level + 1.1, z, 0.9, 1.35, d + 0.087, dusk)
          box(x + k * w * 0.22, level + 1.23, z, 0.67, 0.85, d + 0.109, rand() > 0.42 ? sun : '#55a3ac')
          box(x, level + 1.1, z + k * d * 0.22, w + 0.087, 1.35, 0.9, dusk)
          box(x, level + 1.23, z + k * d * 0.22, w + 0.109, 0.85, 0.67, rand() > 0.52 ? sun : '#55a3ac')
        }
      }
      for (const back of [false, true]) {
        const door = front(x, z, angle + (back ? Math.PI : 0), depth / 2)
        door(0, 1.4, 0.04, 1.82, 2.71, 0.16, umber)
        for (const k of [-1, 1]) {
          door(k * 0.41, 1.01, 0.14, 0.73, i === 3 ? 1.14 : 1.83, 0.11, pine)
          for (const j of [-1, 1]) door(k * 0.41, 1.1 + j * 0.41, 0.204, 0.72, 0.084, 0.08, wood)
          door(k * 0.19, 1.06, 0.237, 0.105, 0.127, 0.046, sun)
          door(k * 0.95, 1.32, 0.07, 0.17, 2.66, 0.25, bone)
          if (length > 3.9) {
            const u = k * length * 0.33
            door(u, 1.5, 0.053, 1, 1.37, 0.14, umber)
            door(u, 1.5, 0.11, 0.82, 1.17, 0.087, '#ffca65')
            door(u, 1.5, 0.161, 0.094, 1.22, 0.065, wood)
            door(u, 1.5, 0.161, 0.91, 0.093, 0.069, wood)
          }
        }
        door(0, 2.53, 0.1, length - 0.12, 0.2, 0.39, umber)
        door(0, 2.66, 0.15, length - 0.14, 0.13, 0.31, iron)
      }
      // A stepped false front sits on the plaza-facing side of each shop.
      const word = shops[i] || { 19: 'MINE', 21: 'RANCH', 26: 'TELEGRAPH' }[i]
      if (word) {
        const width = Math.min(length - 0.55, 4.4)
        const sy = Math.min(h - 0.65, 3.33)
        fac(0, sy, 0.124, width + 0.27, width * 0.26 + 0.23, 0.17, umber)
        sign(
          x + Math.sin(angle) * (depth / 2 + 0.24),
          sy,
          z + Math.cos(angle) * (depth / 2 + 0.24),
          angle,
          width,
          width * 0.26,
          word,
          bone,
        )
      }
      if (i === 8) tank(x, z, h)
      if (i === 5) bison(x, h, z)
      if (i === 3) {
        const top = front(x, z, angle)
        top(0, h + 0.3, 0, 7, 0.54, 4.91, '#774030')
        top(0, h + 0.84, 0, 4.16, 1.59, 3.23, wood)
        top(0, h + 1.19, 0, 4.28, 0.6, 3.34, vermilion)
        top(0, h + 2.01, 0, 3.88, 1.29, 3.12, '#965139')
        for (const k of [-1, 1]) {
          top(k * 3.61, h + 0.7, 0, 1.26, 0.47, 4.24, wood, k * 0.49)
          top(k * 1.21, h + 2.68, 0, 1.25, 0.4, 2.83, '#a85e42')
        }
      }
      if (i === 0) {
        const mill = front(x, z, angle)
        mill(0, h + 2.26, 0, 0.47, 4.76, 0.51, wood)
        for (let j = 0; j < 10; j++) {
          const a = (j * Math.PI) / 5
          mill(
            Math.cos(a) * 2.34,
            h + 4.2 + Math.sin(a) * 2.34,
            0.31,
            2.08,
            0.67,
            0.19,
            j % 2 ? bone : vermilion,
            a,
          )
          mill(Math.cos(a), h + 4.2 + Math.sin(a), 0.31, 1.98, 0.16, 0.21, iron, a)
        }
        mill(0, h + 4.2, 0.41, 0.83, 0.83, 0.39, sun)
      }
    })
    for (const [x, z, s] of [
      [-18, 27, 2.45],
      [28, -11, 2.6],
      [-27, 3, 2.1],
      [12, -28, 2.4],
    ])
      cactus(x, 4.5, z, s, Math.atan2(-x, -z))
    // Windblown sand drifts are painted flush with the road.
    for (let i = 0; i < 96; i++)
      box(
        rand() * 49 - 24.5,
        0.013,
        rand() * 49 - 24.5,
        0.11 + rand() * 0.63,
        0.018,
        0.036 + rand() * 0.09,
        i % 2 ? '#ebb966' : '#c37943',
        -0.21,
      )
  },
}
