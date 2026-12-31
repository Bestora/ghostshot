// The spell tree has solid roots and a staircase of open books circling its trunk.
// The western root tunnel leads to a lower branch. The eastern one opens above it.
const trunk = [4, -2, 3.8, 3.8, 14, 0, 'cover']
const pages = [
  [8, -4, 3.3, 3, 1.35],
  [8, -0.4, 3.2, 3, 2.7],
  [5.5, 2.3, 3.4, 2.8, 3.8],
  [1, 2.6, 3.6, 2.8, 4.7],
  [-0.8, -1, 3.2, 3, 5.7],
  [0.3, -5, 3.2, 3, 6.7],
  [4, -6.8, 3.1, 3.0, 7.7],
  [8, -5.7, 3.2, 3, 8.7],
]
const tunnels = [
  ['MOSS', -14, -3, false, 14, 3.8, 3],
  ['RUNE', 10, 13, true, 13, 4.6, 4.7],
]
export default {
  buildings: [
    [-19, 11, 5, 5, 8],
    [-14, -17, 5, 4, 5.4],
    [2, -19, 4, 5, 8],
    [16, -6, 5, 7, 9],
    [-4, -13, 4, 2, 2],
    [-5, 13, 5, 4, 5.4],
    [-20, 18, 3, 6, 6],
    [-5, -4, 3, 6, 5],
    [-19, -15, 3, 4, 6],
    [-8, -19, 3, 5, 5.7],
    [18, 6, 4, 4, 6.5],
    [-5, 7, 2, 3, 2],
    [6, -12, 4, 3, 4],
    [12, -20, 6, 3, 6],
    [-11, 20, 7, 3, 4],
    [14, 20, 3, 3, 1.6],
    [5, 20, 6, 3, 4.3],
    [20, -17, 3, 7, 6.4],
    [-13, 11, 3, 4, 9],
    [21, 12, 2, 4, 4.5],
    [-21, -4, 3, 8, 7],
    [20, -2, 2.5, 4, 5],
    [0, 20, 3, 2, 8],
    [11, 4, 3, 4, 6],
  ],
  decks: [
    trunk,
    ...pages.map(([x, z, w, d, h]) => [x, z, w, d, h, h < 2 ? 0 : h - 0.28, 'bridge']),
    [-8, 1, 6, 2.5, 3, 2.62, 'bridge'],
    [-3.4, 1, 3, 2.5, 3, 2.62, 'bridge'],
    [-14, -11.5, 2.6, 3, 3, 2.62, 'bridge'],
    [1, 7.75, 2.8, 7.5, 4.7, 4.32, 'bridge'],
    [1.5, 13, 4, 3, 4.7, 4.32, 'bridge'],
    [17.75, 13, 2.5, 2.6, 4.7, 4.32, 'bridge'],
    [-1.4, 12, 1, 1, 4.3, 0, 'cover'],
    [-1.4, 9, 1, 1, 4.3, 0, 'cover'],
    [-20, 5, 2, 3, 1.6, 0, 'plinth'],
    [6, 6, 3, 2, 1.7, 0, 'plinth'],
  ],
  tunnels,
  stairs: [
    [-22, 2.5, 5.1, 0, 2.3, 3],
    [-7, -11.5, -5.7, 0, 2.4, 3],
    [-8, 6.8, 0, -4.55, 2, 3],
    [14, 2, 0, 7.7, 2.6, 4.7],
    [9, 23, 0, -6.7, 2.7, 4.7],
  ],
  starts: [
    [-16, 18],
    [16, -15],
    [19, 19],
    [-21, -10],
  ],
  pads: [
    [-9, -6],
    [11, -13],
    [13, -1],
    [20, 1.5],
    [-6, 18],
    [-16, 6.5],
  ],
  rides: [
    [0, -6, 0, 6],
    [6, 13, 18, 13],
    [16, -16, 16, -12],
    [-16, 16, -10, 16],
  ],
  cafes: [
    [-17, -22],
    [1, -14],
    [-8, 9],
    [7, -22],
  ],
  balls: [
    [-1, 22],
    [-22, -17],
    [-11, 14],
    [-22, 22],
    [-22, 5],
    [-4, -16],
    [6, -16],
    [-11, -21],
    [5, -9],
    [8, -1],
  ],
  items: [
    [-14, -3],
    [-10, -15],
    [22, -8],
    [2, 16],
    [18, 10],
    [-3, -8],
    [-10, 2],
    [22, -22],
    [9, -7],
    [1, 0],
    [-3, 7],
    [10, 7],
    [-14, -10],
    [-2, -3],
    [0, 4],
    [-3.4, 1, 3],
    [10, 13, 4.7],
    [5.5, 2.3, 3.8],
    [3, 8],
    [-4, -22],
    [3, -5],
  ],
  detail({ box, sign, rand }) {
    const gold = '#ffc958',
      wood = '#783854',
      bark = '#482342',
      mint = '#7effde'
    box(4, 7, -2, 3.86, 14, 3.86, bark)
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * i) / 8
      const x = 4 + Math.cos(angle) * 1.9,
        z = -2 + Math.sin(angle) * 1.9
      box(x, 7, z, 0.29, 14, 0.34, i % 2 ? wood : '#965569', angle)
      const reach = 2.2 + rand() * 2.9
      box(
        4 + Math.cos(angle) * reach,
        13 + rand() * 2,
        -2 + Math.sin(angle) * reach,
        4,
        2.4,
        4.5,
        i % 2 ? '#1dbd92' : '#268382',
        angle,
      )
      box(4 + Math.cos(angle) * reach, 11.56, -2 + Math.sin(angle) * reach, 0.25, 1.2, 0.25, gold)
    }
    for (const [i, [x, z, w, d, top]] of pages.entries()) {
      box(x, top - 0.14, z, w + 0.05, 0.21, d + 0.05, '#ffeeb4')
      const hue = ['#d16ab9', '#395ec2', '#2cd2ad'][i % 3]
      for (const y of [top + 0.06, top - 0.26]) box(x, y, z, w + 0.12, 0.06, d + 0.12, hue)
      box(x, top + 0.11, z, 0.13, 0.06, d, gold)
      for (const dir of [-1, 1]) {
        box(x + dir * w * 0.24, top + 0.104, z, w * 0.43, 0.02, d * 0.89, '#ffecb9')
        for (let l = -3; l <= 3; l++)
          box(
            x + dir * w * 0.24,
            top + 0.123,
            z + l * 0.28,
            w * (0.18 + rand() * 0.16),
            0.018,
            0.079,
            bark,
          )
      }
    }
    // A ribbon of water branches into two rivulets below the tree.
    for (let i = 0; i < 104; i++) {
      const z = -25.75 + i * 0.5,
        x = -5 + Math.sin(z * 0.39) * 2.65
      box(x, 0.009, z, 2.86, 0.014, 0.5, '#1894ab')
      box(x + rand() - 0.5, 0.023, z, 0.3 + rand(), 0.015, 0.09, mint)
      for (const dir of [-1, 1]) box(x + 1.55 * dir, 0.019, z, 0.4, 0.016, 0.51, '#44c4ae')
    }
    for (const [name, x, z, alongX, length, width, h] of tunnels)
      for (const side of [-1, 1]) {
        const a = alongX ? (side * Math.PI) / 2 : side < 0 ? Math.PI : 0
        sign(
          x + Math.sin(a) * (length / 2 + 0.06),
          h - 0.26,
          z + Math.cos(a) * (length / 2 + 0.06),
          a,
          2.45,
          0.42,
          name,
          gold,
        )
        for (let j = 0; j < 7; j++) {
          const s = ((j - 3) * length) / 7
          box(
            x + (alongX ? s : side * (width / 2 - 0.06)),
            1.9,
            z + (alongX ? side * (width / 2 - 0.06) : s),
            0.22,
            0.52,
            0.22,
            j % 2 ? gold : mint,
            0,
            0.4,
          )
        }
      }
  },
}
