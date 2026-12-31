const iron = '#283338',
  slate = '#445258',
  concrete = '#918d7b',
  chalk = '#eddaaf',
  brick = '#aa563b',
  lamp = '#ffc264',
  teal = '#46716b',
  timber = '#654333',
  olive = '#61673e',
  black = '#17232a'
const turn = Math.PI / 2

// A windswept port. Only the tall, inaccessible roofs carry additional silhouettes.
export default {
  name: 'Küste 1944',
  base: 0,
  sky: '#6999a5',
  fog: '#c0b9a2',
  ground: '#766959',
  wall: '#887c67',
  trim: '#485945',
  accent: '#ffca69',
  build({ box, sign, walls, rand }) {
    const labels = {
      0: 'ABBAYE',
      1: 'POSTE',
      2: 'HOTEL',
      3: 'GARE',
      5: 'FORT 44',
      7: 'CAFE',
      8: 'MAIRIE',
      9: 'ABRI',
      10: 'DEPOT',
      18: 'PHARE',
      21: 'CINEMA',
      24: 'PORT',
    }
    for (const [id, [x, z, w, d, h]] of walls.entries()) {
      const low = h < 2.8,
        bunker = !low && (h < 5 || id === 5 || id === 10 || id === 19 || id === 28)
      const station = id === 3,
        lighthouse = id === 18,
        ruin = id === 0 || id === 8 || id === 21 || id === 24
      const paint = low
        ? olive
        : bunker
          ? concrete
          : station
            ? brick
            : lighthouse
              ? chalk
              : ['#d6ab76', '#a55740', '#9e9783', '#cd9367', '#87a69c'][id % 5]
      box(x, h / 2, z, w, h, d, paint)
      // Work in facade coordinates. All street relief fits inside player clearance.
      for (let f = 0; f < 4; f++) {
        const a = f * turn,
          c = Math.cos(a),
          s = Math.sin(a)
        const span = f % 2 ? d : w,
          depth = (f % 2 ? w : d) / 2
        function face(u, v, t, b, k, r, col, tilt = 0) {
          box(x + c * u + s * (depth + t), v, z - s * u + c * (depth + t), b, k, r, col, a, tilt)
        }
        if (low) {
          // Interlocked burlap courses, broken up by wooden battens.
          const cols = Math.ceil(span / 1.7)
          for (let row = 0; row < 3; row++)
            for (let j = 0; j < cols; j++) {
              const l = span / cols
              face(
                (j + 0.5) * l - span / 2,
                ((row + 0.5) * h) / 3,
                0.036,
                l - 0.045,
                h / 3 - 0.035,
                0.11,
                rand() < 0.5 ? '#b49668' : '#988158',
                rand() * 0.06 - 0.03,
              )
            }
          for (const k of [-1, 1]) face(k * span * 0.31, h / 2, 0.112, 0.11, h, 0.075, timber)
          continue
        }
        face(0, 0.27, 0.02, span, 0.54, 0.09, slate)
        if (bunker) {
          face(0, h - 0.43, 0.035, span, 0.78, 0.12, '#666759')
          face(0, h - 1.04, 0.062, span * 0.81, 0.43, 0.14, black)
          face(0, h - 1.34, 0.075, span * 0.88, 0.13, 0.24, chalk)
          for (let j = 0; j < 3; j++) face((j - 1) * span * 0.32, h - 0.96, 0.14, 0.15, 0.69, 0.15, olive)
          for (let j = 0; j < 4; j++)
            face(
              (rand() - 0.5) * (span - 0.8),
              0.7 + rand() * (h - 2.5),
              0.024,
              0.15 + rand() * 0.62,
              0.12 + rand() * 0.35,
              0.06,
              rand() < 0.4 ? '#616457' : '#aaa58e',
            )
        } else if (lighthouse) {
          for (let k = 1; k < 15; k += 4) face(0, k + 1, 0.025, span, 2, 0.065, '#cb422e')
          for (let k = 1; k < 15; k += 3) face(0, k, 0.073, 0.5, 0.82, 0.079, iron)
        } else {
          const n = Math.max(1, Math.floor(span / 2.15))
          for (let floor = 0; floor < Math.floor((h - 0.35) / 2.6); floor++) {
            const y = 1.48 + floor * 2.6
            face(0, y + 1.12, 0.049, span, 0.15, 0.115, chalk)
            for (let j = 0; j < n; j++) {
              const u = ((j + 0.5) * span) / n - span / 2
              if (floor === 0 && Math.abs(u) < 0.95) continue
              const lit = rand() < 0.23
              face(u, y, 0.038, 1, 1.52, 0.083, iron)
              face(u, y, 0.091, 0.76, 1.25, 0.039, lit ? lamp : ruin ? black : '#657877')
              face(u, y + 0.18, 0.13, 0.85, 0.083, 0.046, iron)
              face(u, y - 0.81, 0.091, 1.13, 0.132, 0.22, chalk)
              if (ruin && rand() < 0.7)
                face(u, y, 0.16, 1.22, 0.21, 0.056, timber, rand() < 0.5 ? 0.68 : -0.68)
              else if (station || lit) face(u, y, 0.132, 0.083, 1.31, 0.05, iron)
            }
          }
          for (const k of [-1, 1])
            face(k * (span / 2 - 0.135), h / 2, 0.06, 0.23, h, 0.14, ruin ? brick : chalk)
          if (ruin)
            for (let k = 0; k < 5; k++)
              face(
                (rand() - 0.5) * (span - 0.6),
                0.4 + rand() * (h - 0.8),
                0.025,
                0.23 + rand() * 0.44,
                0.17,
                0.08,
                k % 2 ? brick : timber,
              )
        }
        if (f % 2 === 0 || span >= 4.5) {
          face(0, 1.1, 0.108, 1.5, 2.2, 0.11, iron)
          face(0, 1, 0.175, 1.22, 2, 0.058, bunker ? olive : teal)
          face(0, 1.62, 0.21, 0.88, 0.41, 0.04, bunker ? black : lamp)
          face(0.39, 0.92, 0.21, 0.11, 0.16, 0.06, lamp)
          face(0, 2.2, 0.15, 1.75, 0.15, 0.28, slate)
        }
        if (
          labels[id] &&
          (f === (x > 0 ? 3 : 1) || (f === (z > 0 ? 2 : 0) && [0, 3, 5, 18].includes(id)))
        ) {
          sign(
            x + s * (depth + 0.232),
            2.82,
            z + c * (depth + 0.232),
            a,
            Math.min(span - 0.18, 3.8),
            0.83,
            labels[id],
            station ? chalk : lamp,
          )
        }
      }
      if (low || bunker || lighthouse) continue
      if (ruin) {
        // The surviving edge of each upper floor follows a jagged skyline.
        for (let j = 0; j < 8; j++) {
          const len = w / 8,
            dh = 0.28 + rand() * 1.4 + (j < 2 ? 1.85 : 0)
          box(
            x + (j - 3.5) * len,
            h + dh / 2,
            z - d / 2 + 0.15,
            len,
            dh,
            0.3,
            j % 3 === 0 ? brick : paint,
          )
          box(
            x + (rand() - 0.5) * (w - 0.7),
            h + 0.2,
            z + (rand() - 0.5) * (d - 0.6),
            0.45,
            0.41,
            0.52,
            slate,
            rand(),
          )
        }
        box(x - w / 2 + 0.21, h + 1.1, z, 0.41, 2.2, d, paint)
        box(x + w / 4, h + 1, z - d / 4, w * 0.8, 0.21, 0.28, timber, 0.7, -0.43)
      } else if (h >= 6) {
        const roof = station ? '#344d59' : id % 2 ? '#813c2e' : '#445058'
        for (let j = 0; j < 6; j++)
          box(x, h + 0.16 + j * 0.31, z, w * (1 - j / 7) + 0.25, 0.33, d + 0.27, roof)
        box(x + 0.58, h + 1.86, z - d / 4, 0.53, 1.87, 0.56, brick)
        box(x + 0.58, h + 2.84, z - d / 4, 0.68, 0.2, 0.69, iron)
      }
    }

    // Lighthouse gallery, white lantern and storm-red cap.
    const light = (y, w, h, d, c) => box(-21, y, -8, w, h, d, c)
    light(15.15, 5, 0.31, 6.65, iron)
    light(15.52, 3.7, 0.44, 3.7, brick)
    light(16.85, 2.78, 2.36, 2.78, lamp)
    light(16.85, 2.83, 0.51, 2.83, '#fffada')
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      box(-21 + 1.42 * Math.cos(a), 16.85, -8 + 1.42 * Math.sin(a), 0.15, 2.45, 0.15, iron)
    }
    for (let j = 0; j < 5; j++)
      light(18.14 + j * 0.27, 3.94 - j * 0.71, 0.28, 3.94 - j * 0.71, j === 0 ? iron : '#cd442e')
    light(20.1, 0.13, 1.71, 0.13, iron)

    // Station clock on the western frontage, readable from the central lane.
    box(12.81, 10.77, -5, 4.87, 4.2, 3.25, brick)
    for (let i = 0; i < 6; i++) box(12.8, 13 + i * 0.38, -5, 5.25 - i * 0.77, 0.4, 3.71 - i * 0.54, slate)
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      box(10.27, 11.02, -5, 0.79, 2.84, 0.21, chalk, turn, a)
      box(10.145, 11.02 + 1.17 * Math.sin(a), -5 + 1.17 * Math.cos(a), 0.102, 0.185, 0.112, iron)
    }
    box(10.09, 11.43, -5, 0.087, 0.96, 0.12, black)
    box(10.09, 11.02, -4.59, 0.082, 0.12, 0.85, black)

    // Twin coastal battery and shield on the southern casemate.
    box(10, 12.42, 14, 5.8, 0.84, 3.8, slate)
    box(10, 13.43, 14, 4.89, 1.42, 3.4, olive)
    box(10, 14.31, 14, 4.13, 0.4, 2.82, '#87916b')
    for (const dir of [-1, 1]) {
      box(10 + dir * 1.1, 14.1, 10.22, 0.55, 0.56, 5.9, iron, 0, 0, 0.22)
      box(10 + dir * 1.1, 14.72, 7.53, 0.76, 0.75, 0.82, black, 0, 0, 0.22)
    }

    // Banked propeller aircraft with a striped wing, canopy and tapered tail.
    function aircraft(x, y, z, yaw, roll, scale) {
      const c = Math.cos(yaw),
        s = Math.sin(yaw),
        u = Math.cos(roll),
        v = Math.sin(roll)
      function part(dx, dy, dz, w, h, d, color, spin = 0) {
        const side = dx * u - dy * v
        box(
          x + scale * (side * c + dz * s),
          y + scale * (dx * v + dy * u),
          z + scale * (dz * c - side * s),
          scale * w,
          scale * h,
          scale * d,
          color,
          yaw,
          roll + spin,
        )
      }
      part(0, 0, -0.87, 1.26, 1.17, 5.8, olive)
      part(0, -0.48, -0.88, 1.11, 0.42, 5.69, '#b1b5a4')
      part(0, 0, 2.55, 0.87, 0.82, 3.7, '#525e3a')
      part(0, 0.89, 0.21, 0.94, 0.62, 1.83, '#365664')
      part(0, 1.22, 0.28, 0.79, 0.17, 1.25, '#b2d8d1')
      part(0, 0.85, 0.15, 1, 0.8, 0.16, iron)
      part(0, 0.66, 3.87, 0.24, 2.06, 1.28, olive)
      part(0, 0.06, 3.89, 4.3, 0.21, 1.15, olive)
      part(0, 0, -3.96, 1.18, 1.2, 0.56, lamp)
      part(0, 0, -4.54, 0.63, 0.65, 0.87, brick)
      for (const k of [-1, 1]) {
        part(k * 2.5, -0.18, -0.78, 4.17, 0.34, 2.38, olive)
        part(k * 5.08, -0.18, -0.55, 1.57, 0.31, 1.94, olive)
        part(k * 5.98, -0.18, -0.55, 0.37, 0.33, 1.65, lamp)
        for (let j = 0; j < 5; j++)
          part(k * (2.62 + 0.32 * j), -0.18, -0.78, 0.32, 0.38, 2.43, j % 2 ? black : chalk)
        part(0, 0, -4.38, 0.24, 4.38, 0.19, iron, k * 0.72)
      }
    }
    aircraft(-2, 13, -5, 0.72, -0.38, 1.12)
    aircraft(-15, 18, 17, -1.92, 0.31, 0.77)
  },
}
