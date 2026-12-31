// Built once per arena. The caller advances this scene once for all split-screen views.
export function skyLife(T, scene, docks) {
  const box = new T.BoxGeometry()
  const transform = new T.Matrix4()
  const tint = new T.Color()
  const batch = (count, dynamic = false) => {
    const mesh = new T.InstancedMesh(box, new T.MeshBasicMaterial(), count)
    if (dynamic) {
      mesh.frustumCulled = false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    }
    scene.add(mesh)
    return mesh
  }
  function put(mesh, id, x, y, z, w, h, d, color) {
    mesh.setMatrixAt(id, transform.makeScale(w, h, d).setPosition(x, y, z))
    if (color) mesh.setColorAt(id, tint.set(color))
  }
  if (!docks) {
    const rail = [],
      train = []
    const cyan = '#4dfff4',
      pink = '#ff397c',
      steel = '#241836',
      white = '#faffef'
    for (const dir of [-1, 1]) {
      rail.push(
        [0, 0, dir * 0.87, 61, 0.19, 0.26, steel],
        [0, -0.08, dir * 0.89, 61, 0.1, 0.29, cyan],
        [0, 0.14, dir * 0.87, 61, 0.1, 0.21, pink],
      )
      for (let x = -29; x <= 29; x += 2) {
        rail.push(
          [x, 0, dir * 0.72, 0.26, 0.23, 0.54, '#5e518e'],
          [x, -0.15, dir * 0.72, 0.13, 0.09, 0.38, white],
        )
      }
    }
    for (let i = -1; i <= 1; i++) {
      const body = (x, y, z, w, h, d, c) => train.push([x + i * 6.66, y, z, w, h, d, c])
      body(0, 0, 0, 6.36, 1.81, 2.38, '#f1daf3')
      body(0, -0.41, 0, 6.44, 0.34, 2.44, pink)
      body(0, -0.94, 0, 6.12, 0.34, 2.1, steel)
      body(0, -1.13, 0, 5.97, 0.1, 1.89, cyan)
      body(0, 0.29, 0, 6.43, 0.88, 2.41, steel)
      body(0, 0.98, 0, 4.87, 0.34, 1.87, '#47567e')
      for (let j = 0; j < 5; j++) {
        const offset = j * 1.14 - 2.28
        body(offset, 0.29, 0, 0.92, 0.62, 2.44, j === 2 ? '#ffcf68' : cyan)
        body(offset, 0.45, 0, 0.92, 0.09, 2.48, white)
      }
      for (const dir of [-1, 1]) {
        body(dir * 2.39, -1.1, 0, 1.17, 0.45, 1.49, '#312a5a')
        body(dir * 2.39, -1.33, 0, 0.84, 0.09, 1.29, pink)
        body(dir * 2.94, -0.11, 0, 0.16, 1.16, 2.46, '#392b58')
      }
      if (i !== 1) body(3.33, -0.04, 0, 0.42, 1.48, 1.75, steel)
      if (i) {
        body(i * 3.49, -0.19, 0, 0.79, 1.37, 2.17, '#e3e3ff')
        body(i * 4.08, -0.43, 0, 0.56, 0.8, 1.93, '#c7cdef')
        body(i * 3.55, 0.29, 0, 0.78, 0.62, 2.19, '#19395f')
        body(i * 3.93, 0.36, 0, 0.06, 0.24, 1.67, cyan)
        for (const dir of [-1, 1])
          body(i * 4.37, -0.43, dir * 0.61, 0.07, 0.29, 0.43, i > 0 ? white : pink)
      }
    }
    const build = (blocks) => {
      const mesh = batch(blocks.length)
      blocks.forEach((b, index) => put(mesh, index, ...b))
      return mesh
    }
    build(rail).position.set(0, 10.36, 0.25)
    const express = build(train)
    return (time) => {
      // Reset only once the rear carriage has cleared the far skyline.
      express.position.set(((time * 9.4 + 39) % 92) - 46, 12.12 + 0.071 * Math.sin(time * 5), 0.25)
    }
  }

  // The two portal pairs share bell colors. A travelling wave through every
  // strand follows the bell's contraction, with a different phase per colony.
  const colony = [
    [-13, 11.4, -5, 1.02],
    [3, 9.7, 9, 0.88],
    [-5, 11, 17, 1.08],
    [15, 14.4, -9, 1],
  ]
  const mesh = batch(420, true)
  let painted = false
  function update(time) {
    let count = 0
    colony.forEach(([cx, cy, cz, scale], i) => {
      const phase = time * 1.93 + i * 2.2
      const pulse = Math.sin(phase)
      const width = 1 + 0.098 * pulse
      const x = cx + 0.56 * Math.sin(phase * 0.57)
      const y = cy + 0.82 * Math.sin(phase - 0.65)
      const z = cz + 0.49 * Math.cos(phase * 0.48)
      const light = i < 2 ? '#b8ffff' : '#ffd7fa'
      const bright = i < 2 ? '#32ffe7' : '#ff57c5'
      const mid = i < 2 ? '#238cff' : '#d02dbe'
      const shade = i < 2 ? '#3e2baa' : '#702eaa'
      const voxel = (u, v, t, w, h, d, c) =>
        put(
          mesh,
          count++,
          x + u * scale,
          y + v * scale,
          z + t * scale,
          w * scale,
          h * scale,
          d * scale,
          painted ? null : c,
        )
      // Interlocking rectangles form faceted, stepped domes.
      function ring(v, span, h, color) {
        const len = span * width
        voxel(0, v, 0, len, h, len * 0.52, color)
        voxel(0, v, 0, len * 0.52, h, len, color)
        voxel(0, v, 0, len * 0.81, h, len * 0.81, color)
      }
      ring(0, 4.64, 0.52, mid)
      ring(0.55, 4.18, 0.66, bright)
      ring(1.05, 3.54, 0.48, bright)
      ring(1.44, 2.49, 0.38, light)
      ring(-0.29, 4.9, 0.18, light)
      ring(-0.56, 3.36, 0.42, shade)
      ring(-0.88, 1.79, 0.31, bright)
      for (let j = 0; j < 8; j++) {
        const angle = (j * Math.PI) / 4 + i * 0.45
        const a = Math.cos(angle),
          b = Math.sin(angle)
        const step = 0.35 + 0.05 * (j % 3)
        voxel(a * 1.76 * width, 0.94, b * 1.76 * width, 0.39, 0.33, 0.39, light)
        for (let k = 0; k < 9; k++) {
          const wave = phase - k * 0.47 + j * 0.97
          const radius = 1.38 * width + Math.sin(wave) * (0.18 + 0.05 * k)
          const sway = 0.07 * k * Math.cos(wave * 0.93)
          const thickness = 0.29 - k * 0.016
          voxel(
            a * radius + b * sway,
            -0.64 - k * step,
            b * radius - a * sway,
            thickness,
            step + 0.1,
            thickness,
            k === 8 ? light : k % 3 === 0 ? bright : mid,
          )
        }
      }
    })
    mesh.count = count
    mesh.instanceMatrix.needsUpdate = true
    painted = true
  }
  update(0)
  return update
}
