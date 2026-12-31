// A continuous candy ribbon bends across the arena three times. The fourth
// crossing is a higher shortcut reachable with a jump from either lower bend.
const ribbon = [
  [-17, -12],
  [9, -12],
  [9, 0],
  [-10, 0],
  [-10, 19],
  [7, 19],
]
const stripe = ['#ff4c94', '#ff8d51', '#ffeb56', '#66ffb5', '#41cfff', '#aa83ff']
const road = (x, z, w, d) => [x, z, w, d, 3.4, 3.04, 'bridge']
export default {
  buildings: [
    [-15, -5, 6, 6, 9],
    [-10, -20, 4, 4, 2],
    [-2, -20, 5, 4, 6],
    [17, 8, 7, 5, 10],
    [20, -15, 3, 6, 2.1],
    [-19, 15, 5, 5, 7],
    [14, 12, 3, 2, 2],
    [4, 11, 3, 6, 4.7],
    [-17, 3.5, 4, 4, 7],
    [0, 15, 4, 2, 2.2],
    [15, -7, 4, 7, 4.6],
    [4.5, -5, 3, 2, 1.9],
    [-5, -6, 5, 2.5, 1.9],
    [-17, 9, 3, 2, 1.5],
    [16, 18, 3, 4, 2.2],
    [20, 1, 3, 4, 2],
    [-20, -19, 4, 5, 6],
    [-5, 14, 2, 3, 2.1],
    [12, -19, 4, 4, 7],
    [20, 17, 2, 7, 6],
    [-17, 21, 6, 2, 2],
    [-21, -4, 2, 6, 8],
    [6, -19, 3, 5, 8],
    [16, 2, 2, 2, 2.1],
    [10, 6, 4, 4, 6],
  ],
  tunnels: [
    ['MINT', -8, -12, true, 12, 4, 3.4],
    ['POP', -10, 11, false, 10, 3.6, 3.4],
  ],
  decks: [
    road(-16.25, -12, 4.5, 3),
    road(4.25, -12, 12.5, 3),
    road(9, -6, 3, 9),
    road(-0.5, 0, 22, 3),
    road(-10, 3.75, 3, 4.5),
    road(-10, 16.75, 3, 1.5),
    road(-1.5, 19, 20, 3),
    [0, -5.75, 3, 15.5, 5.55, 5.22, 'bridge'],
    [0, 3.5, 5, 3, 5.55, 5.22, 'bridge'],
    [0, 6, 2, 2, 4, 0, 'plinth'],
    [0, 9, 3, 2, 2, 0, 'plinth'],
    [9, -9, 1, 1, 3.04, 0, 'plinth'],
    [-12.5, 19, 2, 2, 2, 0, 'plinth'],
  ],
  stairs: [
    [-23.5, -12, 5, 0, 2.6, 3.4],
    [3.5, -8, 4, 0, 2.4, 3.4],
    [-4, 7, 0, -5.5, 2.3, 3.4],
    [14, 0, -3.5, 0, 2.5, 3.4],
    [7, 11, 0, 6.5, 2.3, 3.4],
  ],
  starts: [
    [-15, 12],
    [17, -12],
    [11, 20],
    [-14, -19],
  ],
  pads: [
    [-5, 10],
    [1.9, -9.6],
    [11, 13],
    [-14, -17],
    [11.5, -4],
    [-8, -3],
  ],
  rides: [
    [16, -24, 16, -13],
    [-6, 23, 6, 23],
    [-21, 1, -21, 10],
    [-11, -24, 1, -24],
  ],
  cafes: [
    [-22, -9],
    [-22, 22],
    [22, -22],
    [21, -4],
  ],
  balls: [
    [5, -3],
    [-22, 11],
    [18, 12],
    [15, -19],
    [-1, 4],
    [-3, -11],
    [5, 19],
    [-7, 17],
    [17, 0],
    [-18, 7],
  ],
  items: [
    [-10, 11],
    [-22, 3],
    [22, 17],
    [-11, 22],
    [13, 4],
    [6, 7],
    [9, -14],
    [-1, -17],
    [-1, -4],
    [-16, -1],
    [8, 1],
    [1, 13],
    [-15, -9],
    [-7, -22],
    [-4, 0],
    [-1.5, 19, 3.4],
    [-8, -12, 3.4],
    [-10, 3.75, 3.4],
    [2, 1],
    [22, 5],
    [9, -22],
  ],
  detail({ box, sign }) {
    for (let i = 1; i < ribbon.length; i++) {
      const [x, z] = ribbon[i - 1],
        [xx, zz] = ribbon[i]
      const n = Math.hypot(xx - x, zz - z),
        dx = (xx - x) / n,
        dz = (zz - z) / n
      for (const [j, color] of stripe.entries()) {
        const shift = (j - 2.5) * 0.44
        const length = n + 2.64
        box(
          (x + xx) / 2 - shift * dz,
          3.46 + i * 0.004,
          (z + zz) / 2 + shift * dx,
          dx ? length : 0.44,
          0.02,
          dz ? length : 0.44,
          color,
        )
        box(
          (x + xx) / 2 - shift * dz,
          3.02 - i * 0.004,
          (z + zz) / 2 + shift * dx,
          dx ? length : 0.44,
          0.02,
          dz ? length : 0.44,
          color,
        )
      }
    }
    // A hollow pixel star marks the upper jump. Its feet stand on solid plinths.
    for (const dir of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const x = dir * (2.2 - j * 0.38)
        box(x, 7.85 + j * 0.41, 3.6, 0.47, 0.47, 0.42, j % 2 ? '#fffbd9' : '#ffce3c')
      }
      for (let i = 0; i < 16; i++) {
        box(dir * 1.25, 5.6, -12.5 + i, 0.23, 0.06, 0.65, stripe[i % 6])
      }
      sign(-8 + dir * 6.05, 3.14, -12, (dir * Math.PI) / 2, 2.5, 0.44, 'MINT', '#7bffe3')
      sign(-10, 3.14, 11 + dir * 5.05, dir > 0 ? 0 : Math.PI, 2.5, 0.44, 'POP', '#ff5eae')
    }
    // Winding floor trail below the shortcut, with collectible-like stars flush to the ground.
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2
      const x = 6 * Math.sin(a),
        z = 3.5 * Math.sin(2 * a)
      box(x, 0.02, z, 0.45, 0.026, 0.32, stripe[Math.floor(i / 10) % 6], a)
    }
  },
}
