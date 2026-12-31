const night = '#201729',
  coal = '#372a44',
  rock = '#534460',
  ash = '#79657a',
  steel = '#8e879e',
  bronze = '#b9652d',
  gold = '#ffb03d',
  flame = '#ff5221',
  heat = '#ffde65',
  wine = '#822340',
  jade = '#6bffe2'
const turn = Math.PI / 2
export default {
  name: 'Vulkanfestung',
  sky: '#561f38',
  fog: '#a74938',
  ground: '#412837',
  wall: '#4d3e51',
  trim: '#cd692e',
  accent: '#ff8a2c',
  build({ box, sign, walls, rand }) {
    function frame(x, y, z, a = 0, scale = 1) {
      const c = Math.cos(a),
        s = Math.sin(a)
      return (u, v, t, w, h, d, col, roll = 0, pitch = 0) =>
        box(
          x + (u * c + t * s) * scale,
          y + v * scale,
          z + (t * c - u * s) * scale,
          w * scale,
          h * scale,
          d * scale,
          col,
          a,
          roll,
          pitch,
        )
    }
    const names = {
      0: 'HÜTER',
      1: 'GLUT',
      2: 'SCHLACKE',
      3: 'HORST',
      5: 'AMBOSS',
      7: 'ASCHE',
      8: 'TIEFE',
      9: 'STEIN',
      10: 'ERZ',
      18: 'ABGRUND',
      21: 'KOHLE',
      24: 'STURM',
    }
    for (const [id, [x, z, w, d, h]] of walls.entries()) {
      const low = h < 3,
        lava = [1, 7, 8, 18, 22, 24, 28].includes(id)
      box(x, h / 2, z, w, h, d, id % 2 ? rock : coal)
      for (let f = 0; f < 4; f++) {
        const a = f * turn,
          s = Math.sin(a),
          c = Math.cos(a)
        const span = f % 2 ? d : w,
          r = (f % 2 ? w : d) / 2
        const face = frame(x + r * s, 0, z + r * c, a)
        if (low) {
          for (let k = 0; k < 4; k++) {
            const l = span / 4
            face(
              (k - 1.5) * l,
              h / 2,
              0.044,
              l - 0.045,
              h - 0.11,
              0.15,
              [coal, rock, ash, night][(id + k) % 4],
            )
            face(
              (k - 1.5) * l,
              h - 0.34 - rand() * 0.55,
              0.135,
              l * 0.52,
              0.14,
              0.062,
              k % 2 ? gold : flame,
              rand() * 0.96 - 0.48,
            )
          }
          face(0, 0.34, 0.11, span, 0.22, 0.11, bronze)
          continue
        }
        // Split stone piers and gold cornices frame every facade.
        face(0, 0.36, 0.048, span, 0.69, 0.13, night)
        face(0, h - 0.34, 0.069, span, 0.53, 0.15, ash)
        face(0, h - 0.58, 0.139, span, 0.12, 0.084, gold)
        for (const k of [-1, 1]) {
          const u = k * (span / 2 - 0.23)
          face(u, h / 2, 0.088, 0.39, h, 0.19, night)
          face(u, 0.54, 0.126, 0.53, 1.08, 0.19, ash)
          face(u, h - 0.69, 0.128, 0.56, 0.76, 0.19, bronze)
        }
        if (lava) {
          // Channels of falling metal separate the black stone ribs.
          const width = Math.min(span - 1.18, 2.65)
          face(0, h / 2, 0.03, width, h, 0.11, '#b52e16')
          for (let k = 0; k < 5; k++) {
            const u = ((k - 2) * width) / 5
            face(u, h / 2, 0.093, width / 5 - 0.022, h, 0.079, k % 2 ? '#ff8b21' : flame)
            face(u, h * (0.2 + rand() * 0.63), 0.139, width * 0.091, 0.59 + rand() * 0.84, 0.056, heat)
          }
          face(0, 0.29, 0.169, width + 0.38, 0.53, 0.17, flame)
          face(0, h - 0.44, 0.148, width + 0.31, 0.58, 0.15, night)
        } else {
          const width = Math.min(span - 1, 2.72)
          face(0, 1.31, 0.046, width, 2.62, 0.12, night)
          face(0, 1.96, 0.088, width * 0.73, 2.14, 0.12, night)
          for (let k = -2; k <= 2; k++) {
            const dy = 2.67 - Math.abs(k) * 0.41
            face(k * width * 0.156, dy / 2 + 0.14, 0.147, width * 0.096, dy, 0.073, k % 2 ? flame : gold)
          }
          face(0, 1.23, 0.189, width * 0.92, 0.21, 0.085, bronze)
          if (h >= 6) {
            const dy = h - 2.27
            face(0, dy, 0.074, 1.35, 2.59, 0.135, wine)
            face(0, dy - 1.28, 0.092, 0.95, 0.95, 0.094, wine, Math.PI / 4)
            for (const k of [-1, 1]) {
              face(k * 0.23, dy + 0.42, 0.161, 0.17, 0.84, 0.091, id % 3 ? jade : gold, k * 0.65)
              face(k * 0.23, dy - 0.27, 0.161, 0.17, 0.84, 0.091, id % 3 ? jade : gold, -k * 0.65)
            }
          }
        }
        if (names[id] && (f === (x > 0 ? 3 : 1) || (f === (z > 0 ? 2 : 0) && [0, 3, 5, 18].includes(id))))
          sign(
            x + s * (r + 0.24),
            3.12,
            z + c * (r + 0.24),
            a,
            Math.min(span - 0.47, 3.8),
            0.79,
            names[id],
            heat,
          )
      }
      if (h < 6) continue
      if (lava) {
        for (let k = 0; k < 8; k++) {
          const dy = 0.73 + rand() * 3.04
          const u = x + (rand() - 0.5) * (w - 0.9),
            v = z + (rand() - 0.5) * (d - 0.9)
          box(u, h + dy / 2, v, 0.83, dy, 0.81, k % 2 ? night : rock)
          box(u, h + dy, v, 0.57, 0.61, 0.57, k % 2 ? flame : gold, 0, Math.PI / 4)
        }
      } else if (![0, 3, 5].includes(id)) {
        for (const k of [-1, 1])
          for (const j of [-1, 1]) {
            const u = x + k * (w / 2 - 0.46),
              v = z + j * (d / 2 - 0.46)
            box(u, h + 0.96, v, 0.95, 1.93, 0.95, night)
            box(u, h + 1.93, v, 1.1, 0.28, 1.1, bronze)
            box(u, h + 2.62, v, 0.58, 1.34, 0.58, rock)
            box(u, h + 3.46, v, 0.29, 0.62, 0.29, gold)
          }
      }
    }

    // The winged furnace guardian has a segmented tail and forward-swept horns.
    const dragon = frame(walls[3][0], walls[3][4], walls[3][1], -1.16, 1.03)
    const hide = '#b2303a',
      scale = '#632046',
      membrane = '#f96b3d'
    dragon(0, 2.08, -0.43, 3.45, 3.39, 4.41, hide)
    dragon(0, 3.42, 0.84, 2.76, 3.54, 2.1, scale, 0, -0.29)
    for (let i = 0; i < 6; i++)
      dragon(0, 1.46 + i * 0.67, 1.82 + i * 0.075, 2.33 - i * 0.16, 0.52, 0.58, i % 2 ? bronze : gold)
    for (let j = 0; j < 14; j++) {
      const radius = 1.44 - j * 0.079
      dragon(
        Math.sin(j * 0.38) * 2.12,
        1.98 + Math.sin(j * 0.54) * 1.25,
        -2.36 - j * 0.56,
        radius,
        radius * 0.86,
        radius,
        hide,
      )
      if (j % 2 === 0)
        dragon(
          Math.sin(j * 0.38) * 2.12,
          1.98 + Math.sin(j * 0.54) * 1.25 + radius * 0.57,
          -2.36 - j * 0.56,
          0.28,
          radius * 0.68,
          0.32,
          gold,
        )
    }
    dragon(0, 5.86, 1.54, 3.69, 2.54, 2.95, hide)
    dragon(0, 5.4, 3.21, 2.73, 1.14, 1.76, scale)
    dragon(0, 4.57, 3.09, 2.55, 0.52, 1.66, flame)
    dragon(0, 4.12, 3, 2.64, 0.46, 1.86, hide)
    for (const k of [-1, 1]) {
      dragon(k * 1.38, 0.65, 0.28, 1.22, 1.3, 2.37, scale)
      for (let i = -1; i <= 1; i++) dragon(k * 1.38 + i * 0.38, 0.3, 1.62, 0.3, 0.51, 0.78, heat)
      dragon(k * 1.24, 6.11, 3.05, 0.95, 0.61, 0.21, heat, k * 0.32)
      dragon(k * 1.25, 6.1, 3.2, 0.18, 0.61, 0.12, night)
      dragon(k * 1.26, 6.61, 3, 1.41, 0.32, 0.41, scale, k * 0.32)
      dragon(k * 0.86, 5.63, 4.12, 0.33, 0.32, 0.2, night)
      dragon(k * 1.01, 4.62, 3.96, 0.29, 0.67, 0.33, '#fff5ce')
      dragon(k * 1.49, 7.36, 1.03, 0.68, 2.04, 0.86, bronze, -k * 0.47, -0.27)
      dragon(k * 2.08, 8.48, 0.79, 0.39, 1.27, 0.48, heat, -k * 0.49, -0.28)
      // Scalloped sails, with a bright leading edge and dark crossing ribs.
      for (let j = 0; j < 22; j++) {
        const t = j / 21,
          dx = k * (1.09 + t * 8.46),
          cap = 3.96 + 9.54 * t - 5.73 * t * t
        const span = 1.05 + 3.79 * Math.sin(Math.PI * t) + 1.2 * Math.abs(Math.sin(t * 3 * Math.PI))
        dragon(dx, cap - span / 2, -0.71 - t * 2.67, 0.48, span, 0.32, j % 7 === 0 ? scale : membrane)
        dragon(dx, cap, -0.71 - t * 2.67, 0.64, 0.61, 0.69, scale)
        if (j % 7 === 0) dragon(dx, cap + 0.47, -0.71 - t * 2.67, 0.31, 0.83, 0.33, gold, -k * 0.39)
      }
    }
    // Monumental smith, with a massive forge hammer raised above the ridge.
    const guard = frame(walls[0][0], walls[0][4], walls[0][1], 0.73)
    guard(0, 2.32, 0, 4.45, 4.62, 3.38, rock)
    guard(0, 6.16, 0, 3.64, 3.23, 2.94, night)
    guard(0, 7.87, 0, 4.48, 0.65, 3.41, bronze)
    guard(0, 8.48, 0, 3.66, 0.72, 3.22, steel)
    guard(0, 7.41, 1.66, 0.57, 2.86, 0.62, gold)
    guard(0, 6.15, 1.76, 0.86, 0.78, 0.79, bronze)
    for (let j = -3; j <= 3; j++)
      guard(
        j * 0.46,
        3.83 + Math.abs(j) * 0.32,
        1.87,
        0.4,
        4.1 - Math.abs(j) * 0.61,
        0.87,
        j % 2 ? bronze : gold,
      )
    for (const k of [-1, 1]) {
      guard(k * 1.06, 6.79, 1.52, 1.24, 0.34, 0.31, jade, k * 0.23)
      guard(k * 2.81, 4.84, 0, 1.8, 1.71, 3.53, steel)
      guard(k * 2.81, 4.22, 0, 1.86, 0.39, 3.58, gold)
      guard(k * 2.26, 8.51, 0, 0.75, 2.6, 1.14, bronze, -k * 0.69)
      guard(k * 3.23, 9.76, 0, 0.54, 1.8, 0.85, gold, -k * 0.21)
      guard(k * 2.73, 2.6, 1.01, 1.26, 2.92, 1.6, coal)
      guard(k * 2.73, 2.23, 2.26, 1.35, 1.28, 1.59, steel)
    }
    guard(3.21, 5.62, 2.96, 0.49, 9.56, 0.48, bronze, -0.13)
    guard(3.79, 10.43, 2.96, 4.6, 2.04, 2.13, steel, -0.13)
    guard(3.79, 10.43, 2.96, 1.22, 2.44, 2.46, gold, -0.13)
    guard(3.79, 10.43, 4.29, 1.03, 1.03, 0.23, jade, Math.PI / 4)

    const anvil = frame(walls[5][0], walls[5][4], walls[5][1], Math.PI - 0.46)
    anvil(0, 0.42, 0, 6.82, 0.86, 3.89, bronze)
    anvil(0, 1.61, 0, 3.32, 2.23, 2.86, night)
    anvil(0, 3.28, 0, 6.57, 1.46, 3.57, steel)
    anvil(0, 3.91, 0, 6.97, 0.33, 3.84, gold)
    for (let k = 0; k < 5; k++)
      anvil(3.6 + k * 0.56, 3.61 + k * 0.09, 0, 0.81, 1.1 - 0.17 * k, 3.1 - 0.56 * k, ash)
    anvil(-0.88, 7.01, 0, 1.47, 6.25, 0.64, flame, 0.21)
    anvil(-0.83, 7.02, 0, 0.47, 6.29, 0.76, heat, 0.21)
    anvil(-1.54, 10.11, 0, 5.21, 0.67, 1.13, bronze, 0.21)
    anvil(-1.89, 11.38, 0, 0.77, 2.69, 0.77, night, 0.21)
    anvil(-2.16, 12.84, 0, 1.16, 1.19, 1.13, jade, Math.PI / 4)
  },
}
