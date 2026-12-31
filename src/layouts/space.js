// Takeaway Orbit. A conveyor loop runs over the drive-throughs. One floor
// higher, the express chute cuts across both sides of the loop under the UFO.
const tunnels = [
  ['DRIVE IN', -2, -9, true, 12, 4, 3.4],
  ['TAKE OUT', 3, 11, true, 12, 3, 3.4],
]
export default {
  buildings: [
    [-15.5, -17, 6, 6, 8],
    [-20, -11, 2, 4, 2],
    [-0.5, -17, 5, 4, 5.5],
    [16, -15.5, 6, 5, 8],
    [6, -16.5, 3.5, 3, 2.2],
    [-17, -4, 4, 4, 5.5],
    [-18, 13, 5, 4, 5.8],
    [-14, 10, 2, 3, 2],
    [-5, 5, 5, 4, 8.5],
    [2, 5, 4, 3, 3.4],
    [6, 4.5, 2, 3, 2],
    [-6, -2, 3, 4, 1.8],
    [0.5, -3, 3, 2, 1.8],
    [-16, 1.5, 4, 3, 6.5],
    [-21, 3, 2, 3, 2],
    [19, -8, 4, 2, 2],
    [18.5, 10, 6, 6, 9],
    [13, 16, 3, 3, 2],
    [19, 18.5, 4, 2, 2],
    [-10, 18, 6, 5, 5.5],
    [-3, 19, 3, 4, 2.3],
    [9.5, 1.75, 2, 4, 2.2],
    [6, -3.5, 5, 4, 7.5],
    [10, -20, 2, 4, 2],
    [-20.5, -19.5, 2, 4, 2],
    [19, -3.5, 6, 4, 7.5],
  ],
  decks: [
    [-10, -9, 4, 3, 3.4, 3, 'bridge'],
    [-10.5, 2.5, 3, 20, 3.4, 3, 'bridge'],
    [-6, 11, 6, 3, 3.4, 3, 'bridge'],
    [9, -9, 10, 3, 3.4, 3, 'bridge'],
    [12.5, 1, 3, 17, 3.4, 3, 'bridge'],
    [11.5, 11, 5, 3, 3.4, 3, 'bridge'],
    [0, 1.5, 28, 3, 6.5, 6.05, 'bridge'],
    [-3.5, 1.5, 2.3, 2.4, 6.05, 0, 'plinth'],
    [2, 1.5, 2.5, 2.5, 6.05, 0, 'plinth'],
  ],
  tunnels,
  stairs: [
    [-6, -19, 0, 7, 2.6, 3.4],
    [6, 20, 0, -6.5, 2.6, 3.4],
    [-19, 6.5, 7, 0, 2.5, 3.4],
    [22, 1.5, -8, 0, 2.4, 6.5],
  ],
  starts: [
    [-9, -20],
    [19.5, -19.5],
    [-15, 18],
    [15, 20],
  ],
  pads: [
    [0, 16],
    [13, -20],
    [-15, -10],
    [17, 5],
  ],
  rides: [
    [-10, -24, -10, -13],
    [6, -13, 11, -13],
    [3, 16, 3, 24],
    [-24, 17, -15, 17],
  ],
  cafes: [
    [2, -21],
    [-22, -2],
    [-22, 9],
    [9, 6],
  ],
  balls: [
    [-22, 22],
    [-12, 10],
    [-22, -9],
    [16, -12],
    [-16, -1],
    [0, -14],
    [-4, -5],
    [14, 10],
    [22, 22],
    [1, -5],
  ],
  items: [
    [3, 11],
    [-9, -4],
    [22, -9],
    [6, -13],
    [-6, 2],
    [-7, 22],
    [22, 14],
    [-1, 6],
    [-22, -16],
    [6, 22],
    [10, 14],
    [6, 0],
    [5, -7],
    [-9, -13],
    [-17, -22],
    [-2, -9, 3.4],
    [-6, 11, 3.4],
    [12.5, 1, 3.4],
    [0, -1],
    [-13, 4],
    [12, -7],
  ],
  detail({ box, sign }) {
    const red = '#ff4851',
      yellow = '#ffe454',
      cream = '#fff8dc',
      black = '#221642',
      green = '#84fb55'
    // Overhead straw with spiral bands and two supporting milkshake cups.
    for (let i = 0; i < 28; i++) {
      const x = i - 13.5
      for (const dir of [-1, 1]) {
        box(x, 6.28, 1.5 + dir * 1.52, 0.96, 0.41, 0.09, i % 2 ? red : cream)
        if (i % 3 === 0) box(x, 6.02, 1.5 + dir * 1.35, 0.65, 0.08, 0.17, yellow)
      }
    }
    for (const [x, w, c] of [
      [-3.5, 2.3, red],
      [2, 2.5, green],
    ]) {
      for (let j = 0; j < 4; j++) box(x, 0.55 + j * 1.52, 1.5, w + 0.07, 0.36, 2.56, j % 2 ? cream : c)
      box(x, 5.84, 1.5, w + 0.24, 0.29, 2.73, cream)
      for (const dir of [-1, 1]) {
        for (const offset of [-0.51, 0.51])
          box(x + offset, 3.34, 1.5 + dir * 1.29, 0.26, 0.56, 0.08, black)
        box(x, 2.88, 1.5 + dir * 1.29, 0.72, 0.2, 0.08, black)
      }
    }
    // Inbound and outbound order lanes have different toppings and runner stripes.
    for (const [name, x, z, , length, width, h] of tunnels) {
      const c = z < 0 ? yellow : green
      for (const k of [-1, 1]) {
        sign(x + k * (length / 2 + 0.06), h - 0.22, z, (k * Math.PI) / 2, 2.93, 0.55, name, c)
        for (let i = 0; i < 12; i++)
          box(x - 5.5 + i, 1.42, z + k * (width / 2 - 0.025), 0.94, 0.31, 0.09, i % 2 ? black : c)
        for (let i = 0; i < 11; i++)
          box(x - 5 + i, 0.04, z + k * (width / 2 - 0.42), 0.72, 0.025, 0.12, cream)
      }
    }
    // Counter-directional belt treads, flush with the elevated conveyor.
    for (const [x, d] of [
      [-10.5, 1],
      [12.5, -1],
    ])
      for (let z = -7; z <= 9; z += 1.3)
        for (const dir of [-1, 1])
          box(x + dir * 0.49, 3.46, z, 1.12, 0.04, 0.22, d > 0 ? yellow : green, dir * d * 0.43)
  },
}
