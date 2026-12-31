// One opaque voxel batch and one translucent tractor-beam batch for both craft.
// Everything is a function of match time, including in the slow-motion replay.
export function aliens(T, scene) {
  const group = new T.Group()
  group.visible = false
  scene.add(group)
  const blocks = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 1024)
  const glass = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    opacity: 0.19,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    forceSinglePass: true,
  })
  const beams = new T.InstancedMesh(new T.CylinderGeometry(0.31, 1, 1, 24, 1, true), glass, 2)
  for (const mesh of [blocks, beams]) {
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.add(mesh)
  }
  const matrix = new T.Matrix4(),
    tint = new T.Color()
  const tau = Math.PI * 2
  function voxel(x, y, z, w, h, d, color, angle = 0) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    matrix.set(c * w, 0, -s * d, x, 0, h, 0, y, s * w, 0, c * d, z, 0, 0, 0, 1)
    blocks.setMatrixAt(blocks.count, matrix)
    blocks.setColorAt(blocks.count++, tint.set(color))
  }
  const cream = '#fff8e4',
    ink = '#1c133e',
    violet = '#4c3788',
    steel = '#8e8eea',
    coral = '#ff397e',
    ice = '#67fffe'
  function saucer(x, y, z, time, i, locked) {
    const accent = i ? ice : coral
    const light = i ? '#fbd75e' : '#8cfff8'
    const pilot = i ? '#ffb947' : '#a2ff57'
    const bottom = i ? '#e46749' : '#3cd59a'
    // Crossed slabs create stepped silhouettes without hundreds of individual cubes.
    function disk(h, w, t, c) {
      voxel(x, y + h, z, w, t, w * 0.52, c)
      voxel(x, y + h, z, w * 0.52, t, w, c)
      voxel(x, y + h, z, w * 0.81, t, w * 0.81, c)
    }
    disk(-0.74, 2.1, 0.28, locked ? '#9affc2' : accent)
    disk(-0.62, 3.21, 0.32, violet)
    disk(-0.39, 4.52, 0.29, steel)
    disk(-0.15, 5.25, 0.25, ink)
    disk(0.04, 5.36, 0.15, accent)
    disk(0.21, 4.95, 0.21, '#c4c6ff')
    disk(0.43, 4.25, 0.23, steel)
    disk(0.61, 3.5, 0.19, ink)
    disk(1.59, 3.41, 2.06, '#28224f')
    disk(2.63, 3.77, 0.16, light)
    disk(2.8, 3.22, 0.26, violet)
    disk(3.01, 2.32, 0.23, steel)
    disk(3.17, 1.36, 0.11, cream)
    voxel(x, y + 3.5, z, 0.12, 0.66, 0.12, ink)
    voxel(x, y + 3.9, z, 0.36, 0.36, 0.36, Math.sin(time * 8) > 0 ? cream : accent)
    for (let n = 0; n < 16; n++) {
      const a = (n * tau) / 16 + time * 0.65
      const u = Math.cos(a),
        v = Math.sin(a)
      voxel(x + 2.7 * u, y - 0.1, z + 2.7 * v, 0.35, 0.36, 0.66, n % 2 ? ink : violet, a)
      voxel(x + 2.78 * u, y - 0.24, z + 2.78 * v, 0.27, 0.18, 0.42, n % 4 ? light : cream, a)
      voxel(x + 1.53 * u, y - 0.83, z + 1.53 * v, 0.24, 0.14, 0.39, n % 2 ? accent : cream, a)
    }
    // Four portholes keep the animated pilots readable from every street.
    for (let n = 0; n < 4; n++) {
      const a = (n * tau) / 4 + time * 0.24 + i
      const u = Math.cos(a),
        v = Math.sin(a)
      const wave = 0.075 * Math.sin(time * 3 + n)
      const blink = (time + 0.38 * n) % 3.6 < 0.15
      function pane(dx, dy, depth, w, h, d, c) {
        const radial = depth * 1.36
        voxel(
          x + dx * 1.35 * u - radial * v,
          y + dy * 1.35 - 0.16 + wave,
          z + dx * 1.35 * v + radial * u,
          w * 1.35,
          h * 1.35,
          d * 1.36,
          c,
          a,
        )
      }
      pane(0, 1.4, 1.29, 1.53, 1.5, 0.47, ink)
      pane(0, 1.57, 1.47, 1.28, 0.74, 0.57, pilot)
      pane(0, 1.99, 1.45, 0.92, 0.18, 0.54, pilot)
      pane(0, 1.1, 1.48, 0.85, 0.21, 0.52, bottom)
      pane(0, 1.29, 1.77, 0.21, 0.08, 0.04, ink)
      for (const side of [-1, 1]) {
        pane(0.7 * side, 1.63, 1.43, 0.2, 0.29, 0.26, bottom)
        pane(0.31 * side, 1.61, 1.79, 0.29, blink ? 0.065 : 0.42, 0.08, ink)
        if (!blink) pane(0.31 * side - 0.05, 1.71, 1.84, 0.107, 0.11, 0.04, cream)
        pane(0.5 * side, 0.86, 1.76, 0.28, 0.23, 0.31, pilot)
      }
    }
  }

  // A projected pilot emblem distinguishes these rings from the portal pads.
  const badge = [
    '010000010',
    '001000100',
    '011111110',
    '110010011',
    '110010011',
    '011111110',
    '001101100',
  ]
  function field(x, z, height, r, age, time) {
    const active = age >= 5 && age < 8
    const pulse = 0.5 + 0.5 * Math.cos((age - 3) * tau * 2.15)
    const color = active ? '#54ffb9' : pulse > 0.4 ? '#ffe746' : '#ff623f'
    // The outer ring always matches the collision radius. Warning lights
    // change colour without ever losing the outline of the hazard.
    for (let k = 0; k < 32; k++) {
      const a = (k * tau) / 32 + time * 0.35
      const u = Math.cos(a),
        v = Math.sin(a)
      voxel(x + r * u, 0.07, z + r * v, 0.18, 0.075, 0.4, k % 4 ? color : cream, a)
      if (k % 2 === 0) {
        const d = r * (active ? 0.77 : 0.45 + 0.38 * pulse)
        voxel(x + d * u, 0.082, z + d * v, 0.22, 0.065, 0.1, color, a)
        const h = active ? 0.2 : 0.12 + pulse * 0.4
        voxel(x + r * u, 0.095 + h / 2, z + r * v, 0.075, h, 0.075, color, a)
      }
    }
    if (!active) {
      for (let row = 0; row < badge.length; row++)
        for (let col = 0; col < badge[row].length; col++)
          if (badge[row][col] === '1')
            voxel(x + (col - 4) * 0.205, 0.06, z + (row - 3) * 0.205, 0.205, 0.055, 0.205, color)
      return
    }
    matrix.makeScale(r, height, r).setPosition(x, height / 2, z)
    beams.setMatrixAt(beams.count, matrix)
    beams.setColorAt(beams.count++, tint.set('#74ffc5'))
    for (let k = 0; k < 46; k++) {
      const t = (k * 0.618 + age * 0.69) % 1
      const a = k * 2.4 + age * 1.6
      const d = r * (1 - 0.69 * t)
      const size = 0.046 + 0.036 * Math.sin(Math.PI * t)
      voxel(
        x + d * Math.cos(a),
        height * t,
        z + d * Math.sin(a),
        size,
        k % 3 === 0 ? 0.39 : 0.115,
        size,
        k % 3 === 0 ? cream : color,
        a,
      )
    }
    for (let j = 0; j < 2; j++) {
      const t = (age * 0.94 + j / 2) % 1
      const d = r * (1 - 0.69 * t)
      for (let k = 0; k < 16; k++) {
        const a = (k * tau) / 16 - time * 0.7
        voxel(x + d * Math.cos(a), t * height, z + d * Math.sin(a), 0.05, 0.041, d * 0.22, color, a)
      }
    }
  }
  return (time, enabled, events = []) => {
    group.visible = !!enabled && events.length > 0
    if (!group.visible) return
    blocks.count = beams.count = 0
    events.forEach(({ x, z, age, radius }, i) => {
      const active = age >= 5 && age < 8
      const climb =
        age < 3
          ? 0.5 + 0.5 * Math.cos((Math.PI * age) / 3)
          : age > 8
            ? 0.5 - 0.5 * Math.cos(Math.PI * (age - 8))
            : 0
      const y = 10.94 + climb * 8.6 + 0.15 * Math.sin(time * 2.65 + i)
      saucer(x, y, z, time, i, active)
      if (age >= 3 && age < 8) field(x, z, y - 0.74, radius, age, time)
    })
    for (const mesh of [blocks, beams]) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
    }
  }
}
