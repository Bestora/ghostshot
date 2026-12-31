// The pink pinball rail passes under the yellow claw gantry. The two
// levels are just close enough for a jump between the rails.
const low = 3.35,
  high = 5.5
const tunnels = [
  ['TILT', -6, -14, true, 14, 4, low],
  ['BONUS', 12, 6, false, 12, 3.8, high],
]
const rail = (x, z, w, d, h = low) => [x, z, w, d, h, h - 0.33, 'bridge']
const posts = [
  [-5.5, -5.5],
  [-5.5, 5.5],
  [5.5, 5.5],
  [5.5, -5.5],
]
const keys = [
  [-12, 14, 2],
  [-8, 16, 3.8],
  [-4, 17.5, 5.5],
  [1, 17, 5.5],
  [5, 15, 5.5],
]
const decks = [
  rail(-15.25, -14, 4.5, 3),
  rail(-16, -1.5, 3, 22),
  rail(-11, 11, 13, 3),
  rail(-2.75, -1.5, 23.5, 3),
  rail(3, -14, 4, 3),
  rail(3.5, -10.25, 3, 4.5),
  ...posts.map(([x, z]) => [x, z, 1.1, 1.1, high - 0.33, 0, 'cover']),
  rail(-5.5, 0, 2.6, 13.6, high),
  rail(5.5, 0, 2.6, 13.6, high),
  rail(0, -5.5, 8.4, 2.6, high),
  rail(0, 5.5, 8.4, 2.6, high),
  rail(7.95, 5.5, 2.3, 2.6, high),
  rail(12, -2.5, 3, 5, high),
  rail(12, 13.5, 3, 3, high),
  rail(9, 13.5, 3, 3, high),
  ...keys.map(([x, z, h]) => [x, z, 3, 3, h, 0, 'plinth']),
]
export default {
  buildings: [
    [-19, -19, 5, 5, 9],
    [5, -20, 4, 5, 6.6],
    [18, -15, 6, 6, 8],
    [-21, 3, 4, 6, 7.5],
    [-20.5, 19, 4, 5, 7.2],
    [19, 14, 6, 5, 8.5],
    [-11, 2, 3, 4, 5.4],
    [-4, -21, 4, 3, 6],
    [11, -18, 3, 3, 4.7],
    [20, -5, 4, 4, 6.5],
    [7, 21, 5, 3, 6.8],
    [-20, -10, 3, 3, 2],
    [-12, -8, 3, 3, 2],
    [-2, -8, 2.4, 2.4, 2.2],
    [0, 5, 3.2, 3.2, 1.9],
    [15, -8, 3, 3, 2],
    [21, 9, 3, 3, 2],
    [-21, 12, 2.5, 3, 6.8],
    [-11, -20, 3, 3, 2],
    [-12, 21, 3, 3, 2],
    [-4.25, 8.6, 3, 2.6, 2.1],
    [14, 21, 3, 4, 5.8],
    [-21, -2.5, 3.5, 3.6, 6],
    [10, -11, 3, 4, 6.8],
    [17, -2, 2, 3, 2.2],
    [-9, 7, 3, 3, 2],
    [21, 20, 3, 3, 2],
  ],
  tunnels,
  decks,
  stairs: [
    [-7.5, -23, 0, 6, 2.7, low],
    [-22, -6, 4.5, 0, 2.5, low],
    [-16, 18.5, 0, -6, 2.6, low],
    [-3, 4.5, 0, -4.5, 2.5, low],
    [23, 4, -8.1, 0, 2.7, high],
    [11, 23, 0, -8, 2.4, high],
  ],
  starts: [
    [-13, 6],
    [18, -11],
    [15, 17],
    [-14, -19],
  ],
  pads: [
    [-21, -14],
    [0, -19],
    [9.5, -6],
    [2, 11],
    [-8, -5],
    [18, 20],
  ],
  rides: [
    [12, -4, 12, 8],
    [-3, -5, 3, -5],
    [-1, 9, -1, 13],
    [9, -22, 21, -22],
  ],
  cafes: [
    [2, 22],
    [-22, 8],
    [7, -15],
    [17, 9],
  ],
  balls: [
    [22, -17],
    [-22, 15],
    [14, -16],
    [6, -10],
    [-11, -1],
    [-2, 15],
    [-16, 11],
    [-3, 6],
    [2, -14],
    [6, 18],
  ],
  items: [
    [12, 6],
    [16, -22],
    [1, -9],
    [-7, 13],
    [-6, 3],
    [-14, -11],
    [9, 13],
    [-17, 20],
    [7, 0],
    [14, -1],
    [-3, -3],
    [4, -4],
    [3, 5],
    [8, -22],
    [-5, -9],
    [7.95, 5.5, 5.5],
    [-16, -1.5, 3.35],
    [-6, -14, 3.35],
    [1, 0],
    [-9, 22],
    [20, 1],
  ],
  detail({ box, sign }) {
    const yellow = '#ffcc44',
      pink = '#ff4fa6',
      blue = '#62fbff',
      ink = '#241a48',
      white = '#fffded'
    // Piano key jumps trace the lower edge from the flipper up to the bonus rail.
    for (const [i, [x, z, h]] of keys.entries()) {
      const c = [pink, blue, yellow, '#95fd81', '#cc99ff'][i]
      box(x, h - 0.63, z, 3.04, 1.1, 3.04, ink)
      box(x, h - 0.16, z, 3.08, 0.32, 3.08, c)
      box(x, h + 0.056, z, 2.77, 0.115, 2.77, white)
      box(x, h + 0.12, z, 2.44, 0.05, 2.44, c)
      for (const side of [-1, 1])
        box(x - 0.22, h + 0.16, z + 0.32 * side, 1.13, 0.05, 0.35, ink, -side * 0.67)
      box(x, h - 0.78, z + 1.53, 1.7, 0.31, 0.05, c)
      for (let j = 0; j <= i; j++)
        box(x + (j - 0.5 * i) * 0.31, h - 0.78, z + 1.57, 0.14, 0.22, 0.05, ink)
    }
    for (const [x, z] of posts) {
      for (const side of [-1, 1]) {
        box(x + 0.56 * side, 2.5, z, 0.04, 5, 0.34, yellow)
        box(x, 2.5, z + 0.56 * side, 0.34, 5, 0.04, yellow)
      }
      for (const y of [0.5, 2.55, 4.7]) box(x, y, z, 1.23, 0.29, 1.23, ink)
    }
    const tracks = [
      [-6, -14, 14, 4, low],
      [12, 6, 3.8, 12, high],
      ...decks.filter((d) => d[6] === 'bridge'),
    ]
    for (const [x, z, w, d, h] of tracks) {
      const c = h === high ? yellow : pink
      box(x, h + 0.054, z, w, 0.03, d, ink)
      const horiz = w > d
      for (const side of [-1, 1]) {
        box(
          x + (horiz ? 0 : side * (w / 2 - 0.16)),
          h + 0.081,
          z + (horiz ? side * (d / 2 - 0.16) : 0),
          horiz ? w : 0.19,
          0.024,
          horiz ? 0.19 : d,
          c,
        )
      }
      const len = Math.max(w, d)
      for (let j = 0.7; j < len - 0.3; j += 1.2)
        box(
          x + (horiz ? j - len / 2 : 0),
          h + 0.094,
          z + (horiz ? 0 : j - len / 2),
          horiz ? 0.48 : 0.12,
          0.022,
          horiz ? 0.12 : 0.48,
          white,
        )
    }
    for (const [name, x, z, alongX, length, width, h] of tunnels) {
      const c = alongX ? pink : yellow
      for (const side of [-1, 1]) {
        const a = alongX ? (side * Math.PI) / 2 : side === 1 ? 0 : Math.PI
        const end = (length / 2 + 0.065) * side
        sign(x + (alongX ? end : 0), h - 0.23, z + (alongX ? 0 : end), a, 3.1, 0.48, name, c)
        for (let j = 0.22; j < length; j += 1.35) {
          const u = j - length / 2,
            v = side * (width / 2 - 0.05)
          box(x + (alongX ? u : v), 0.53, z + (alongX ? v : u), 0.1, 1.06, 0.1, c)
          box(x + (alongX ? u : v), h - 0.84, z + (alongX ? v : u), 0.16, 0.68, 0.16, blue)
        }
      }
    }
    // Lit flipper bats on the playfield lead to the sequence of keys.
    for (const dir of [-1, 1]) {
      const a = dir * 0.42
      box(dir * 6, 0.04, 19, 7, 0.035, 1.38, ink, a)
      box(dir * 6, 0.069, 19, 6.6, 0.03, 1.04, pink, a)
      box(dir * 6, 0.089, 19, 6, 0.018, 0.38, white, a)
      box(dir * 8.8, 0.11, 17.74, 0.65, 0.023, 0.65, blue, Math.PI / 4)
    }
  },
}
