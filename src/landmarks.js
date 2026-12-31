// Local sculptures are packed into the city's existing instanced box batch.
// All solid details stay on tall towers, outside playable streets and decks.
export function rooftops(add, docks) {
  function local(x, y, z, side = 0) {
    return (u, v, t, w, h, d, c) =>
      side ? add(x + t * side, y + v, z - u * side, d, h, w, c) : add(x + u, y + v, z + t, w, h, d, c)
  }
  const dark = '#1b1436',
    gold = '#ffbe30',
    rose = '#ff6387',
    mint = '#6fffe8',
    cream = '#fff8dc'

  if (!docks) {
    // Giant maneki-neko on top of the east tea house.
    const cat = local(13, 9, -5, -1)
    const ivory = '#ffdeb6'
    cat(0, 0.29, 0, 6.65, 0.58, 5.3, '#932e49')
    cat(0, 0.54, 0, 6.8, 0.16, 5.35, gold)
    cat(0, 2.4, 0, 4.7, 3.8, 3.45, ivory)
    cat(0, 2.48, 0, 3.45, 3.95, 4, cream)
    cat(0, 4.2, 0, 4.7, 0.64, 4.1, '#e42b5e')
    cat(0, 6.6, 0, 6, 3.4, 3.65, ivory)
    cat(0, 6.6, 0, 5.05, 4.15, 4.28, cream)
    cat(0, 6.6, 0, 6.45, 2.4, 2.6, ivory)
    for (const k of [-1, 1]) {
      cat(k * 2.15, 8.65, 0, 1.52, 1.35, 2.6, ivory)
      cat(k * 2.53, 9.43, 0, 0.8, 0.67, 2.6, ivory)
      cat(k * 2.26, 8.96, 1.36, 0.94, 0.79, 0.19, rose)
      cat(k * 2.5, 9.43, 1.36, 0.47, 0.3, 0.19, rose)
      // Smiling eyes, whiskers and rosy cheeks.
      cat(k * 1.35, 6.93, 2.18, 1.05, 0.34, 0.15, dark)
      for (const end of [-1, 1]) cat(k * 1.35 + end * 0.47, 6.65, 2.18, 0.27, 0.39, 0.15, dark)
      cat(k * 1.76, 6.03, 2.18, 0.96, 0.46, 0.13, rose)
      cat(k * 0.39, 5.49, 2.18, 0.65, 0.25, 0.19, dark)
      cat(k * 0.76, 5.69, 2.18, 0.22, 0.33, 0.2, dark)
      cat(k * 1.54, 1.05, 1.75, 1.65, 1.04, 1.04, cream)
    }
    cat(0, 5.85, 2.2, 0.31, 0.52, 0.17, dark)
    cat(0, 6.1, 2.23, 0.56, 0.27, 0.18, '#df4a67')
    cat(0, 8.3, 2.18, 1.48, 0.76, 0.14, gold)
    cat(0.22, 7.82, 2.18, 0.64, 0.34, 0.14, gold)
    // Coin and raised paw.
    cat(0, 2.33, 2.12, 2.23, 2.35, 0.67, gold)
    cat(0, 2.33, 2.12, 1.63, 2.97, 0.65, gold)
    cat(0, 2.4, 2.49, 0.72, 1.23, 0.12, '#b65127')
    cat(0, 4.09, 2.22, 1.19, 0.94, 0.55, '#ffec68')
    cat(0, 3.96, 2.52, 0.23, 0.46, 0.12, dark)
    cat(-2.87, 3.8, 0, 1.73, 5.3, 2.1, ivory)
    cat(-3.31, 6.31, 1.62, 1.72, 2.3, 1.45, cream)
    cat(-3.31, 6.03, 2.4, 0.95, 0.8, 0.17, rose)
    for (const i of [-1, 0, 1]) cat(-3.31 + i * 0.51, 6.85, 2.4, 0.33, 0.48, 0.17, rose)
    cat(2.07, 2.51, 1.64, 1.52, 1.8, 1.46, cream)
    // A pagoda and a smaller sister shrine across the district.
    for (const [x, y, z, levels] of [
      [-13, 11, -11, 3],
      [10, 12, 14, 2],
    ]) {
      const box = local(x, y, z)
      for (let i = 0; i < levels; i++) {
        const span = 8 - i * 1.3,
          base = i * 2.6
        box(0, base + 0.76, 0, span * 0.58, 1.61, span * 0.58, '#b7224e')
        for (const k of [-1, 1]) {
          box(0, base + 0.75, k * span * 0.3, span * 0.43, 0.89, 0.13, '#ffb646')
          box(k * span * 0.3, base + 0.75, 0, 0.13, 0.89, span * 0.43, '#ffb646')
          for (const j of [-1, 1]) {
            box(j * span * 0.25, base + 0.7, k * span * 0.25, 0.45, 1.5, 0.45, '#eba14d')
            box(j * span * 0.47, base + 2.01, k * span * 0.47, 0.65, 0.52, 0.65, gold)
          }
        }
        box(0, base + 1.49, 0, span, 0.22, span, '#ff5178')
        for (let j = 0; j < 4; j++)
          box(
            0,
            base + 1.77 + j * 0.26,
            0,
            span * (1 - j * 0.19),
            0.29,
            span * (1 - j * 0.19),
            j === 0 ? '#29ebd7' : '#134769',
          )
      }
      box(0, levels * 2.6 + 1, 0, 0.22, 2.76, 0.22, gold)
      box(0, levels * 2.6 + 2.47, 0, 0.53, 0.53, 0.53, '#fff789')
    }
    return
  }

  // The Kraken's arms curl around the sides of the west pump station.
  const beast = local(-14, 8, 3, 1)
  const coral = '#ff4269',
    violet = '#ac1f72',
    light = '#ff87a2'
  beast(0, 3.86, 0, 6.65, 4.12, 4.25, coral)
  beast(0, 4.15, 0, 5.66, 5.23, 5.31, coral)
  beast(0, 6.78, 0, 4.34, 0.9, 4, light)
  beast(0, 7.26, 0, 2.8, 0.45, 2.77, '#ffc397')
  beast(0, 2.06, 0, 5.7, 1.24, 4.8, violet)
  for (const k of [-1, 1]) {
    beast(k * 1.37, 3.68, 2.75, 2.04, 2.1, 0.64, dark)
    beast(k * 1.37, 3.66, 3.11, 1.62, 1.61, 0.3, '#fff58c')
    beast(k * 1.13, 3.57, 3.31, 0.86, 1.45, 0.16, dark)
    beast(k * 1.23, 3.93, 3.41, 0.4, 0.43, 0.09, cream)
    beast(k * 1.93, 4.93, 2.72, 1.47, 0.36, 0.33, '#ffae79')
    beast(k * 1.21, 5.85, 2.7, 0.37, 0.45, 0.16, light)
    // Each stepped curve uses a short row of overlapping, tapered cubes.
    for (let i = 0; i < 15; i++) {
      const a = i / 14,
        w = 1.38 - 0.81 * a
      const u = k * (2.45 + 5.25 * a + Math.sin(a * Math.PI * 2) * 0.37)
      const v = 1.6 - 1.42 * Math.sin(a * Math.PI * 2) + a * a * 2.75
      beast(u, v, 0, w, w * 1.14, w * 1.47, i % 4 === 0 ? '#fa326b' : coral)
      if (i % 2 === 0) beast(u, v - 0.12, w * 0.72, w * 0.58, w * 0.58, 0.22, '#ffb887')
      const u2 = k * (1.46 + 0.47 * Math.sin(a * 7))
      const v2 = 2.28 - 6 * a
      beast(u2, v2, 2.56, w * 0.92, w, 0.56, violet)
      if (i % 2 === 0) beast(u2, v2, 2.88, w * 0.6, w * 0.6, 0.14, light)
    }
    beast(k * 3.47, 1.64, -2.36, 2.67, 1.16, 1.25, coral)
    beast(k * 5.02, 2.23, -2.36, 1.12, 2.42, 1.25, light)
  }
  beast(0, 2.31, 2.72, 0.84, 0.83, 0.72, dark)
  beast(0, 2.3, 3.1, 0.44, 0.49, 0.16, rose)

  // A retired survey submarine displayed on the north hangar.
  const sub = local(14, 9, -14)
  sub(0, 1.5, 0, 5.6, 2.74, 2.68, gold)
  sub(0, 1.5, 0, 6.91, 1.86, 2.02, gold)
  sub(0, 1.5, 0, 4.64, 3.31, 3.21, '#ffaf1b')
  sub(0, 0.22, 0, 5.1, 0.55, 2.92, '#ff633a')
  sub(-0.57, 3.53, 0, 2, 1.53, 1.65, gold)
  sub(-0.57, 3.67, 0, 2.21, 0.52, 1.67, '#10395f')
  sub(0, 4.77, 0, 0.32, 1.76, 0.35, '#c2fffb')
  sub(-0.45, 5.53, 0, 1.09, 0.38, 0.35, cream)
  sub(3.21, 1.5, 0, 0.87, 3.42, 0.84, '#ff633a')
  sub(3.94, 1.5, 0, 1.38, 0.29, 0.29, dark)
  sub(4.44, 1.5, 0, 0.32, 2.57, 0.54, mint)
  for (const k of [-1, 1])
    for (const x of [-1.52, 0, 1.52]) {
      sub(x, 1.68, k * 1.61, 1.19, 1.19, 0.37, dark)
      sub(x, 1.68, k * 1.83, 0.81, 0.81, 0.13, '#28dcfb')
      sub(x - 0.15, 1.85, k * 1.91, 0.37, 0.23, 0.09, cream)
    }
}

