// A continuous elevated parapet around the crucible. Players below can escape
// through the two vaults, jump across the forge steps, or run the outer lanes.
export default {
  buildings: [
    [-15, -13, 6, 6, 11],
    [-2, -19, 5, 6, 9],
    [5, -17, 4, 5, 4.2],
    [15, -5, 6, 7, 10],
    [20, 1, 3, 6, 4.2],
    [12, 16, 8, 6, 12],
    [-5, 15, 4, 4, 4.2],
    [-13, 17, 5, 6, 8],
    [-19, 0, 6, 7, 10],
    [10, -13, 4, 4, 6],
    [-20, 14, 4, 6, 4.2],
    [6, -4, 2, 2, 2],
    [-13, 1, 2, 3, 2.1],
    [3, -12, 4, 2, 2.1],
    [-5, -12, 2, 2, 1.9],
    [14, 8, 2, 3, 1.8],
    [-9, -21, 5, 2, 2.2],
    [-20, -7, 4, 3, 2.1],
    [20, -16, 4, 7, 13],
    [-20, 20, 4, 3, 2.1],
    [6, 21, 5, 2, 2.2],
    [20, 16, 4, 7, 6],
    [16, -20, 3, 4, 10],
    [-3, 21, 4, 2, 1.6],
    [-18, -20, 7, 4, 9],
    [-2, 1.5, 2, 2.5, 1.35],
    [1, -3, 3, 2, 2.2],
    [3, 2, 2.5, 2, 1.7],
  ],
  tunnels: [
    ['I', -8, -1, false, 13, 4, 4.2],
    ['II', 3, 8, true, 12, 4, 4.2],
  ],
  decks: [
    [-8, 7.5, 3, 4, 4.2, 3.8, 'bridge'],
    [-4.75, 8, 3.5, 3, 4.2, 3.8, 'bridge'],
    [-8, -9, 3, 3, 4.2, 3.8, 'bridge'],
    [0.5, -9, 14, 3, 4.2, 3.8, 'bridge'],
    [8.75, -2.75, 2.5, 15.5, 4.2, 3.8, 'bridge'],
    [9.5, 7.25, 1, 4.5, 4.2, 3.8, 'bridge'],
    [8.75, -8.7, 2.5, 2.5, 6, 4.2, 'plinth'],
    [11, -4, 2, 2.8, 4.2, 3.8, 'bridge'],
    [11, 4, 2, 2.6, 4.2, 3.8, 'bridge'],
    [9, 1, 1.5, 1.5, 3.8, 0, 'plinth'],
    [-3, -9, 1.5, 1.5, 3.8, 0, 'plinth'],
    [2, -9, 1.5, 1.5, 3.8, 0, 'plinth'],
    [4.85, -0.6, 2.5, 2.5, 3.15, 0, 'plinth'],
  ],
  stairs: [
    [-8, -17.5, 0, 7, 2.6, 4.2],
    [17.5, 4, -5.5, 0, 2.4, 4.2],
    [-16, 8, 6.5, 0, 2.5, 4.2],
    [4, 18, 0, -7, 2.6, 4.2],
  ],
  starts: [
    [-15, 12],
    [15, -14],
    [17, 11],
    [-20, -12],
  ],
  pads: [
    [-13, -6],
    [-1, -13],
    [1, 15],
    [12, 11],
    [-15, 5],
    [12, 1],
  ],
  rides: [
    [14, -16, 14, -11],
    [-16, 12, -9, 12],
    [24, -1, 24, 11],
    [11, 22, 23, 22],
  ],
  cafes: [
    [-9, 22],
    [22, -5],
    [6, -22],
    [-11, -18],
  ],
  balls: [
    [13, -21],
    [-9, 4],
    [1, 4],
    [11, -4],
    [-4, -2],
    [-15, -1],
    [-3, 12],
    [2, -18],
    [17, 18],
    [-2, 7],
  ],
  items: [
    [10, 22],
    [22, 22],
    [22, -22],
    [-2, -6],
    [6, 2],
    [-8, 15],
    [22, 5],
    [-17, 20],
    [-22, 8],
    [-4, 3],
    [4, -3],
    [6, -13],
    [0, 22],
    [10, 6],
    [7, 15],
    [3, 8, 4.2],
    [-8, -1, 4.2],
    [-8, -9, 4.2],
    [0, 0],
    [-6, 8],
    [7, -7],
  ],
  detail({ box, sign }) {
    // Lava veins trace the central arena without hidden collision or damage.
    const stone = '#281831',
      molten = '#f75824',
      gold = '#ffe06e'
    for (const radius of [4, 4.55, 11.9]) {
      const n = radius > 10 ? 48 : 24
      const len = radius * 2 * Math.tan(Math.PI / n)
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n
        const x = radius * Math.sin(a),
          z = radius * Math.cos(a)
        box(x, 0.012, z, len + 0.08, 0.018, 0.4, stone, a)
        box(x, 0.026, z, len * 0.93, 0.02, 0.2, i % 5 ? molten : gold, a)
        if (i % 3 === 0) box(x, 0.035, z, 0.17, 0.025, 0.67, gold, a)
      }
    }
    // A forged chain hangs under the north parapet between the supports.
    for (let i = -6; i <= 6; i++) {
      const u = i * 0.31
      const y = 2.92 + Math.pow(u, 2) * 0.15
      box(u - 0.5, y, -9, 0.47, i % 2 ? 0.1 : 0.34, i % 2 ? 0.34 : 0.1, '#29132a')
      box(u - 0.5, y, -8.93, 0.31, 0.095, 0.073, '#f98b2a')
    }
    for (const [x, z, axis, len, n] of [
      [-8, -1, false, 13, 'I'],
      [3, 8, true, 12, 'II'],
    ]) {
      const a = axis ? Math.PI / 2 : 0
      for (const side of [-1, 1]) {
        const end = (len / 2 + 0.033) * side
        sign(
          x + (axis ? end : 0),
          3.94,
          z + (axis ? 0 : end),
          a + (side < 0 ? Math.PI : 0),
          1.2,
          0.46,
          n,
          gold,
        )
        for (let i = -4; i <= 4; i++) {
          const u = (i * len) / 9
          const v = side * 1.94
          box(
            x + (axis ? u : v),
            1.84,
            z + (axis ? v : u),
            0.13,
            3.68,
            0.22,
            i % 2 ? '#ff8b27' : '#2b1d32',
            a,
          )
          box(x + (axis ? u : v), 2.71, z + (axis ? v : u), 0.21, 1, 0.29, '#ffe071', a)
        }
      }
    }
  },
}
