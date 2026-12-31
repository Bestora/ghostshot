// The rig is a transform tree only. All skin, teeth, wings and shockwave pixels
// share one instanced draw, using the supplied clock for live and replay views.
export function dinosaurs(T, scene) {
  const rig = new T.Object3D()
  const pieces = []
  function joint(parent, x, y, z) {
    const node = new T.Object3D()
    node.position.set(x, y, z)
    parent.add(node)
    return node
  }
  function block(node, x, y, z, w, h, d, shade) {
    pieces.push({ node, local: new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z), shade })
  }
  const dark = '#121631',
    jade = '#19b98d',
    lime = '#87ec5b',
    green = '#147968',
    yellow = '#ffe166',
    enamel = '#fff6d5',
    red = '#fc4c62',
    pink = '#ff8da0'
  const rex = joint(rig, 0, 0, -28)
  const chest = joint(rex, 0, 8, 0)
  const head = joint(chest, 0, 5, 3.8)
  const jaw = joint(head, 0, -0.8, 1.3)
  const tail = joint(chest, 0, 0.4, -1)
  const legs = [],
    arms = []
  // Weight-bearing hips, ridged trunk and tapering tail.
  block(chest, 0, 0.35, 0, 6, 6.8, 5.45, green)
  block(chest, 0, 1.6, 1.35, 5.72, 6.84, 5.8, jade)
  block(chest, 0, 3.7, 2.1, 4.96, 5.6, 5.3, jade)
  block(chest, 0, 1.47, 4, 3.82, 5.5, 1.06, lime)
  for (let n = 0; n < 5; n++)
    block(chest, 0, -0.54 + n * 0.89, 4.59, 3.61 - n * 0.13, 0.68, 0.26, '#e1f06c')
  for (let n = 0; n < 8; n++) {
    const width = 3.8 - n * 0.43
    block(tail, 1 + n * 1.41, -0.38 * n, -n * 0.74, width + 1, width, width, n % 2 ? jade : green)
    block(tail, 1 + n * 1.41, width / 2 - 0.38 * n, -n * 0.74, 0.72, 1.15, 0.88, '#ff9941')
  }
  // The head faces positive Z. Both upper and lower teeth stay attached to
  // their own jaw while it opens for the warning roar.
  block(head, 0, 1.26, 0.55, 7.58, 5.54, 5.21, green)
  block(head, 0, 1.67, 1.23, 7.26, 4.82, 5.06, jade)
  block(head, 0, 3.78, 1.22, 5.5, 1.54, 4.46, jade)
  block(head, 0, 0.58, 4.18, 5.14, 2.78, 4.86, jade)
  block(head, 0, 0.36, 5.97, 5.71, 2.23, 2.6, lime)
  block(head, 0, -0.54, 4.83, 5.91, 0.54, 4.96, green)
  block(head, 0, -0.83, 4.08, 5.33, 0.25, 5.98, '#71204a')
  block(head, 0, -2.14, 1.58, 4.51, 2.73, 1.16, '#4e1644')
  for (let i = 0; i < 4; i++)
    block(head, 0, 5.16 - i * 0.46, 2.91 - i * 1.13, 1.21, 2.06, 1.16, i % 2 ? red : '#ff9c40')
  block(jaw, 0, -1.34, 2.81, 5.34, 0.94, 5.8, '#9bde62')
  block(jaw, 0, -1.84, 2.46, 4.41, 0.4, 4.7, yellow)
  block(jaw, 0, -0.81, 2.83, 5.14, 0.36, 5.58, '#b52e5e')
  block(jaw, 0, -0.51, 3.01, 2.83, 0.42, 3.68, red)
  block(jaw, 0, -0.34, 4.17, 2.54, 0.21, 1.28, pink)
  for (const k of [-1, 1]) {
    const eye = joint(head, k * 0.41, 0.81, 0.41)
    block(eye, k * 2.52, 2.28, 3.66, 2.35, 2.51, 0.64, green)
    block(eye, k * 2.53, 2.29, 3.96, 1.85, 1.87, 0.67, dark)
    block(eye, k * 2.55, 2.34, 4.26, 1.46, 1.44, 0.37, yellow)
    block(eye, k * 2.4, 2.32, 4.49, 0.51, 1.44, 0.15, dark)
    block(eye, k * 2.65, 2.69, 4.6, 0.38, 0.38, 0.1, enamel)
    block(eye, k * 2.16, 3.12, 4.38, 1.4, 0.51, 0.76, green)
    block(eye, k * 3.18, 3.54, 4.34, 1.25, 0.58, 0.7, green)
    block(head, k * 1.73, 0.91, 7.29, 0.89, 0.54, 0.27, dark)
    block(head, k * 3.6, 0.5, 1.46, 0.69, 1.61, 2.63, jade)
    for (let i = 0; i < 3; i++) block(head, k * 3.84, 0.38, 1.2 + i * 0.61, 0.32, 0.61, 0.32, lime)
    for (let j = 0; j < 4; j++) {
      block(head, k * 2.54, -1.17, 2.68 + j, 0.51, j === 3 ? 1.13 : 0.77, 0.57, enamel)
      block(jaw, k * 2.22, -0.37, 1.34 + j, 0.46, 0.74, 0.54, enamel)
    }
    const leg = joint(rex, k * 2.11, 4.9, 0)
    legs.push(leg)
    block(leg, 0, 0.91, 0, 3.2, 5.07, 3.81, jade)
    block(leg, 0, -2.1, 0.11, 2.01, 3.79, 2.49, green)
    block(leg, 0, -4.18, 0.87, 2.63, 1.38, 3.3, jade)
    for (const j of [-1, 0, 1]) block(leg, j * 0.89, -4.41, 2.86, 0.68, 0.79, 1.46, enamel)
    const arm = joint(chest, k * 2.95, 1.33, 2.94)
    arms.push(arm)
    block(arm, k * 0.36, -0.97, 0.46, 1.16, 2.91, 1.45, green)
    block(arm, k * 0.33, -2.11, 1.53, 1.08, 1.17, 2.75, jade)
    for (const j of [-1, 1]) block(arm, k * 0.33 + j * 0.39, -2.36, 3.11, 0.41, 1.17, 0.77, enamel)
  }
  for (let j = -2; j <= 2; j++) {
    block(head, j * 1.04, -1.23, 6.89, 0.64, Math.abs(j) === 2 ? 1.51 : 0.83, 0.56, enamel)
    block(jaw, j * 0.94, -0.43, 5.37, 0.46, 0.75, 0.49, enamel)
  }

  // Banking pterosaurs. Each wing has a shoulder and a lagging wrist.
  const flyers = []
  for (let n = 0; n < 2; n++) {
    const bird = joint(rig, 0, 0, 0)
    const color = n ? '#fc4e91' : '#ff623f',
      membrane = n ? '#8734c7' : '#ce2e6a'
    const wings = []
    block(bird, 0, 0, 0, 0.89, 0.77, 2.98, color)
    block(bird, 0, 0.18, 1.57, 0.6, 0.77, 1.45, color)
    block(bird, 0, 0.74, 2.17, 0.89, 0.83, 1.43, color)
    block(bird, 0, 1.2, 1.66, 0.52, 0.67, 1.24, color)
    block(bird, 0, 1.53, 1.1, 0.33, 0.32, 1.08, color)
    block(bird, 0, 0.62, 3.09, 0.73, 0.45, 1.69, yellow)
    block(bird, 0, 0.63, 4.13, 0.37, 0.28, 0.67, '#ffc540')
    block(bird, 0, 0.93, 2.34, 0.97, 0.3, 0.38, dark)
    for (const k of [-1, 1]) {
      const arm = joint(bird, k * 0.36, 0.09, 0.38)
      const wing = joint(arm, k * 2.23, 0, 0.44)
      wings.push({ k, arm, wing })
      block(arm, k * 1.18, 0, 0.22, 2.49, 0.42, 0.71, color)
      block(arm, k * 0.95, -0.09, -0.91, 1.99, 0.23, 1.89, membrane)
      block(arm, k * 2, -0.07, -0.44, 0.73, 0.22, 1.31, membrane)
      for (let j = 0; j < 5; j++) {
        block(wing, k * (0.36 + j * 0.74), 0, -j * 0.42, 0.89, 0.32, 0.72, color)
        block(wing, k * (0.36 + j * 0.74), -0.06, -0.91 - j * 0.27, 0.84, 0.18, 1.68 - j * 0.27, membrane)
      }
      block(bird, k * 0.33, -0.12, -1.75, 0.28, 0.26, 1.22, yellow)
    }
    bird.scale.setScalar(n ? 0.65 : 0.92)
    flyers.push({ bird, wings })
  }

  const geo = new T.BoxGeometry()
  const shade = []
  for (const light of [0.82, 0.68, 1, 0.62, 1, 0.71])
    for (let i = 0; i < 4; i++) shade.push(light, light, light)
  geo.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  const mesh = new T.InstancedMesh(
    geo,
    new T.MeshBasicMaterial({ vertexColors: true }),
    pieces.length + 512,
  )
  mesh.visible = false
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const tint = new T.Color(),
    matrix = new T.Matrix4(),
    spark = new T.Object3D()
  pieces.forEach(({ shade }, i) => mesh.setColorAt(i, tint.set(shade)))
  scene.add(mesh)

  function wave({ x, z, radius, age }) {
    if (!(radius > 0)) return
    const n = Math.max(26, Math.round(radius * 4))
    const segment = (2 * Math.PI * radius) / n
    for (let j = 0; j < n; j++) {
      const a = (2 * Math.PI * j) / n
      const dx = Math.cos(a),
        dz = Math.sin(a)
      const u = x + dx * radius,
        v = z + dz * radius
      if (Math.abs(u) > 26.2 || Math.abs(v) > 26.2) continue
      spark.position.set(u, 0.085, v)
      spark.rotation.y = -a
      spark.scale.set(0.24, 0.098, segment * 0.96)
      spark.updateMatrix()
      mesh.setMatrixAt(mesh.count, spark.matrix)
      mesh.setColorAt(mesh.count++, tint.set(j % 3 === 0 ? enamel : '#ffae37'))
      const t = (j * 0.618 + age * 2.4) % 1
      const size = 0.22 * (1 - t) + 0.025
      spark.position.set(u - dx * t * 1.2, 0.13 + 0.85 * Math.sin(t * Math.PI), v - dz * t * 1.2)
      spark.scale.setScalar(size)
      spark.updateMatrix()
      mesh.setMatrixAt(mesh.count, spark.matrix)
      mesh.setColorAt(mesh.count++, tint.set(j % 2 ? '#ff7b32' : '#ffd875'))
    }
    mesh.instanceColor.needsUpdate = true
  }
  return (time, enabled, events = []) => {
    mesh.visible = !!enabled
    if (!enabled) return
    const age = events[0]?.age ?? 10
    const roar = Math.max(0, Math.min(1, age * 3, (2.25 - age) * 1.5))
    const impact = Math.exp(-Math.abs(age - 1.5) * 7.5)
    const lift = Math.max(0, Math.min(1, (age - 0.48) * 1.5, (1.5 - age) * 5))
    chest.position.y = 8 + 0.25 * Math.sin(time * 2.3) + lift - impact * 1.45
    head.rotation.set(
      0.22 - 0.205 * roar + impact * 0.32,
      0.35 * Math.sin(time * 1.32),
      0.036 * Math.sin(time * 2.09),
    )
    jaw.rotation.x = 0.22 + 0.055 * Math.sin(time * 3.8) + 0.39 * roar
    tail.rotation.y = 0.27 * Math.sin(time * 1.64)
    const stride = Math.max(0, Math.min(1, (age - 0.69) * 2, (2.49 - age) * 1.6))
    const withdraw = Math.max(0, Math.sin(Math.min(1, Math.max(0, age - 1.76)) * Math.PI))
    legs[0].position.set(-2.11 + 2.11 * stride, 4.9 + (lift + withdraw) * 5.11, stride * 2.04)
    arms.forEach((arm, i) => (arm.rotation.x = 0.18 * Math.sin(time * 2.4 + i) - roar * 0.6))
    flyers.forEach(({ bird, wings }, i) => {
      const a = time * 0.53 + i * 2.64
      bird.position.set(
        13 * Math.sin(a),
        15 + i * 2.68 + 1.53 * Math.sin(time * 0.96 + i),
        8.8 * Math.cos(a) + 2,
      )
      bird.rotation.set(
        0.09 * Math.cos(time * 0.96 + i),
        Math.atan2(13 * Math.cos(a), -8.8 * Math.sin(a)),
        0.26 * Math.sin(a),
      )
      for (const { k, arm, wing } of wings) {
        const beat = time * 4.95 + i
        arm.rotation.z = k * (0.45 * Math.sin(beat) + 0.14)
        wing.rotation.z = k * (0.36 * Math.sin(beat - 0.91) - 0.15)
      }
    })
    rig.updateMatrixWorld(true)
    pieces.forEach(({ node, local }, i) =>
      mesh.setMatrixAt(i, matrix.multiplyMatrices(node.matrixWorld, local)),
    )
    mesh.count = pieces.length
    events.forEach(wave)
    mesh.instanceMatrix.needsUpdate = true
  }
}
