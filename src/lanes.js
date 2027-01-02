// Boost strips have a clear run-out of at least 9.5 m. The final pair of numbers
// is the direction of travel. Portal maps have three separate high-clearance jumps.
export const lanes = [
  // Neon City
  {
    jumps: [],
    boosts: [
      [6, -9, -1, 0],
      [-11, 11, 0, -1],
      [12, 9, 0, -1],
      [-9, -19, 0, 1],
    ],
  },
  // Cyberdocks
  {
    jumps: [
      [4, -6],
      [1, 12],
      [-17, 7],
    ],
    boosts: [
      [-11, -18, 0, 1],
      [-2, -12, 0, 1],
      [18, -18, 0, 1],
      [21, 19, -1, 0],
    ],
  },
  // Staubtal
  {
    jumps: [],
    boosts: [
      [-2, -5, 0, 1],
      [-2, 14, 0, -1],
      [9, 4, -1, 0],
      [-2, -22, 0, 1],
    ],
  },
  // Spielzeugkiste
  {
    jumps: [
      [-3, -4],
      [10, 9],
      [15, -10],
    ],
    boosts: [
      [-13, 12, 1, 0],
      [10, 0, -1, 0],
      [-15, -14, 1, 0],
      [-2, 11, 1, 0],
    ],
  },
  // Küste 1944
  {
    jumps: [],
    boosts: [
      [-3, 5, 1, 0],
      [-11, -6, 1, 0],
      [11, -10, 1, 0],
      [5, 22, 0, -1],
    ],
  },
  // Regenbogen
  {
    jumps: [],
    boosts: [
      [5, 0, -1, 0],
      [-10, 8, 0, -1],
      [-11, -12, 1, 0],
      [2, -13, 0, 1],
    ],
  },
  // Cow Level
  {
    jumps: [
      [-4, 10],
      [6, -9],
      [-15, -9],
    ],
    boosts: [
      [12, 6, -1, 0],
      [-7, -1, 0, -1],
      [-22, 9, 0, -1],
      [4, -22, 0, 1],
    ],
  },
  // Zauberwald
  {
    jumps: [],
    boosts: [
      [0, -7, 0, 1],
      [1, 12, 0, -1],
      [17, 1, -1, 0],
      [-14, 3, 0, -1],
    ],
  },
  // Vulkanfestung
  {
    jumps: [],
    boosts: [
      [-8, -4, 0, 1],
      [7, 8, -1, 0],
      [-8, 19, 0, -1],
      [16, -10, -1, 0],
    ],
  },
  // Galaxie
  {
    jumps: [],
    boosts: [
      [5, 0, -1, 0],
      [-8, -15, 0, 1],
      [3, 21, 0, -1],
      [-4, 10, 0, -1],
    ],
  },
  // Superhelden
  {
    jumps: [
      [-4, -3],
      [10, 12],
      [12, -4],
    ],
    boosts: [
      [3, -19, 0, 1],
      [3, 4, 0, -1],
      [-17, 13, 0, -1],
      [-22, -4, 0, 1],
    ],
  },
  // Kirschblütental
  {
    jumps: [
      [6, 2],
      [-14, 2],
      [-4, -13],
    ],
    boosts: [
      [-4, 21, 0, -1],
      [15, -8, -1, 0],
      [-1, -7, 0, 1],
      [5, 10, 0, -1],
    ],
  },
  // Space (witzig)
  {
    jumps: [
      [-5, 14],
      [-13, -12],
      [10, -16],
    ],
    boosts: [
      [12, 4, 0, -1],
      [-9, 1, 0, -1],
      [1, -9, -1, 0],
      [10, 20, 0, -1],
    ],
  },
  // Schaumbad
  {
    jumps: [
      [0, -6],
      [-12, 9],
      [6, 16],
    ],
    boosts: [
      [13, -5, -1, 0],
      [-10, -22, 0, 1],
      [-5, 2, 1, 0],
      [-11, -10, 0, 1],
    ],
  },
  // Keksfabrik
  {
    jumps: [],
    boosts: [
      [0, 10, 0, -1],
      [-9, -9, 0, 1],
      [12, -4, 0, 1],
      [3, -12, -1, 0],
    ],
  },
  // Automatensalon
  {
    jumps: [],
    boosts: [
      [-6, -1, 1, 0],
      [12, -3, -1, 0],
      [4, 9, 0, -1],
      [3, -11, 0, 1],
    ],
  },
  // Versunkenes Riff: these are water currents along the sea floor.
  {
    jumps: [],
    boosts: [
      [9, -15, -1, 0],
      [-9, -5, 0, 1],
      [9, 5, 0, -1],
      [-4, -23, 1, 0],
    ],
  },
]
