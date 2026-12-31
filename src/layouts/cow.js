// The milk run winds around two paddocks. Its high and low catwalks form
// a pair of opposed Ls with a one-jump transfer above the farmyard.
const fences = [
  [-14, 12, 7, 0.65],
  [-18, 9, 0.65, 5],
  [-11, 6, 6, 0.65],
  [13, -9, 7, 0.65],
  [9, -11, 0.65, 4],
  [17, -6, 0.65, 6],
  [4, 14, 0.65, 5],
  [6.5, 17, 5, 0.65],
]
const haystacks = [
  [-14, 14, 2.6, 2.5, 2, 0, 'plinth'],
  [-11, 14, 3.4, 2.5, 3.8, 0, 'plinth'],
  [-8, 14, 2.6, 2.5, 5.6, 0, 'plinth'],
]
export default {
  buildings: [
    [-16, -16, 7, 5, 7.8],
    [-12, -9, 3, 2, 2.1],
    [1, -12, 4, 7, 6.1],
    [13, -17, 6, 6, 8.4],
    [-1, 11, 3, 4, 1.5],
    [19, 10, 5, 5, 6.3],
    [8, 20, 7, 3, 5.6],
    [5, -6, 3, 2, 1.6],
    [-17, 1, 6, 6, 6.7],
    [-2, 19, 6, 4, 5.6],
    [-15, 8, 2, 2, 1.2],
    [-20, -7, 3, 4, 5],
    [12, -6, 3, 2, 2.1],
    [-8, -20, 4, 4, 9],
    [6, -13, 2, 4, 2.2],
    [-1, 2.5, 2, 2, 1.8],
    [-20, 17, 3.8, 4, 8.8],
    [16, 16, 2, 3, 2],
    [-1, -20, 5, 3, 6.3],
    [20, -10, 3, 8, 4.7],
    [-12, -3, 2, 2, 1.3],
    [13, 0, 3, 3, 5.2],
    [17, 20, 4, 4, 10],
    [-21, -20, 2, 4, 4.5],
    [19, 0, 4, 4, 4.2],
    [-11, 18, 6, 5, 6.3],
    [6, 12, 2, 2, 1.4],
  ],
  decks: [
    ...fences.map(([x, z, w, d]) => [x, z, w, d, 1.36, 0, 'cover']),
    [-7, 2.25, 2.75, 2.5, 3, 2.64, 'bridge'],
    [-1.25, -2, 5, 2.6, 3, 2.62, 'bridge'],
    [2.5, -4.6, 2.5, 7.8, 3, 2.62, 'bridge'],
    [2.5, 1.15, 2.5, 3.7, 4.5, 4.08, 'bridge'],
    [16.5, 6, 3, 2.7, 4.5, 4.08, 'bridge'],
    // Stair-step access to the west mill loading platform via three haystacks.
    ...haystacks,
    [-6.5, 18, 3, 5.5, 5.6, 5.24, 'bridge'],
  ],
  tunnels: [
    ['A', -7, -6, false, 14, 4.5, 3],
    ['B', 8, 6, true, 14, 4, 4.5],
  ],
  stairs: [
    [-16.25, -6, 6, 0, 2.3, 3],
    [-7, 10, 0, -6.5, 2.4, 3],
    [9, -4, 0, 7, 2.8, 4.5],
    [12, 16, 0, -7, 2.6, 4.5],
  ],
  starts: [
    [-21, 12],
    [18, -17],
    [9, 13],
    [-12, -13],
  ],
  pads: [
    [-20, 6],
    [6, -17],
    [-12, -21],
    [21, 16],
  ],
  rides: [
    [-12, 0, -12, 4],
    [-10, -16, -3, -16],
    [9, 11, 9, 15],
    [11, -11, 16, -11],
  ],
  cafes: [
    [-10, 10],
    [-2, 7],
    [-17, 22],
    [-22, -11],
  ],
  balls: [
    [22, -5],
    [-5, -22],
    [4, -11],
    [15, -7],
    [4, -4],
    [-19, -20],
    [-22, 0],
    [15, 13],
    [-3, 2],
    [-6, -11],
  ],
  items: [
    [8, -7],
    [-16, -3],
    [-3, -15],
    [3, 20],
    [13, 22],
    [22, 6],
    [-3, 15],
    [6, 0],
    [-1, -7],
    [15, 7],
    [12, -13],
    [12, -22],
    [3, 10],
    [-13, 4],
    [3, 5],
    [-7, -6, 3],
    [-7, 2.25, 3],
    [8, 6, 4.5],
    [0, -1],
    [16, -1],
    [-6, 22],
  ],
  detail({ box }) {
    for (const [x, z, w, d, h] of haystacks) {
      const count = Math.round(h)
      for (let n = 0; n < count; n++) {
        const span = h / count
        box(x, span * (n + 0.5), z, w + 0.06, span - 0.038, d + 0.06, n % 2 ? '#f79b37' : '#ffc43d')
        for (const dir of [-1, 1]) {
          box(x + dir * w * 0.29, span * (n + 0.5), z, 0.12, span, d + 0.095, '#80402a')
          if (n === count - 1) box(x + dir * w * 0.29, h + 0.044, z, 0.12, 0.028, d + 0.095, '#80402a')
        }
      }
    }
    for (const [x, z, w, d] of fences) {
      const horizontal = w > d
      const length = Math.max(w, d)
      for (let j = 0; j < length; j++) {
        const s = j - (length - 1) / 2
        box(
          x + (horizontal ? s : 0),
          0.7,
          z + (horizontal ? 0 : s),
          horizontal ? 0.95 : 0.72,
          1.35,
          horizontal ? 0.72 : 0.95,
          j % 2 ? '#f0ab54' : '#f6c552',
        )
      }
      for (const y of [0.24, 1.18]) box(x, y, z, w + 0.14, 0.21, d + 0.14, '#88472b')
      for (const k of [-1, 1])
        box(x + (k * (w - 0.54)) / 2, 0.72, z + (k * (d - 0.54)) / 2, 0.56, 1.48, 0.56, '#fff5ce')
    }
    // Stainless milk lines skirt the catwalks and lead to striped loading ports.
    for (const dir of [-1, 1]) {
      box(-7 + 3.26 * dir, 2.72, -6, 0.12, 0.19, 14, '#fff9de')
      box(8, 4.25, 6 + 3.01 * dir, 14, 0.2, 0.11, '#ffb024')
      for (let i = 0; i < 13; i++) {
        const col = i % 2 ? '#ec485d' : '#fff9de'
        box(-10 + i * 0.5, 2.75, -6 + dir * 7.04, 0.5, 0.5, 0.08, col)
        box(8 + dir * 7.04, 4.25, 3.22 + i * 0.46, 0.08, 0.5, 0.46, col)
      }
    }
    // Two feed troughs painted into the ground in the fenced enclosures.
    for (const [x, z] of [
      [-12, 9],
      [14, -4],
    ]) {
      box(x, 0.02, z, 4.2, 0.03, 2, '#b07b4a')
      box(x, 0.038, z, 3.7, 0.02, 1.51, '#805443')
      for (let i = 0; i < 3; i++)
        box(x + (i - 1) * 1.1, 0.05, z + 0.33 * Math.sin(i * 3), 0.73, 0.02, 0.094, '#d39b66')
    }
  },
}
