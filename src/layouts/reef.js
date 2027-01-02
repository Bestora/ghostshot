// The sunken reef. A stone arch with a glowing pearl marks the centre. Three
// ways lead around it: the cave tunnels (west and south), the canyon (east)
// and the open water above the rocks. Boxes are collision hulls; reef.js
// wraps them in organic rock.
const pillar = (x) => [x, 0, 2.4, 3, 6.4, 0, 'plinth']
const span = (x, w, top, base) => [x, 0, w, 2.6, top, base, 'bridge']

export default {
  // Selects free 3D swimming for the whole round. There are no random events.
  swim: true,
  buildings: [
    // Low heads on the diagonals: they hide the starts, the arch stays visible.
    [-11, -10, 3.4, 3.4, 3],
    [11, -10, 3.4, 3.4, 3],
    [11, 10, 3.4, 3.4, 3],
    [-11, 10, 3.4, 3.4, 3],
    // Screens between neighbouring starts.
    [0, -18, 4, 4, 6.5],
    [9, 18, 2.6, 3.2, 4.5],
    [-20, 0, 3.4, 4, 6],
    [21.5, 0, 4, 4, 5],
    // Canyon walls.
    [11, 0, 2.4, 14, 6],
    [18, 0, 2.4, 14, 6],
    // Scattered coral heads.
    [-10, -21, 3, 3, 4],
    [10, -21.5, 4, 3, 5.5],
    [-22, -9, 3, 4, 4.5],
    [22, -10, 3, 3, 3.4],
    [-22, 10, 3, 3, 3],
    [22, 10, 3, 4, 6.5],
    [-8, 6, 2.6, 2.4, 2.2],
    [7, -8, 2.4, 2.4, 2],
    [-4, -9, 3, 3, 4.2],
    [5, -13, 2, 3, 2.6],
    [-14, 21, 4, 3, 5],
    [14, 22, 3, 3, 4],
  ],
  tunnels: [
    ['GROTTE', -15, 0, false, 14, 4, 3.6],
    ['MURÄNE', 0, 15, true, 12, 4, 3.6],
  ],
  // The arch steps up from both pillars to the keystone.
  decks: [
    pillar(-5.5),
    pillar(5.5),
    span(-3.8, 2.2, 8.2, 6.2),
    span(3.8, 2.2, 8.2, 6.2),
    span(0, 5.6, 9, 7.6),
  ],
  stairs: [],
  starts: [
    [-20, -18],
    [20, -18],
    [20, 18],
    [-20, 18],
  ],
  // Bubble vents lift swimmers.
  pads: [
    [-7, -14],
    [3, -9],
    [-8, 11],
    [14, 17],
    [-23, -14],
  ],
  // Giant turtles. The first one starts towards +z.
  rides: [
    [-23, -5, -23, 6],
    [-7, 21, 6, 21],
    [14.5, -6, 14.5, 6],
    [-7, -5.5, 4, -5.5],
  ],
  cafes: [],
  balls: [],
  // The last three rest on the arch and on both tunnel roofs.
  items: [
    [-15, -13],
    [15, -13],
    [15, 13],
    [-15, 13],
    [0, -7],
    [0, 7],
    [-15, 0],
    [14, 0],
    [0, 15],
    [0, -14],
    [8, 0],
    [-8, 0],
    [-18, -23],
    [18, -23],
    [23, 23],
    [-23, 23],
    [8, 21],
    [-23, -23],
    [0, 0, 9],
    [-15, 0, 3.6],
    [0, 15, 3.6],
  ],
}
