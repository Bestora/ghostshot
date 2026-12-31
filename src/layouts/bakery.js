// Three offset ovens feed a high icing station. Two overhead belts cross
// between the ovens, with a shortcut over a flight of wafer steps.
const tunnels = [
  ['CRUNCH', 0, -12, true, 14, 4, 3.5],
  ['CAKE', -13, 6, false, 12, 3.6, 3.5],
  ['HOT!', 13, 7, false, 10, 4, 3.5],
]
const belt = (x, z, w, d) => [x, z, w, d, 3.5, 3.1, 'bridge']
const cookies = [
  [5, 13, 3, 3, 1.7, 0, 'plinth'],
  [5, 9, 3, 3, 3.3, 0, 'plinth'],
  [2, 8, 2.5, 2, 4.9, 4.55, 'bridge'],
]
export default {
  buildings: [
    [1, -20, 5, 4, 7],
    [-20, 14, 5, 5, 6],
    [19, -16, 5.5, 5.5, 5.8],
    [-21, -8, 4, 5, 6.5],
    [-13, -18, 4, 6, 9],
    [-4, -20, 2, 4, 2],
    [12.5, -18, 4, 4, 7.5],
    [-13, -9, 4, 4, 3.5],
    [-18, -2, 3, 3, 2],
    [-6, -6, 4, 3, 2],
    [1, -5, 3, 4, 5.2],
    [9, -4, 3, 5, 7.5],
    [6, 2, 3, 3, 2],
    [-6, 3, 4, 4, 5.7],
    [-4, 11, 4, 3, 1.8],
    [1, 15, 3, 4, 6.3],
    [9, 20, 5, 4, 9],
    [19, 19, 3, 4, 2],
    [20, 9, 4, 4, 7.5],
    [-11, 20, 4, 4, 6.5],
    [-18, 21, 6, 3, 2],
    [-5, 17, 3, 3, 4.7],
    [4, 21, 2, 4, 2],
    [20, 3, 3, 5, 4],
    [14, -9, 3, 3, 5],
    [-21, 6, 2, 4, 2.3],
  ],
  tunnels,
  decks: [
    belt(-8.5, -12, 3, 3),
    belt(-8.5, -6.75, 3, 7.5),
    belt(-10.75, -1.5, 7.5, 3),
    belt(-13, 13.5, 3, 3),
    belt(8.5, -12, 3, 3),
    belt(13, 0.5, 3, 3),
    belt(13, 13.5, 3, 3),
    belt(9.5, 13.5, 4, 3),
    [-9, 4.5, 2, 3, 5.7, 5.33, 'bridge'],
    [3, 4.5, 14, 3, 5.7, 5.33, 'bridge'],
    [-2.5, 4.5, 1.5, 2.5, 5.33, 0, 'plinth'],
    ...cookies,
  ],
  stairs: [
    [-17, -5, 7, 0, 2.4, 3.5],
    [-2, -1.5, -5, 0, 2.5, 3.5],
    [-6.5, 13.5, -5, 0, 2.2, 3.5],
    [8.5, -20, 0, 6.5, 2.4, 3.5],
    [21, 13.5, -6.5, 0, 2.5, 3.5],
  ],
  starts: [
    [-17, 9],
    [13, -13],
    [17, 16],
    [-17, -15],
  ],
  pads: [
    [2, 0],
    [16, -6],
    [-4, 7],
    [-17, -11],
    [13, 17],
    [-20, 2],
  ],
  rides: [
    [0, 3, 0, 11],
    [13, -3, 24, -3],
    [-17, -24, -17, -14],
    [6, -22, 18, -22],
  ],
  cafes: [
    [22, -22],
    [1, 19],
    [5, -7],
    [-9, -22],
  ],
  balls: [
    [-15, -2],
    [16, 1],
    [22, 22],
    [-9, 10],
    [14, -21],
    [-9, 2],
    [0, 4],
    [11, -8],
    [6, -2],
    [-22, -4],
  ],
  items: [
    [0, -12],
    [-13, 6],
    [-22, 22],
    [7, -22],
    [10, 0],
    [-3, -6],
    [-15, 17],
    [8, 12],
    [22, -12],
    [-5, 14],
    [22, -1],
    [-3, 1],
    [7, 5],
    [-22, -22],
    [6, -13],
    [13, 7, 3.5],
    [-8.5, -12, 3.5],
    [2, 8, 4.9],
    [-2, -16],
    [-8, 22],
    [-9, -3],
  ],

  detail({ box, sign, rand }) {
    const gold = '#ffbc45',
      ink = '#442234',
      red = '#ff5346',
      cream = '#fff0bb'
    // Each oven has a glazed indicator bar and a different conveyor colour.
    for (const [i, [name, x, z, alongX, length, width, h]] of tunnels.entries()) {
      const tint = ['#ff8bcb', '#82fbd5', '#ffbd32'][i]
      const at = (u, y, v, w, dy, d, c, a = 0) =>
        box(x + (alongX ? v : u), y, z + (alongX ? u : v), alongX ? d : w, dy, alongX ? w : d, c, a)
      for (const side of [-1, 1]) {
        let end = side * (length / 2 + 0.08)
        sign(
          x + (alongX ? end : 0),
          h - 0.26,
          z + (alongX ? 0 : end),
          (alongX ? Math.PI / 2 : 0) + (side === 1 ? 0 : Math.PI),
          2.65,
          0.43,
          name,
          tint,
        )
        for (const dir of [-1, 1]) {
          const u = dir * (width / 2 + 0.5)
          at(u, 1.7, end, 0.96, 3.37, 0.1, ink)
          for (let j = 0; j < 6; j++)
            at(u, 0.39 + j * 0.44, end + side * 0.08, 0.41, 0.19, 0.12, j < 3 ? gold : red)
          at(u, h - 0.2, end + side * 0.07, 0.76, 0.19, 0.1, tint)
        }
        at(side * (width / 2 - 0.06), 0.5, 0, 0.09, 0.16, length, '#ff9348')
        at(side * (width / 2 - 0.06), 2.51, 0, 0.09, 0.12, length, red)
      }
      at(0, h + 0.062, 0, 2.82, 0.028, length, ink)
      for (let j = 0.24; j < length; j += 0.55)
        at(0, h + 0.088, j - length / 2, 2.76, 0.024, 0.37, '#653e43')
      for (let j = 1.5; j < length; j += 2.8)
        for (const dir of [-1, 1])
          at(
            dir * 0.37,
            h + 0.118,
            j - length / 2,
            0.83,
            0.03,
            0.19,
            tint,
            dir * (alongX ? 1 : -1) * 0.48,
          )
    }
    // Layered wafer steps, with sprinkles and chocolate stripes.
    for (const [x, z, w, d, h, base] of cookies) {
      const n = Math.max(1, Math.floor((h - base) / 0.37))
      for (let i = 0; i < n; i++)
        box(
          x,
          base + ((i + 0.5) * (h - base)) / n,
          z,
          w + 0.08,
          (h - base) / n,
          d + 0.08,
          i % 2 ? cream : gold,
        )
      box(x, h + 0.055, z, w, 0.06, d, '#9b4e34')
      for (let j = 0; j < 18; j++)
        box(
          x + (rand() - 0.5) * (w - 0.25),
          h + 0.102,
          z + (rand() - 0.5) * (d - 0.25),
          0.17,
          0.05,
          0.058,
          [red, cream, gold][j % 3],
          rand() * 3,
        )
    }
  },
}