// Facade relief is kept within the 34 cm player clearance.
export function storefront(face, len, h, style, hue, docks) {
  const ink = '#18132f',
    cream = '#fff0b0'
  const span = Math.min(len - 0.3, 5)
  if (docks) {
    // Refrigerated tanks, circular bulkheads and depth gauges.
    face(0, 1.3, 0.07, span, 2.4, 0.15, '#152c49')
    face(0, 1.35, 0.15, 1.6, 1.6, 0.1, '#5589a8')
    face(0, 1.35, 0.16, 2.1, 1.05, 0.11, '#5589a8')
    face(0, 1.35, 0.17, 1.03, 2.06, 0.08, '#5589a8')
    face(0, 1.35, 0.23, 1.21, 1.21, 0.06, ink)
    face(0, 1.35, 0.25, 0.96, 0.96, 0.065, '#1491bc')
    face(-0.12, 1.57, 0.29, 0.49, 0.21, 0.03, '#a2fff5')
    for (const k of [-1, 1]) {
      const x = k * (span * 0.5 - 0.16)
      face(x, h * 0.5, 0.1, 0.25, h - 0.22, 0.16, ink)
      face(x, h * 0.5, 0.18, 0.12, h - 0.4, 0.1, hue)
      for (let j = 1; j < h; j += 1.75) face(x, j, 0.19, 0.3, 0.22, 0.11, '#759abb')
    }
    return
  }
  if (style === 0) {
    // Torii with upturned beams and a row of gilded lanterns.
    const red = '#ff354b'
    face(0, 1.67, 0.08, span * 0.7, 3.27, 0.09, '#50183f')
    for (let i = -2; i <= 2; i++) face(i * span * 0.11, 1.46, 0.14, span * 0.082, 2.4, 0.07, '#ffb457')
    for (const k of [-1, 1]) {
      face(k * span * 0.35, 1.9, 0.13, 0.3, 3.8, 0.24, red)
      face(k * span * 0.35, 0.46, 0.17, 0.4, 0.92, 0.21, ink)
      face(k * span * 0.35, 0.97, 0.18, 0.39, 0.11, 0.21, '#ffd749')
      face(k * span * 0.47, 3.96, 0.14, 0.53, 0.27, 0.25, ink)
      face(k * span * 0.46, 3.8, 0.14, 0.54, 0.11, 0.2, red)
    }
    face(0, 2.84, 0.17, span * 0.91, 0.21, 0.21, red)
    face(0, 3.51, 0.18, span * 0.95, 0.29, 0.22, red)
    face(0, 3.74, 0.17, span, 0.19, 0.24, ink)
    face(0, 3.22, 0.19, 0.54, 0.78, 0.26, cream)
    face(0, 3.22, 0.31, 0.38, 0.61, 0.03, '#a02e37')
  } else {
    // Split shop curtains, light boxes and wood-framed display windows.
    face(0, 1.32, 0.08, span, 2.51, 0.1, '#391e46')
    for (let i = -2; i <= 2; i++) {
      const u = i * span * 0.17
      face(u, 0.86, 0.14, span * 0.145, 1.08, 0.04, style === 1 ? cream : '#58d8eb')
      face(u, 1.31, 0.17, span * 0.16, 0.41, 0.035, style === 1 ? '#e43572' : '#6463c9')
    }
    face(0, 0.61, 0.19, span, 0.08, 0.08, '#562550')
    face(0, 2.51, 0.15, span + 0.1, 0.21, 0.25, ink)
    face(0, 2.61, 0.21, span, 0.07, 0.17, hue)
    for (const k of [-1, 1]) {
      const u = k * span * 0.425
      face(u, 1.66, 0.19, 0.24, 1.65, 0.18, ink)
      face(u, 1.71, 0.22, 0.41, 0.72, 0.16, style === 1 ? '#ff5257' : '#ffc95d')
      face(u, 1.71, 0.28, 0.46, 0.41, 0.07, style === 1 ? '#ff835f' : cream)
    }
  }
}

