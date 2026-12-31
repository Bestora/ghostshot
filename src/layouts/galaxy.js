// Twin Suns Spaceport. The inbound freight route makes two right turns between
// the cargo tunnels, above a clear east-west runway and the western hangar.
const tunnels = [
  ['ORBIT 7', -1, -10, true, 12, 4, 3.8],
  ['CARGO 3', 12, 9, false, 12, 4, 3.8],
]
export default {
  buildings: [
    [-16, -12, 7, 7, 11],
    [-12, -19.5, 4, 3, 4.8],
    [1, -19.5, 3.5, 5, 8],
    [15, -18, 4, 6, 8],
    [8, -15.75, 4, 2.5, 4.8],
    [19, -2.5, 6, 5, 9],
    [-2, -3.75, 5, 2.5, 4],
    [6, -4.5, 3, 4, 7],
    [-15, 16, 7, 6, 9],
    [-1, 15, 6, 3, 4.6],
    [-19, 5, 4, 9, 4.8],
    [-11, -5.5, 3, 2, 2],
    [-15.75, -4, 4, 2, 2],
    [2, 4.5, 4, 2, 2],
    [-6.5, 4, 3, 3, 2.3],
    [19.5, 6, 3, 4, 2.25],
    [19.5, 16.75, 3, 2.5, 2.25],
    [5.5, 17, 2.5, 4, 2.1],
    [12, 20, 5, 3, 8],
    [-5, 20, 4, 3, 6],
    [-10.5, 2.85, 2.5, 1.9, 2],
    [20.5, -15.5, 2, 5, 6],
    [-19.5, 21, 4, 2, 5],
    [-10, 9, 3, 3, 3.8],
  ],
  decks: [
    [9.25, -10, 8.5, 3, 3.8, 3.3, 'bridge'],
    [12, -2.75, 3, 11.5, 3.8, 3.3, 'bridge'],
    [0.25, 8.5, 17.5, 3, 3.8, 3.3, 'bridge'],
    [-14.25, 4, 5.5, 2.5, 4.8, 4.3, 'bridge'],
    [-12.75, 6.125, 2.5, 1.75, 4.8, 4.3, 'bridge'],
    [-12.75, 8.75, 2.5, 3.5, 4.8, 4.3, 'bridge'],
    [-18.5, 11, 3, 2, 2.2, 0, 'plinth'],
  ],
  tunnels,
  stairs: [
    [-4.5, -20, 0, 7, 2.6, 3.8],
    [20, -10, -6.5, 0, 2.5, 3.8],
    [-6.75, 17, 0, -7, 2.5, 3.8],
    [21.5, 12, -6.5, 0, 2.6, 3.8],
    [-19.5, -7, 0, 7.5, 2.5, 4.8],
  ],
  starts: [
    [-20, -18],
    [10, -20],
    [-10, 15],
    [17, 17],
  ],
  pads: [
    [-14, 0],
    [-9.5, -12],
    [0, -15],
    [8, -0.5],
    [6, 5],
    [16.5, 20],
  ],
  rides: [
    [-14, 3, -14, 11],
    [-7, 0, 5, 0],
    [-8, -24, -8, -15],
    [16, -7, 24, -7],
  ],
  cafes: [
    [20, 2],
    [-22, 12],
    [22, -22],
    [-7, -4],
  ],
  balls: [
    [-8, 22],
    [10, 17],
    [4, -11],
    [-3, -6],
    [-10, 5],
    [4, -22],
    [-3, -1],
    [10, -5],
    [-2, -21],
    [-13, -17],
  ],
  items: [
    [-1, -10],
    [-22, -7],
    [-8, -22],
    [1, -1],
    [-14, 8],
    [15, -4],
    [-16, 22],
    [-22, 3],
    [-7, 9],
    [6, 12],
    [-15, -7],
    [3, -6],
    [16, -14],
    [13, 3],
    [19, 9],
    [9.25, -10, 3.8],
    [0.25, 8.5, 3.8],
    [12, 9, 3.8],
    [22, -10],
    [-4, 3],
    [3, 18],
  ],
  detail({ box, sign }) {
    const cyan = '#6afffd',
      amber = '#ffca50',
      ink = '#1c253a'
    // Flush taxiway lights lead to the landing target under the freighter.
    for (let i = -21; i <= 22; i += 2) {
      for (const dir of [-1, 1]) {
        box(i, 0.033, dir * 1.7, 1.74, 0.02, 0.2, ink)
        box(i, 0.05, dir * 1.7, 0.64, 0.025, 0.12, i < 0 ? amber : cyan)
      }
    }
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16
      box(4 + Math.sin(a) * 2.65, 0.035, Math.cos(a) * 2.65, 0.47, 0.04, 0.16, i % 4 ? ink : amber, a)
    }
    for (const i of [-1, 1]) box(4 + i * 0.68, 0.043, 0, 0.33, 0.04, 2.15, cyan)
    box(4, 0.043, 0, 1.36, 0.04, 0.32, cyan)
    // Suspended magnetic cargo rail, distinct striped number plates at each end.
    for (let z = -8; z < 3; z += 0.68)
      for (const side of [-1, 1]) {
        box(12 + side * 1.51, 3.57, z, 0.06, 0.39, 0.31, ink)
        box(12 + side * 1.55, 3.57, z, 0.03, 0.24, 0.23, z < 0 ? amber : cyan)
      }
    for (const [name, x, z, alongX, length, width, h] of tunnels)
      for (const dir of [-1, 1]) {
        const a = alongX ? (dir * Math.PI) / 2 : dir < 0 ? Math.PI : 0
        const dx = Math.sin(a),
          dz = Math.cos(a)
        sign(
          x + dx * (length / 2 + 0.07),
          h - 0.29,
          z + dz * (length / 2 + 0.07),
          a,
          3.4,
          0.52,
          name,
          alongX ? amber : cyan,
        )
        for (const k of [-1, 1])
          for (let j = 0; j < 7; j++)
            box(
              x + dx * (length / 2 + 0.035) + dz * k * (width / 2 + 0.5),
              0.28 + j * 0.43,
              z + dz * (length / 2 + 0.035) - dx * k * (width / 2 + 0.5),
              0.69,
              0.35,
              0.08,
              j % 2 ? ink : amber,
              a,
            )
      }
  },
}
