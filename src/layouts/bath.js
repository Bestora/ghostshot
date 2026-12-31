// The tub rim doubles as a three-sided walkway, with two entries at either end.
// Three giant soaps form a shortcut to the high shower rail.
const rim = (x, z, w, d) => [x, z, w, d, 3.2, 2.85, 'bridge']
const shower = (x, z, w, d) => [x, z, w, d, 4.7, 4.32, 'bridge']
const soaps = [
  [12, 2.5, 3.5, 3, 1.5, 0, 'plinth'],
  [12, -1.5, 3.5, 3, 3, 0, 'plinth'],
  [10, -5.5, 3, 3, 4.7, 4.32, 'bridge'],
]
const tunnels = [
  ['SPLASH', -11, -6, false, 14, 4, 3.2],
  ['DIVE', 8, 11, true, 14, 4, 4.7],
]
export default {
  buildings: [
    [-17, 16, 6.6, 6, 5.5],
    [17, -17, 6.6, 6, 6.5],
    [-5, -4, 4, 4, 2],
    [-19, -8, 4, 4, 7],
    [20, -5, 4, 6, 8],
    [5, 20, 5, 4, 6.3],
    [-15, -20, 4, 3, 2],
    [-22, -19, 3, 5, 9],
    [-2, -19, 4, 5, 8],
    [6, -17, 5, 3, 7],
    [8, -12, 3, 3, 1.9],
    [12, -9, 3, 3, 4.7],
    [-20, -1, 4, 3, 2],
    [-15, 8.5, 3, 3, 4],
    [-8, 11, 4, 4, 6],
    [-3, 16, 4, 3, 2],
    [-8, 20, 3, 3, 8],
    [0, 22, 4, 2, 3.8],
    [17, 20, 4, 5, 8],
    [15, 16, 3, 2, 1.9],
    [21, 9.5, 4, 4, 6],
    [18, 1, 3, 3, 2],
    [0, -9, 3, 3, 1.8],
    [-6, -11, 2, 3, 3.2],
    [7, 4, 3, 4, 1.8],
    [-1, 6, 3, 2, 3],
  ],
  tunnels,
  decks: [
    rim(-5.5, -14.5, 14, 3),
    rim(-5.5, 2.5, 14, 3),
    rim(0, -11.75, 3, 2.5),
    shower(3, -0.25, 3, 16.5),
    shower(6.5, -6, 4, 3),
    shower(9.25, 6.5, 9.5, 3),
    shower(-0.5, 11, 3, 3),
    ...soaps,
  ],
  stairs: [
    [-21, -14.5, 8.5, 0, 2.5, 3.2],
    [-19, 2.5, 6.5, 0, 2.4, 3.2],
    [-7, 8, 0, -4, 2.3, 3.2],
    [3, -14, 0, 5.5, 2.3, 4.7],
    [10, 22, 0, -8, 2.5, 4.7],
    [21, 5.9, -7, 0, 2.2, 4.7],
  ],
  starts: [
    [-18, 10],
    [13, -13],
    [19, 15],
    [-9, -19],
  ],
  pads: [
    [0, -3],
    [17, 11],
    [-12, 14],
    [-16, -3],
  ],
  rides: [
    [6, -8, 6, 0],
    [-4, 11, 8, 11],
    [12, -24, 12, -13],
    [-24, 21, -12, 21],
  ],
  cafes: [
    [4, -22],
    [22, -22],
    [-11, 6],
    [22, -10],
  ],
  balls: [
    [-13, 22],
    [-18, -22],
    [2, 11],
    [-22, -7],
    [-6, 14],
    [15, -7],
    [-6, -14],
    [22, 22],
    [4, -1],
    [-12, 0],
  ],
  items: [
    [-11, -6],
    [8, 11],
    [-22, -15],
    [-22, 22],
    [-5, 22],
    [-7, 0],
    [3, 3],
    [13, 22],
    [22, 4],
    [13, -22],
    [-22, 3],
    [-5, -8],
    [9, 0],
    [-2, 2],
    [-15, -12],
    [9.25, 6.5, 4.7],
    [0, -11.75, 3.2],
    [6.5, -6, 4.7],
    [3, 17],
    [-3, 8],
    [15, -1],
  ],

  detail({ box, sign, rand }) {
    const shine = '#e8fdff',
      blue = '#128cc8',
      pink = '#ff7e9c'
    // A shallow pool encloses the long peninsula. Ripples sit above the water.
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 10; j++) {
        const x = i * 2 - 12,
          z = j * 2 - 13
        if ((i === 0 || i === 12) && (j === 0 || j === 9)) continue
        box(x, 0.008, z, 2, 0.014, 2, (i + j) % 2 ? '#33c7dd' : '#28bacd')
        const u = x + rand() - 0.5,
          v = z + rand() - 0.5
        box(u, 0.021, v, 0.23 + rand() * 0.65, 0.015, 0.066, '#7bf5fd')
        box(u + 0.36, 0.021, v + 0.067, 0.19, 0.015, 0.066, shine)
      }
    for (let i = 0; i < 3; i++) {
      const [x, z, w, d, h] = soaps[i],
        c = [pink, '#70ffe6', '#d78bff'][i]
      box(x, h - 0.16, z, w + 0.06, 0.45, d + 0.06, c)
      box(x, h + 0.07, z, w - 0.47, 0.04, d - 0.47, shine)
      box(x, h + 0.1, z, w - 0.62, 0.04, d - 0.62, c)
      for (let j = 0; j < 3; j++) box(x + (j - 1) * 0.52, h + 0.13, z, 0.28, 0.04, 0.48, shine, 0.28)
    }
    for (const [name, x, z, alongX, length, width, h] of tunnels) {
      const a = alongX ? Math.PI / 2 : 0
      for (const side of [-1, 1]) {
        const u = x + (alongX ? side * (length / 2 + 0.065) : 0),
          v = z + (alongX ? 0 : side * (length / 2 + 0.065))
        sign(u, h - 0.26, v, a + (side === 1 ? 0 : Math.PI), 2.87, 0.45, name, alongX ? pink : shine)
        for (const dir of [-1, 1]) {
          const dx = alongX ? 0 : dir * (width / 2 + 0.5),
            dz = alongX ? dir * (width / 2 + 0.5) : 0
          for (let j = 0; j < 8; j++)
            box(u + dx, ((j + 0.5) * h) / 8, v + dz, 0.99, h / 8, 0.13, j % 2 ? shine : blue, a)
        }
      }
    }
  },
}