export function paintLanes(ctx, px, halfSize, docks) {
  ctx.save()
  ctx.translate(px * halfSize, px * halfSize)
  ctx.scale(px, px)
  if (docks) {
    // Stencilled hazard markings and cyan path lights embedded in the quay.
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2)
      ctx.fillStyle = '#153857'
      ctx.fillRect(-24, -25.9, 48, 1.85)
      ctx.fillStyle = '#4ce9f7'
      ctx.fillRect(-24, -24.25, 48, 0.09)
      for (let u = -24; u < 24; u += 2.4) {
        ctx.fillStyle = '#082841'
        ctx.fillRect(u, -25.3, 1.87, 0.42)
        ctx.fillStyle = '#36bed3'
        ctx.fillRect(u + 0.16, -25.18, 1.29, 0.17)
      }
    }
    for (const [x, z, r] of [
      [-2, -3, 0],
      [7, 1, 1],
      [-12, 8, 2],
      [-12, -7, 3],
      [6, 17, 2],
      [18, -9, 3],
    ]) {
      ctx.save()
      ctx.translate(x, z)
      ctx.rotate((r * Math.PI) / 2)
      ctx.transform(1, 0, -0.55, 1, 0, 0)
      ctx.fillStyle = '#101d31'
      ctx.fillRect(-2.8, -0.4, 5.6, 0.8)
      ctx.fillStyle = '#faac49'
      for (let j = 0; j < 7; j++) ctx.fillRect(-2.8 + j * 0.8, -0.4, 0.4, 0.8)
      ctx.restore()
    }
  } else {
    for (const [x, z, r] of [
      [-6, 1, 0],
      [1, 6, 1],
      [-8, -7, 0],
      [10, 8, 1],
      [9, -8, 0],
      [2, -16, 1],
    ]) {
      ctx.save()
      ctx.translate(x, z)
      if (r) ctx.rotate(Math.PI / 2)
      ctx.fillStyle = '#6b597f'
      for (let j = -3; j <= 3; j++) ctx.fillRect(j * 0.55, -1.37, 0.26, 2.74)
      ctx.fillStyle = '#ff9979'
      for (const k of [-1, 1]) ctx.fillRect(k * 2.03, -1.47, 0.07, 2.94)
      ctx.restore()
    }
  }
  ctx.restore()
}
