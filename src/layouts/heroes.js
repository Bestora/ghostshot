// Hero Mile. A rescue viaduct crosses the boulevard, while a dogleg skywalk
// connects both northern subway stations above a narrow wall-running lane.
const tunnels = [
  ['NOVA', -17, 8, false, 14, 4, 4.4],
  ['LAB', 13, -13, true, 10, 5, 3.4],
  ['CITY', -5, -17, true, 12, 4, 3.4],
]
export default {
  buildings: [
    [0, -7, 3, 4, 4],
    [-16, -18.5, 4, 3, 2.25],
    [19, -5.5, 4, 4, 10],
    [11.5, 0, 5, 5, 7.5],
    [6, -5.5, 2, 3, 2],
    [-18, -4.5, 5, 5, 5.4],
    [-5, 14.5, 5, 5, 11],
    [-4, 1, 3.5, 3, 2.2],
    [-10, -4, 6.5, 6.5, 9.5],
    [-10, 18, 4, 4, 6],
    [-12, 10, 2, 3, 2],
    [0, 10, 4, 2, 2],
    [7, 11, 2, 4, 2],
    [13, 17, 5, 5, 4.4],
    [19.5, 4, 3, 4, 2.5],
    [-17, 19, 4, 2, 2],
    [19.5, 11, 4, 4, 10],
    [12, -20, 3, 3, 2.25],
    [1.5, 16, 3, 4, 2],
    [-14, -10.5, 5, 3, 9],
    [5, 20, 3, 3, 2],
    [-2.5, 20.5, 4, 2, 2],
    [20, -19.5, 3, 4, 9],
    [-20, -11, 2, 4, 2],
    [-1.25, 2.25, 1.5, 1.75, 2.1],
  ],
  decks: [
    [0.25, 6, 28.5, 3, 4.4, 3.95, 'bridge'],
    [13, 11, 3, 7, 4.4, 3.95, 'bridge'],
    [3.5, -17, 5, 3, 3.4, 3, 'bridge'],
    [4.5, -14.5, 3, 2, 3.4, 3, 'bridge'],
    [5.5, -12, 5, 3, 3.4, 3, 'bridge'],
    [-2.5, 6, 2.5, 3, 3.95, 0, 'plinth'],
    [8.5, 6, 2, 3, 3.95, 0, 'plinth'],
    [-1.5, -12, 2.5, 2, 2, 0, 'cover'],
  ],
  tunnels,
  stairs: [
    [-9.25, 14.5, 0, -7, 2.5, 4.4],
    [22, 17, -6.5, 0, 2.5, 4.4],
    [15.5, -3, 0, -6.5, 2.5, 3.4],
    [-4.5, -7.5, 0, -6.5, 2.5, 3.4],
  ],
  starts: [
    [-20, -15],
    [16, -20],
    [-13, 15.5],
    [17, 14.5],
  ],
  pads: [
    [5, -21],
    [8.25, 17],
    [-12, 13.5],
    [19.5, -0.5],
  ],
  rides: [
    [2, -3, 2, 2],
    [-24, -15, -13, -15],
    [-22, 0, -22, 12],
    [9, 22, 21, 22],
  ],
  cafes: [
    [-8, -12],
    [7, 2],
    [-4, 10],
    [22, -11],
  ],
  balls: [
    [-5, -6],
    [-22, 14],
    [15, 4],
    [14, 22],
    [-22, 3],
    [3, 0],
    [5, 8],
    [8, -3],
    [-12, 6],
    [-14, -14],
  ],
  items: [
    [13, -13],
    [-5, -17],
    [-8, 2],
    [-22, 22],
    [-6, 22],
    [11, 9],
    [-13, -22],
    [-1, -10],
    [4, -6],
    [-22, -7],
    [22, 8],
    [2, 22],
    [2, 13],
    [22, 22],
    [-15, -8],
    [0.25, 6, 4.4],
    [-17, 8, 4.4],
    [4.5, -14.5, 3.4],
    [-1, -2],
    [-16, -1],
    [10, -8],
  ],
  detail({ box, sign }) {
    const ink = '#170d35',
      cream = '#fff8c7',
      red = '#ff304e',
      gold = '#ffd325'
    // The broken double yellow lines lead straight to the municipal skybridge.
    box(3.75, 0.016, 0, 3.3, 0.024, 45, ink)
    for (let z = -21; z < 22; z += 2) {
      if (z === 1 || z === 3) continue
      for (const x of [3.62, 3.88]) box(x, 0.042, z, 0.11, 0.025, 1.3, gold)
    }
    for (let i = 0; i < 7; i++) box(2.4 + i * 0.44, 0.044, 2.3, 0.25, 0.03, 1.56, cream)
    // Traffic signals hang below each side of the rescue viaduct.
    for (const dir of [-1, 1]) {
      const z = 6 + dir * 1.41
      sign(3.1, 4.14, z + dir * 0.18, dir > 0 ? 0 : Math.PI, 4, 0.59, 'HERO MILE', gold)
      for (const x of [1.12, 6.17]) {
        box(x, 3.35, z, 0.61, 1.4, 0.36, ink)
        for (let i = 0; i < 3; i++)
          box(x, 3.75 - i * 0.4, z + dir * 0.2, 0.31, 0.3, 0.11, [red, gold, '#72ff4e'][i])
      }
      for (const x of [-2.5, 8.5]) {
        box(x, 2, z + dir * 0.12, 1.54, 1.54, 0.1, ink, 0, Math.PI / 4)
        box(x, 2, z + dir * 0.18, 1.18, 1.18, 0.1, gold, 0, Math.PI / 4)
        box(x, 2, z + dir * 0.25, 0.7, 0.7, 0.1, red, 0, Math.PI / 4)
      }
    }
    // Colour-coded subway lines connect the three neighbourhoods.
    for (const [name, x, z, alongX, length, width, h] of tunnels) {
      const c = name === 'CITY' ? '#ff468b' : name === 'NOVA' ? '#53f5ff' : '#8dff50'
      for (const dir of [-1, 1]) {
        const a = alongX ? (dir * Math.PI) / 2 : dir < 0 ? Math.PI : 0
        sign(
          x + Math.sin(a) * (length / 2 + 0.07),
          h - 0.26,
          z + Math.cos(a) * (length / 2 + 0.07),
          a,
          3.32,
          0.52,
          name,
          c,
        )
        const offset = dir * (width / 2 - 0.22)
        box(
          x + (alongX ? 0 : offset),
          0.032,
          z + (alongX ? offset : 0),
          alongX ? length : 0.21,
          0.032,
          alongX ? 0.21 : length,
          c,
        )
      }
    }
  },
}
