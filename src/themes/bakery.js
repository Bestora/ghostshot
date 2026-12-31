const ink = '#3a1c30',
  chip = '#562a31',
  crust = '#b2512b',
  toast = '#eb8b38',
  butter = '#ffd86d',
  vanilla = '#fff5cf',
  white = '#fffcf4',
  red = '#f24949',
  mint = '#84e7bf',
  sky = '#73dbfa',
  rose = '#ff80a6'
const icing = [rose, mint, sky, vanilla, '#cd95ff']
export default {
  name: 'Keksfabrik',
  sky: '#ffce93',
  fog: '#ffb992',
  ground: '#965840',
  wall: '#ba5c34',
  trim: '#66344b',
  accent: '#ffd061',
  build({ box, sign, walls, rand }) {
    const at = (x, y, z, a, k = 1) => {
      const c = Math.cos(a),
        s = Math.sin(a)
      return (u, v, t, w, h, d, color, angle = 0) =>
        box(
          x + k * (u * c + t * s),
          y + k * v,
          z + k * (t * c - u * s),
          w * k,
          h * k,
          d * k,
          color,
          a,
          angle,
        )
    }
    function eyes(place, y, z) {
      for (const i of [-1, 1]) {
        place(i * 0.54, y, z, 0.42, 0.64, 0.1, ink)
        place(i * 0.59, y + 0.16, z + 0.061, 0.16, 0.17, 0.052, white)
        place(i * 0.93, y - 0.38, z, 0.43, 0.18, 0.11, rose)
      }
    }
    // The bakery foreman is a chocolate chip cookie with a whisk and a toque.
    function chef(place) {
      place(0, 2.38, 0, 4.33, 2.73, 1.52, crust)
      place(0, 2.38, 0, 2.77, 4.3, 1.51, crust)
      place(0, 2.38, 0.1, 3.54, 3.54, 1.49, toast)
      place(0, 2.38, 0.33, 3.92, 2.24, 1.04, butter)
      place(0, 2.38, 0.36, 2.27, 3.72, 1.02, butter)
      for (const i of [-1, 1]) {
        place(i * 1.03, 0.22, 0, 1.25, 0.44, 1.6, ink)
        place(i * 1.55, 2.36, 0.911, 0.39, 0.45, 0.1, chip, i * 0.34)
        place(i * 0.69, 3.58, 0.941, 0.31, 0.32, 0.11, chip)
        place(i * 0.73, 1.03, 0.933, 0.3, 0.28, 0.1, chip)
        place(i * 0.52, 1.92, 1.07, 1.24, 0.39, 0.27, ink, i * 0.26)
        place(i * 1.15, 2.21, 1.07, 0.26, 0.38, 0.27, ink, i * 0.45)
        place(i * 2.35, 2.3, 0, 0.84, 0.59, 0.65, white, i * 0.34)
      }
      eyes(place, 2.92, 0.98)
      place(0, 2.33, 1.14, 0.55, 0.49, 0.59, toast)
      place(0, 4.11, 0, 3.19, 0.8, 1.98, white)
      place(0, 3.89, 0.1, 3.25, 0.34, 1.97, red)
      for (let i = -1; i <= 1; i++) place(i * 1.4, 4.99 - 0.28 * Math.abs(i), 0, 1.74, 1.29, 2.22, white)
      place(0, 5.55, 0, 1.22, 0.68, 1.94, white)
      place(2.84, 2.78, 0, 0.28, 2.14, 0.29, ink)
      for (const i of [-1, 1]) {
        place(2.84 + i * 0.29, 4.31, 0, 0.13, 1.31, 0.16, white, i * 0.19)
        place(2.84 + i * 0.31, 5.2, 0, 0.13, 0.69, 0.16, white, -i * 0.45)
      }
      place(2.84, 4.7, 0, 0.13, 1.54, 0.16, white)
      place(2.84, 5.5, 0, 0.44, 0.14, 0.16, white)
    }
    // Sprinting croissants with alternating strides and striped trainers.
    function croissant(place, dir) {
      for (let i = -3; i <= 3; i++) {
        const j = Math.abs(i)
        place(i * 0.67, 1.94 - 0.127 * i * i, 0, 1.11, 1.65 - j * 0.31, 1.88 - j * 0.31, crust, -i * 0.28)
        place(
          i * 0.67,
          2.13 - 0.127 * i * i,
          0.09,
          0.93,
          1.58 - j * 0.31,
          1.92 - j * 0.31,
          toast,
          -i * 0.28,
        )
        place(
          i * 0.67,
          2.57 - 0.14 * i * i,
          0.11,
          0.31,
          0.77 - j * 0.15,
          1.65 - j * 0.25,
          butter,
          -i * 0.28,
        )
      }
      for (const i of [-1, 1]) {
        place(i * 0.83, 0.92, i * dir * 0.48, 0.18, 1.14, 0.23, ink, i * 0.39)
        place(i, 0.39, i * dir * 0.66, 0.74, 0.54, 1.09, red)
        place(i, 0.17, i * dir * 0.71, 0.86, 0.27, 1.27, white)
        place(i, 0.42, i * dir * 0.74, 0.87, 0.1, 0.26, white, i * 0.41)
      }
      eyes(place, 2.11, 1.09)
      place(0, 1.71, 1.12, 0.34, 0.23, 0.09, ink)
      place(0, 1.6, 1.17, 0.19, 0.09, 0.05, rose)
    }
    // Tile the floor in toasted squares, leaving wide lanes of syrup.
    for (let i = -6; i <= 6; i++)
      for (let j = -6; j <= 6; j++) {
        const c = (i + j) % 2 ? '#ad6545' : '#b96b4a'
        if (j === 0 || i === 2 || i === -2) continue
        box(i * 4, 0.006, j * 4, 3.87, 0.01, 3.87, c)
        for (let n = 0; n < 3; n++)
          box(
            i * 4 + rand() * 3 - 1.5,
            0.016,
            j * 4 + rand() * 3 - 1.5,
            0.19,
            0.011,
            0.1,
            butter,
            rand() * 3,
          )
      }
    for (let i = -12; i <= 12; i++)
      for (const side of [-1, 1]) {
        box(i * 2, 0.008, 1.5 * side, 1, 0.014, 0.1, vanilla)
        box(8 * side, 0.008, i * 2, 0.14, 0.014, 1, vanilla)
      }
    walls.forEach(([x, z, w, d, h], i) => {
      const tint = icing[i % icing.length]
      if (i === 0 || i === 1 || i === 2 || i === 4 || i === 16) {
        // Copper ovens on tall legs, with a bright pastry window on every side.
        box(x, h / 2, z, w, h, d, chip)
        box(x, h / 2, z, w + 0.08, h - 0.66, d + 0.08, crust)
        for (let j = 0; j < 4; j++) {
          const angle = (j * Math.PI) / 2,
            place = at(x, h * 0.47, z, angle),
            width = j % 2 ? d : w,
            front = (j % 2 ? w : d) * 0.5
          place(0, 0, front + 0.08, width - 0.44, h * 0.62, 0.13, ink)
          place(0, 0, front + 0.17, width - 0.83, h * 0.42, 0.09, '#f45c36')
          for (const v of [-1, 1]) {
            place(0, v * h * 0.069, front + 0.23, width - 0.74, 0.12, 0.1, chip)
            place(v * (width / 2 - 0.62), h * 0.24, front + 0.24, 0.34, 0.34, 0.13, v > 0 ? mint : butter)
            for (let b = 0; b < 3; b++)
              place(
                (b - 1) * width * 0.22,
                v * h * 0.069 + 0.26,
                front + 0.24,
                width * 0.16,
                0.28,
                0.14,
                butter,
              )
          }
          place(0, h * 0.32, front + 0.17, width * 0.62, 0.17, 0.29, vanilla)
        }
      } else if (h > 4) {
        // Tiered icing over a layered sponge.
        box(x, h / 2, z, w, h, d, toast)
        const layers = Math.ceil(h / 1.26)
        for (let j = 0; j < layers; j++) {
          box(x, (h * (j + 0.5)) / layers, z, w + 0.05, 0.19, d + 0.05, j % 2 ? chip : vanilla)
        }
        box(x, h - 0.33, z, w + 0.09, 0.66, d + 0.09, tint)
        for (let j = 0; j < 10; j++) {
          const u = rand() - 0.5,
            n = rand() * 0.84
          box(x + u * (w - 0.38), h - 0.6 - n / 2, z, 0.33, n + 0.12, d + 0.12, tint)
          box(
            x + (rand() - 0.5) * (w - 0.31),
            h + 0.05,
            z + (rand() - 0.5) * (d - 0.31),
            0.35,
            0.1,
            0.12,
            icing[(i + j) % icing.length],
            rand() * 3,
          )
        }
      } else {
        // Biscuit piles with cross-hatched waffle tops.
        box(x, h / 2, z, w, h, d, toast)
        for (let j = 0; j < h - 0.24; j += 0.55) box(x, j + 0.14, z, w + 0.04, 0.14, d + 0.04, crust)
        for (let j = -2; j <= 2; j++) {
          box(x + j * w * 0.19, h + 0.03, z, 0.13, 0.07, d, butter)
          box(x, h + 0.03, z + j * d * 0.19, w, 0.07, 0.13, butter)
        }
      }
    })
    const perch = (i, k) => {
      const [x, z, , , h] = walls[i]
      return at(x, h, z, Math.atan2(-x, -z), k)
    }
    chef(perch(0, 1.73))
    croissant(perch(1, 1), 1)
    croissant(perch(2, 1.17), -1)
    // A huge rolling pin and candy-striped chimneys mark the southern skyline.
    const pin = at(0, 10, 28, Math.PI)
    pin(0, 0, 0, 31, 0.91, 1, chip)
    pin(0, 0, 0, 21, 3.2, 3.2, toast)
    for (const k of [-1, 1]) {
      pin(k * 10, 0, 0, 0.52, 3.37, 3.37, butter)
      pin(k * 13.9, 0, 0, 3.78, 1.36, 1.36, red)
    }
    sign(0, 10, 26.36, Math.PI, 10, 2.1, 'COOKIE CO.', butter)
    for (const i of [4, 16]) {
      const [x, z, , , h] = walls[i]
      for (let j = 0; j < 8; j++) box(x, h + j * 0.75 + 0.375, z, 1.87, 0.75, 1.87, j % 2 ? white : red)
      box(x, h + 6.1, z, 2.23, 0.48, 2.23, chip)
      for (let j = 0; j < 5; j++)
        box(
          x + j * 0.75,
          h + 7 + j * 1.45,
          z,
          1 + j * 0.29,
          1.15 + j * 0.17,
          1 + j * 0.29,
          vanilla,
          rand(),
        )
    }
  },
}
