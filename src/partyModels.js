// Each viewport reuses this single draw batch, including when a killcam runs on a different clock.
export function partyModels(T, scene) {
  const geo = new T.BoxGeometry()
  const rgb = []
  for (const light of [0.74, 0.62, 1, 0.41, 0.88, 0.68])
    for (let i = 0; i < 4; i++) rgb.push(light, light, light)
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ vertexColors: true }), 768)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  const part = new T.Object3D(),
    tint = new T.Color()
  const ink = '#160f38',
    cream = '#fff5db',
    gold = '#ffe044',
    pink = '#ff658f',
    blue = '#41e5ff'
  const tau = Math.PI * 2
  function box(x, y, z, w, h, d, c, ry = 0, rz = 0) {
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.set(0, ry, rz, 'YXZ')
    part.updateMatrix()
    mesh.setMatrixAt(mesh.count, part.matrix)
    mesh.setColorAt(mesh.count++, tint.set(c))
  }
  function frame(x, y, z, yaw, scale = 1) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    return (u, v, t, w, h, d, col, rz = 0) =>
      box(
        x + (u * c + t * s) * scale,
        y + v * scale,
        z + (t * c - u * s) * scale,
        w * scale,
        h * scale,
        d * scale,
        col,
        yaw,
        rz,
      )
  }
  function duck(o, t, i) {
    const flap = Math.sin(t * 12 + i)
    const b = frame(o.x, 0.1 + Math.abs(flap) * 0.075, o.z, o.yaw, o.scale)
    b(0, 0.37, 0, 1.08, 0.64, 1.42, gold)
    b(0, 0.85, 0.39, 0.87, 0.75, 0.86, '#fff05e')
    b(0, 0.87, 0.91, 0.72, 0.16, 0.34, '#ff762e')
    b(0, 0.68, -0.64, 0.52, 0.35, 0.48, gold)
    for (const k of [-1, 1]) {
      b(k * 0.347, 0.99, 0.792, 0.14, 0.18, 0.12, ink)
      b(k * 0.54, 0.47, 0.02, 0.28, 0.38, 0.84, '#ffae22', flap * k * 0.36)
      b(k * 0.22, -0.02, 0.16 + k * flap * 0.25, 0.26, 0.12, 0.43, '#ff8b26')
    }
    if (i % 3 === 0) {
      b(0, 1.25, 0.36, 1, 0.1, 0.91, ink)
      b(0, 1.42, 0.34, 0.64, 0.34, 0.62, ink)
      b(0, 1.33, 0.34, 0.66, 0.095, 0.64, pink)
    }
  }
  function moon(e) {
    const t = e.age
    const b = frame(5 * Math.sin(0.28 * t), 17 + Math.sin(t), -5 * Math.cos(t * 0.28), t * 0.52, e.fade)
    for (const side of [-1, 1]) {
      b(0, side * 2.88, 0, 4, 0.9, 4, '#fff6ca')
      b(side * 2.88, 0, 0, 0.9, 4, 4, '#ffeeb4')
      b(0, 0, side * 2.88, 4, 4, 0.9, '#ffebc1')
      for (const k of [-1, 1]) {
        b(k * 1, 0, side * 3.35, 0.35, 0.73, 0.11, ink)
        b(k * 1.54, -0.48, side * 3.36, 0.62, 0.27, 0.12, pink)
        b(side * 3.34, k * 0.89, -k * 0.68, 0.1, 1.05, 0.97, '#c7ae93')
      }
      b(0, -0.52, side * 3.36, 0.66, 0.18, 0.11, ink)
    }
    b(0, 0, 0, 5.25, 5.25, 5.25, '#f3d9b4')
    // A tiny astronaut orbits the moon with a wonky flag.
    const a = frame(9 * Math.cos(t), 11 + 2 * Math.sin(t * 1.8), 9 * Math.sin(t), -t, 1.22 * e.fade)
    a(0, 0, 0, 1.1, 1.5, 0.85, cream)
    a(0, 0.95, 0, 1.45, 1.22, 1.37, cream)
    a(0, 0.95, 0.6, 1.24, 0.81, 0.41, ink)
    a(0, 1, 0.78, 1.02, 0.58, 0.21, '#ff9b37')
    a(-0.22, 1.17, 0.9, 0.42, 0.1, 0.09, cream)
    a(0, 0, -0.6, 0.94, 1.4, 0.51, '#776e9e')
    a(0, 0.1, 0.43, 0.65, 0.44, 0.07, blue)
    for (const k of [-1, 1]) {
      a(k * 0.33, -1, -k * 0.12, 0.48, 0.88, 0.62, cream, k * 0.13)
      a(k * 0.34, -1.44, -k * 0.12, 0.49, 0.21, 0.78, ink)
      a(k * 0.84, 0, 0, 0.34, 1.12, 0.43, cream, k * 0.99)
    }
    a(0.92, 0.85, 0, 0.07, 3, 0.07, ink)
    a(1.59, 2, 0, 1.28, 0.77, 0.13, pink)
    a(1.59, 2, 0.07, 0.45, 0.45, 0.12, cream, 0.78)
  }
  function squid(e) {
    const t = e.age,
      b = frame(e.x, 10 + 0.42 * Math.sin(t * 3), e.z, t * 1.4, e.fade)
    b(0, 1, 0, 4, 3.8, 4, '#ae66ff')
    b(0, 3.1, 0, 2.95, 1, 2.95, '#db91ff')
    b(0, -0.8, 0, 4.84, 0.86, 4.84, '#7934e6')
    for (const k of [-1, 1]) {
      b(k, 1, 2, 0.94, 1.3, 0.28, cream)
      b(k, 0.91, 2.17, 0.53, 0.74, 0.1, ink)
      b(k, 1.07, 2.23, 0.17, 0.22, 0.07, cream)
      b(k * 1.5, 2, 2, 0.95, 0.24, 0.25, ink, k * 0.42)
    }
    b(0, 0.19, 2.56, 0.81, 0.77, 1.36, pink)
    b(0, 0.19, 3.29, 0.55, 0.49, 0.14, ink)
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      for (let j = 0; j < 7; j++) {
        const d = 1.6 + j * 0.61
        const y = -1.42 - 0.4 * j + Math.sin(t * 3 + j * 0.9 + i) * j * 0.32
        b(Math.cos(a) * d, y, Math.sin(a) * d, 0.84, 0.83, 0.84, j % 2 ? '#9c4cdc' : '#dd69ff')
      }
    }
    for (let j = 0; j < 120; j++) {
      const a = j * 2.4 + t * 3,
        d = (1 - ((j / 120 + t * 0.34) % 1)) * 13
      b(Math.cos(a) * d, 7 - d * 0.5, Math.sin(a) * d, 0.13, 0.14, 0.32, j % 3 ? pink : cream)
    }
  }
  return (e) => {
    const { id, age: t, fade: f, seed } = e
    mesh.count = 0
    if (id === 'moon') moon(e)
    if (id === 'vortex') squid(e)
    if (id === 'ducks') e.ducks.forEach((o, i) => duck(o, t, i))
    if (id === 'geysers')
      for (const { x, z, height } of e.jets) {
        for (let i = 0; i < 24; i++) {
          const a = (i * tau) / 24,
            r = 1.84
          box(x + Math.cos(a) * r, 0.06, z + Math.sin(a) * r, 0.19, 0.09, 0.38, i % 2 ? blue : cream, -a)
          if (height > 0) {
            const h = height * (4.4 + Math.sin(t * 11 + i * 2))
            box(
              x + Math.cos(a) * 0.95,
              h * 0.5,
              z + Math.sin(a) * 0.95,
              0.18,
              h,
              0.18,
              i % 3 ? blue : '#b3fbff',
            )
            box(x + Math.cos(a) * 1.4, h + 0.54, z + Math.sin(a) * 1.4, 0.24, 0.24, 0.24, cream, a, a)
          }
        }
      }
    if (id === 'jelly')
      for (const { x, z } of e.pools) {
        const b = frame(x, 0, z, 0, f)
        b(0, 0.045, 0, 4.7, 0.09, 2.3, '#ed4489')
        for (let k = 0; k < 14; k++) {
          const a = (k * tau) / 14
          b(
            2.17 * Math.cos(a),
            0.08,
            2.17 * Math.sin(a),
            0.85,
            0.13 + 0.07 * Math.sin(t * 7 + k),
            0.85,
            pink,
          )
        }
        b(0, 0.07, 0, 3.82, 0.14, 3.82, '#e3388c')
        b(0, 0.07, 0, 2.35, 0.11, 4.78, pink)
        for (const k of [-1, 1]) {
          b(k * 0.54, 0.18, 0, 0.36, 0.15, 0.65, ink)
          b(k * 0.54, 0.26, -0.1, 0.19, 0.06, 0.21, cream)
        }
        b(0, 0.18, 0.79, 0.51, 0.1, 0.16, ink)
      }
    if (id === 'jackpot' || id === 'rush' || id === 'slowMo') {
      const b = frame(0, 12 + Math.sin(t * 3), 0, t, f)
      if (id === 'jackpot') {
        b(0, 0, 0, 4, 3.5, 4, pink)
        b(0, 1.7, 0, 4.5, 0.7, 4.5, '#ff9672')
        for (const k of [-1, 1]) {
          b(k * 1.14, 2.6, 0, 2.2, 0.72, 0.86, gold, k * 0.48)
          b(0, 0.85, k * 2, 0.72, 2.55, 0.65, gold)
          b(k * 2, 0.08, 0, 0.65, 3.8, 0.72, gold)
        }
      } else if (id === 'rush') {
        b(0, 0, 0, 3, 4.8, 3, '#ff763d')
        for (const k of [-1, 1]) {
          b(0, k * 2.4, 0, 3.35, 0.39, 3.35, cream)
          b(k * 1.87, 0.35, 0, 1.1, 0.88, 1.3, gold, k * 0.5)
          b(k * 0.35, k * 0.7, 1.58, 0.65, 2.04, 0.27, gold, -0.43)
        }
        b(0, 0, 1.57, 1.55, 0.51, 0.24, gold)
      } else {
        for (const k of [-1, 1]) {
          b(0, k * 2.4, 0, 4.4, 0.54, 3.8, blue)
          b(k * 1.93, 0, 0, 0.26, 4.72, 0.26, cream)
          for (let j = 1; j <= 6; j++)
            b(0, k * j * 0.32, 0, 0.47 * j, 0.35, 0.47 * j, j < 4 ? gold : '#7563cb')
        }
        b(0, 0, 0, 0.3, 0.92, 0.3, cream)
      }
    }
    // A sparse field of themed particles follows a deterministic path in match time.
    if (['moon', 'ice', 'gust', 'jackpot', 'rush', 'slowMo'].includes(id)) {
      for (let i = 0; i < 220; i++) {
        const x = ((i * 19.417 + seed + 300 + (e.windX || 0) * t * 16) % 51) - 25.5
        const z = ((i * 7.347 + seed + 300 + (e.windZ || 0) * t * 16) % 51) - 25.5
        const y = (i * 1.68 + (id === 'moon' ? t * 0.92 : 48 - t * 2)) % 13
        if (id === 'ice') {
          box(x, 0.032, z, 1.4 * f, 0.025, 0.18, '#8bdcff', i)
          box(x + 0.18, 0.036, z + 0.32, 0.8 * f, 0.025, 0.09, cream, i)
          box(x, y, z, 0.135 * f, 0.12 * f, 0.08, cream, i, i + t)
        } else if (id === 'gust')
          box(x, y, z, 0.045, 0.045, 1.72 * f, cream, Math.atan2(e.windX, e.windZ))
        else {
          const c = id === 'moon' ? cream : id === 'slowMo' ? blue : i % 2 ? gold : pink
          box(x, y, z, 0.13 * f, 0.14 * f, 0.14 * f, c, i, i + t)
          if (id === 'moon' && i % 4 === 0) {
            box(x, y, z, 0.43 * f, 0.06, 0.06, c)
            box(x, y, z, 0.06, 0.46 * f, 0.06, c)
          }
        }
      }
    }
    mesh.visible = mesh.count > 0
    if (!mesh.visible) return
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
}
