const ink = '#150f31',
  shell = '#371f6b',
  indigo = '#6744ba',
  stripe = '#b68bff',
  white = '#fff7e2'
const pink = '#ff438d',
  yellow = '#ffc943',
  cyan = '#51fbff',
  orange = '#ff8336',
  lime = '#a4ff6a'
const colors = [pink, cyan, yellow, lime, stripe]
const half = Math.PI / 2

export default {
  name: 'Automatensalon',
  sky: '#231040',
  fog: '#533579',
  ground: '#292051',
  wall: '#543492',
  trim: '#cf4088',
  accent: cyan,
  build({ box, sign, walls, rand }) {
    // Local positive z is the face of each prize or coin-op cabinet.
    function at(x, y, z, a = 0, scale = 1) {
      const c = Math.cos(a) * scale,
        s = Math.sin(a) * scale
      return (u, v, t, w, h, d, col, turn = 0, lean = 0, tilt = 0) =>
        box(
          x + u * c + t * s,
          y + v * scale,
          z + t * c - u * s,
          w * scale,
          h * scale,
          d * scale,
          col,
          a + turn,
          lean,
          tilt,
        )
    }
    // Plush axolotl, boxers-wearing bunny and royal bumblebee.
    function prize(x, y, z, a, scale, species) {
      const part = at(x, y, z, a, scale)
      const fur = ['#ff95bb', '#87f7de', yellow][species],
        trim = [pink, '#1cc1d7', ink][species]
      part(0, 1.1, 0, 1.94, 1.56, 1.75, fur)
      part(0, 1.1, 0, 2.14, 1.07, 1.5, fur)
      part(0, 1.95, 0, 1.47, 0.22, 1.38, fur)
      part(0, 0.82, 0.872, 1.57, 0.51, 0.11, white)
      for (const dir of [-1, 1]) {
        part(0.6 * dir, 0.18, 0.22, 0.59, 0.36, 1.05, trim)
        part(0.4 * dir, 1.38, 0.91, 0.29, 0.45, 0.13, ink)
        part(0.4 * dir - 0.055, 1.48, 0.99, 0.1, 0.11, 0.04, white)
        part(0.75 * dir, 1.04, 0.91, 0.27, 0.15, 0.13, pink)
        part(1.13 * dir, 0.92, 0, 0.49, 0.5, 0.75, fur, 0, dir * 0.44)
        if (species === 0) {
          for (let j = 0; j < 3; j++) {
            const angle = dir * (j - 1) * 0.52
            part(1.38 * dir, 1.64 + (j - 1) * 0.43, 0, 0.85, 0.23, 0.26, trim, 0, angle)
            part(1.74 * dir, 1.64 + (j - 1) * 0.64, 0, 0.26, 0.32, 0.38, orange, 0, angle)
          }
        } else if (species === 1) {
          part(0.55 * dir, 2.57, 0, 0.47, 1.41, 0.4, fur, 0, dir * 0.15)
          part(0.55 * dir, 2.56, 0.22, 0.22, 1.1, 0.07, pink, 0, dir * 0.15)
          part(0.1 * dir, 0.83, 0.98, 0.17, 0.24, 0.1, white)
        } else {
          part(0.8 * dir, 1.89, -0.58, 0.91, 1.21, 0.29, cyan, 0, -dir * 0.68)
          part(0.81 * dir, 1.92, -0.42, 0.62, 0.86, 0.06, white, 0, -dir * 0.68)
          part(0.35 * dir, 2.32, 0, 0.21, 0.45, 0.77, orange)
        }
      }
      part(0, 1.02, 0.965, 0.45, 0.105, 0.095, ink)
      if (!species) part(0.06, 0.9, 0.973, 0.23, 0.17, 0.09, pink)
      if (species === 1) {
        part(0, 0.46, 0, 2.05, 0.51, 1.86, indigo)
        part(0, 0.68, 0, 2.13, 0.14, 1.91, white)
        for (let i = -1; i <= 1; i++) part(i * 0.69, 0.42, 0.95, 0.18, 0.2, 0.08, pink, 0.0, 0.76)
      } else if (species === 2) {
        part(0, 2.11, 0, 1, 0.29, 0.79, orange)
        part(0, 2.41, 0, 0.2, 0.53, 0.77, orange)
        part(0, 2.2, 0.43, 0.21, 0.21, 0.12, cyan, 0, 0.78)
        part(0, 1, -0.38, 2.21, 1.1, 0.32, ink)
      }
    }

    // Every cabinet's lit face points into the arena.
    function cabinet([x, z, w, d, h], i) {
      const a = Math.abs(x) > Math.abs(z) ? -Math.sign(x) * half : z > 0 ? Math.PI : 0
      const side = Math.abs(a) === half
      const width = side ? d : w,
        depth = side ? w : d,
        c = colors[i % 5]
      const f = at(x, 0, z, a)
      const zf = depth / 2
      f(0, h / 2, 0, width, h, depth, shell)
      f(0, 0.42, 0, width + 0.05, 0.4, depth + 0.05, ink)
      f(0, 0.69, 0, width + 0.06, 0.12, depth + 0.06, c)
      f(0, h - 0.3, 0, width + 0.09, 0.6, depth + 0.09, ink)
      f(0, h - 0.12, 0, width + 0.11, 0.15, depth + 0.11, c)
      for (const dir of [-1, 1]) {
        f((width / 2 - 0.14) * dir, h / 2, zf, 0.24, h, 0.21, c)
        f((width / 2 - 0.2) * dir, h * 0.49, -zf, 0.12, h * 0.92, 0.12, c)
      }
      // Screen and marquee. One big pixel face whose expression varies by row.
      const screen = width - 0.84,
        center = h * 0.63,
        height = h * 0.38
      f(0, center, zf + 0.05, screen, height, 0.12, ink)
      for (const dir of [-1, 1]) {
        f(
          dir * screen * 0.22,
          center + 0.14,
          zf + 0.13,
          screen * 0.13,
          height * (i % 3 === 0 ? 0.1 : 0.34),
          0.06,
          c,
          0,
          dir * (i % 3 === 0 ? 0.53 : 0),
        )
        f(dir * screen * 0.32, center - height * 0.15, zf + 0.13, screen * 0.14, 0.12, 0.06, pink)
      }
      f(0, center - height * 0.2, zf + 0.13, screen * 0.19, 0.16, 0.06, c)
      f(0, h - 0.68, zf + 0.05, width - 0.59, 0.49, 0.16, indigo)
      if (i < 6)
        sign(
          x + Math.sin(a) * (zf + 0.17),
          h - 0.67,
          z + Math.cos(a) * (zf + 0.17),
          a,
          width - 0.7,
          0.58,
          ['TILT 99', 'TURBO', 'BZZZ!', 'PUSH', 'K.O.', '1UP'][i],
          c,
        )
      f(0, h * 0.39, zf + 0.075, width - 0.36, 0.28, 0.47, indigo)
      f(-width * 0.22, h * 0.39 + 0.31, zf + 0.18, 0.115, 0.49, 0.15, ink)
      f(-width * 0.22, h * 0.39 + 0.57, zf + 0.19, 0.34, 0.31, 0.29, pink)
      for (let j = 0; j < 3; j++)
        f(width * (0.07 + j * 0.1), h * 0.39 + 0.21, zf + 0.2, width * 0.08, 0.14, 0.18, colors[j])
      f(0, 1.27, zf + 0.06, 0.73, 0.77, 0.13, ink)
      f(0, 1.38, zf + 0.14, 0.37, 0.09, 0.08, yellow)
      f(0, 1.11, zf + 0.14, 0.16, 0.15, 0.08, pink)
    }

    function bumper([x, z, w, d, h], i) {
      const c = colors[i % 5]
      box(x, h / 2, z, w, h, d, ink)
      for (const [dy, thick, tint] of [
        [0.23, 0.16, c],
        [h * 0.54, 0.47, indigo],
        [h - 0.3, 0.17, c],
        [h - 0.07, 0.15, white],
      ])
        box(x, dy, z, w + 0.055, thick, d + 0.055, tint)
      box(x, h + 0.027, z, w - 0.3, 0.06, d - 0.3, c)
      box(x, h + 0.07, z, w * 0.45, 0.072, d * 0.45, white, Math.PI / 4)
    }
    walls.forEach((dims, i) => (dims[4] < 3 ? bumper(dims, i) : cabinet(dims, i)))

    for (const [i, species, scale] of [
      [0, 1, 1.58],
      [2, 2, 1.95],
      [5, 0, 1.52],
      [7, 2, 1.16],
      [10, 1, 1.38],
      [3, 0, 1.2],
    ]) {
      const [x, z, , , h] = walls[i]
      prize(x, h, z, Math.atan2(-x, -z), scale, species)
    }
    // Huge ball-top joysticks on the control pedestals.
    for (const i of [1, 4, 9, 23]) {
      const [x, z, , , h] = walls[i]
      const part = at(x, h, z)
      part(0, 0.34, 0, 2, 0.64, 2, ink)
      part(0, 0.75, 0, 1.46, 0.32, 1.46, indigo)
      part(0, 1.69, 0, 0.57, 2.1, 0.57, '#b7b1ee')
      const tint = i % 2 ? pink : cyan
      part(0, 3.8, 0, 2.1, 2.74, 2.1, tint)
      part(0, 3.8, 0, 2.8, 1.72, 2.1, tint)
      part(0, 3.8, 0, 2.1, 1.72, 2.8, tint)
      for (const k of [-1, 1]) part(k * 0.59, 4.27, k * 1.41, 0.62, 0.51, 0.06, white)
    }
    // A squealing pink axolotl is stuck in the three-pronged claw.
    const lift = at(0, 0, 0)
    lift(0, 18, 0, 36, 0.57, 1.7, ink)
    lift(0, 18, 0, 1.7, 0.57, 36, ink)
    lift(0, 17.7, 0, 3.74, 1.68, 3.74, yellow)
    lift(0, 16.9, 0, 3.75, 0.41, 3.75, pink)
    lift(0, 15.2, 0, 0.69, 3.13, 0.69, ink)
    lift(0, 13.89, 0, 2.24, 1.31, 2.24, indigo)
    lift(0, 13.46, 0, 2.26, 0.34, 2.26, cyan)
    for (let i = 0; i < 3; i++) {
      const claw = at(0, 0, 0, Math.PI / 6 + (i * Math.PI * 2) / 3)
      claw(1.74, 12.76, 0, 3.42, 0.59, 0.54, white, 0, -0.52)
      claw(3.12, 10.57, 0, 0.49, 2.91, 0.54, stripe)
      claw(2.53, 8.94, 0, 1.68, 0.42, 0.56, white, 0, 0.53)
    }
    prize(0, 7.99, 0, -0.46, 1.95, 0)
    // Carpet confetti and staggered ceiling strips sit outside the combat lanes.
    for (let i = 0; i < 190; i++) {
      const x = rand() * 50 - 25,
        z = rand() * 50 - 25
      const color = colors[i % 5],
        angle = rand() * Math.PI
      box(x, 0.015, z, 0.52, 0.014, 0.11, color, angle)
      if (i % 3 === 0) box(x, 0.017, z, 0.11, 0.014, 0.52, color, angle)
    }
    for (let i = -2; i <= 2; i++) {
      box(i * 9, 19.5, 0, 1.15, 0.42, 56, ink)
      box(i * 9, 19.23, 0, 0.51, 0.15, 56, i % 2 ? cyan : pink)
    }
    for (let k = 0; k < 4; k++) {
      const rim = at(0, 0, 0, k * half)
      rim(0, 9.5, -27.51, 56, 19, 0.76, ink)
      for (let i = -5; i <= 5; i++) {
        rim(i * 5, 9.42, -27.1, 0.44, 18.82, 0.31, indigo)
        rim(i * 5, 9.42, -26.91, 0.14, 18.82, 0.14, colors[(i + 5 + k) % 5])
        for (let j = 0; j < 5; j++)
          rim(i * 5, 4 + j * 2.88, -26.89, 1.68, 0.23, 0.18, colors[(i + 5 + j + k) % 5])
      }
      for (const h of [3.4, 11.9, 17.8]) rim(0, h, -26.81, 54, 0.36, 0.19, k % 2 ? yellow : pink)
    }
  },
}
