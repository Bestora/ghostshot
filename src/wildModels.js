// View models are laid out in millimetres. Each moving assembly batches its
// armour and its luminous voxels separately, using the renderer's box factory.
const ink = '#14102e'
const casing = '#3d365c'
const steel = '#8d88ba'
const ivory = '#ecedff'
const amber = '#ffae29'
const hot = '#ff5221'
const pink = '#ff4aaa'
const cyan = '#37fffb'
const tau = Math.PI * 2

export function wildModel(T, make, id, color, accent) {
  const gun = new T.Group()
  const frame = new T.Group()
  frame.scale.setScalar(0.001)
  gun.add(frame)
  const batches = new Map()
  const voxel = new T.Object3D()
  function part(x = 0, y = 0, z = 0) {
    const group = new T.Group()
    group.position.set(x, y, z)
    frame.add(group)
    batches.set(group, [[], []])
    return group
  }
  function box(group, x, y, z, w, h, d, shade, glow = false, rz = 0, rx = 0, ry = 0) {
    voxel.position.set(x, y, z)
    voxel.scale.set(w, h, d)
    voxel.rotation.set(rx, ry, rz)
    voxel.updateMatrix()
    batches.get(group)[Number(glow)].push([voxel.matrix.clone(), new T.Color(shade)])
  }
  const base = part()
  // The sleeve and knuckles carry the local player's colours.
  box(base, 0, -89, 46, 118, 142, 135, ink)
  box(base, 0, -121, 93, 158, 107, 171, accent)
  box(base, 0, -161, 142, 172, 58, 130, color)
  box(base, 0, -211, 210, 156, 66, 245, casing)
  box(base, -67, -107, 70, 32, 61, 108, color)
  box(base, 0, -109, 157, 88, 31, 68, ink)
  box(base, 0, -106, 192, 51, 11, 6, color, true)
  for (const side of [-1, 1]) box(base, side * 60, -107, 154, 19, 28, 54, casing)
  let move

  if (id === 9) {
    // Schwarm: a triangular clutch of independently recoiling honeycomb pods.
    box(base, 0, -54, -85, 188, 87, 326, ink)
    box(base, 0, -51, -163, 221, 78, 193, accent)
    const pods = [
      [-79, 97],
      [79, 97],
      [0, -20],
    ].map(([x, y], i) => {
      const pod = part(x, y)
      // Stacked widths give each cell a stepped hexagonal outline.
      const hex = (z, depth, size, shade, glow = false) => {
        for (const [w, h] of [
          [1, 0.45],
          [0.84, 0.77],
          [0.51, 1],
        ]) {
          box(pod, 0, 0, z, w * size, h * size, depth, shade, glow)
        }
      }
      hex(-113, 345, 143, '#453250')
      hex(-241, 69, 150, ink)
      hex(-192, 22, 148, i === 2 ? color : amber)
      hex(-50, 28, 149, '#ed803c')
      hex(46, 45, 147, ink)
      hex(70, 13, 121, amber)
      hex(78, 9, 94, '#772749')
      hex(85, 10, 66, hot, true)
      hex(92, 9, 43, '#fff479', true)
      box(pod, 0, 75, -111, 27, 9, 90, color, true)
      return pod
    })
    const wings = [-1, 1].map((side) => {
      const wing = part(side * 139, 30, -164)
      box(wing, side * 27, 15, -26, 45, 105, 202, ink, false, -side * 0.36)
      box(wing, side * 34, 38, -19, 25, 62, 196, amber, false, -side * 0.36)
      box(wing, side * 46, 69, -32, 22, 18, 144, color, true)
      return wing
    })
    move = (t, r) => {
      pods.forEach((pod, i) => {
        pod.position.z =
          (i === 2 ? 36 : 0) + Math.sin(t * 5 + (i * tau) / 3) * 4 + 28 * r * Math.sin(r * 5 + i * 1.1)
      })
      wings.forEach((wing, i) => {
        wing.rotation.z = (i * 2 - 1) * (0.13 * Math.sin(t * 8) - 0.4 * r)
      })
    }
  } else if (id === 10) {
    // Prisma: floating shards split white light into a six-colour receiver.
    box(base, 0, -52, -103, 131, 75, 375, ink)
    box(base, 0, -21, -106, 195, 32, 271, '#553caa')
    box(base, 0, -7, -142, 158, 19, 173, ivory)
    for (const side of [-1, 1]) {
      box(base, side * 104, 3, -119, 38, 86, 216, accent, false, -side * 0.55)
      box(base, side * 123, 39, -122, 37, 21, 181, ivory, false, -side * 0.55)
      box(base, side * 133, 48, -139, 15, 12, 126, color, true)
    }
    const spectrum = ['#ff407c', '#ff8434', '#fff056', '#68ff9e', cyan, '#a47aff']
    spectrum.forEach((c, i) => box(base, (i - 2.5) * 22, -22, 115, 18, 49, 12, c, true))
    const crystals = [
      [-106, -76, 0.68, '#b41980', '#ff4eac', '#ffc4ed'],
      [106, -87, 0.74, '#279759', '#83ff83', '#fff890'],
      [0, -179, 1, '#4e42dd', '#47d7ff', '#b8fff6'],
    ].map(([x, z, scale, shadow, main, shine]) => {
      const shard = part(x, 98, z)
      shard.rotation.z = -x * 0.0045
      shard.scale.setScalar(scale)
      for (let i = -4; i <= 4; i++) {
        const w = 104 - Math.abs(i) * 21
        box(shard, 0, i * 26, 0, w, 26, w * 0.76, shadow, true)
        box(shard, -w * 0.16, i * 26, w * 0.39, w * 0.68, 26, 3, main, true)
        box(shard, -w * 0.33, i * 26, w * 0.42, w * 0.2, 26, 4, shine, true)
      }
      box(shard, 10, 54, 30, 12, 38, 5, ivory, true)
      box(shard, 10, 54, 30, 32, 10, 5, ivory, true)
      return shard
    })
    move = (t, r) =>
      crystals.forEach((shard, i) => {
        shard.position.y = (i === 2 ? 115 : 79) + 10 * Math.sin(t * 3 + i * 2) + r * 19
        shard.rotation.y = 0.27 * Math.sin(t * 2 + i) + r * 0.45
      })
  } else if (id === 11) {
    // Säge: an exposed toothed flywheel on a tilted bearing.
    box(base, 0, -77, -101, 151, 84, 345, ink)
    box(base, 0, -71, -192, 186, 60, 173, accent)
    box(base, 0, -55, 74, 134, 90, 93, '#953049')
    const bearing = part(0, 51, -151)
    bearing.rotation.set(-0.31, 0.04, 0)
    const saw = part()
    bearing.add(saw)
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      const radial = (distance, z, w, h, d, c, lit, tilt = 0) =>
        box(saw, -Math.sin(a) * distance, Math.cos(a) * distance, z, w, h, d, c, lit, a + tilt)
      radial(78, 0, 85, 155, 28, ink, false)
      radial(166, 0, 48, 74, 19, hot, true, -0.54)
      radial(178, 10, 28, 49, 9, '#ffec70', true, -0.54)
      radial(135, 17, 74, 38, 16, steel, false)
      radial(112, 29, 60, 13, 10, hot, true)
      if (i % 2 === 0) radial(72, 20, 20, 49, 11, color, true, 0.28)
    }
    box(bearing, 0, 0, 42, 88, 88, 42, casing, false, 0.785)
    box(bearing, 0, 0, 66, 53, 53, 17, amber, false, 0.785)
    box(bearing, 0, 0, 83, 27, 27, 21, ink)
    box(base, 0, -39, 8, 68, 124, 69, ink, false, 0, -0.52)
    box(base, 0, -40, 48, 27, 99, 10, amber, false, 0, -0.52)
    for (let i = -1; i <= 1; i++) box(base, i * 33, -55, 123, 14, 46, 10, amber, true, -0.38)
    move = (t, r) => {
      saw.rotation.z = -t * 3.1 - r * 2.7
      saw.scale.setScalar(1 - 0.48 * r)
      bearing.position.z = -151 - 90 * r
    }
  } else if (id === 12) {
    // Doppelhelix: opposite phases on a common axis above a long rail.
    box(base, 0, -65, -205, 97, 48, 570, ink)
    for (const side of [-1, 1]) {
      box(base, side * 63, -38, -212, 26, 49, 534, steel)
      box(base, side * 62, -27, -202, 32, 12, 477, color, true)
      box(base, side * 72, -29, 36, 39, 99, 151, accent)
      box(base, side * 72, -20, 113, 22, 58, 12, side === 1 ? pink : cyan, true)
    }
    box(base, 0, -38, 61, 124, 97, 83, ink)
    box(base, 0, -28, 111, 85, 40, 18, casing)
    box(base, 0, -27, 126, 60, 13, 12, color, true)
    box(base, 0, 44, -478, 133, 156, 56, ink)
    box(base, 0, 44, -444, 94, 105, 16, accent)
    box(base, 0, 44, -432, 51, 75, 14, ivory, true)
    const coil = part(0, 46, -4)
    for (let i = 0; i < 26; i++) {
      const a = i * 0.39
      for (const side of [-1, 1]) {
        const x = side * 94 * Math.cos(a),
          y = side * 94 * Math.sin(a)
        box(coil, x, y, -i * 17, 41, 41, 32, side === 1 ? '#9d2468' : '#104d9d', false, a)
        box(coil, x, y, -i * 17 + 10, 34, 35, 28, side === 1 ? pink : cyan, true, a)
        if (i % 4 === 0) box(coil, x, y, -i * 17 + 25, 20, 17, 7, ivory, true, a)
      }
      if (i % 4 === 1) box(coil, 0, 0, -i * 17, 168, 12, 12, steel, false, a)
    }
    move = (t, r) => {
      coil.rotation.z = t * 2.8 - r * 2
      coil.position.z = -4 - r * 63
    }
  } else if (id === 13) {
    // Flipper: a pocket-sized arcade table with live paddles and a chrome ball.
    box(base, 0, -49, -102, 259, 59, 376, '#b22952')
    box(base, 0, -15, -108, 209, 23, 350, '#2441a4')
    const paddles = []
    for (const side of [-1, 1]) {
      box(base, side * 121, -8, -94, 32, 62, 401, ivory)
      box(base, side * 121, 26, -100, 21, 11, 373, color, true)
      box(base, side * 131, 36, -257, 52, 111, 97, '#ec3359')
      box(base, side * 131, 103, -257, 60, 26, 99, amber)
      box(base, side * 131, 68, -203, 25, 23, 14, '#fff383', true)
      box(base, side * 60, 5, -178, 45, 20, 45, pink, true, 0, 0, 0.785)
      box(base, side * 60, 19, -178, 24, 11, 24, ivory, true, 0, 0, 0.785)
      for (let j = 0; j < 4; j++)
        box(base, side * 121, 34, -47 * j, 18, 7, 23, j % 2 ? pink : amber, true)
      const bat = part(side * 95, 16, 22)
      box(bat, -side * 38, 0, 0, 97, 30, 31, hot)
      box(bat, -side * 33, 16, 0, 88, 8, 23, amber, true)
      box(bat, 0, 7, 0, 23, 25, 42, ivory)
      paddles.push(bat)
    }
    // A row of three illuminated sevens on the rear score panel.
    box(base, 0, -39, 97, 172, 78, 43, ink)
    for (let j = -1; j <= 1; j++) {
      box(base, j * 44, -57, 122, 37, 6, 9, hot, true)
      box(base, j * 44, -21, 122, 32, 8, 9, amber, true)
      box(base, j * 44 + 4, -37, 122, 9, 38, 9, amber, true, -0.43)
    }
    const ball = part(0, 77, -140)
    for (let j = -3; j <= 3; j++) {
      const size = [112, 106, 88, 55][Math.abs(j)]
      box(
        ball,
        0,
        j * 16,
        0,
        size,
        16,
        size * 0.73,
        j > 1 ? ivory : j > 0 ? '#99c1ff' : j === 0 ? '#433297' : '#19a4bf',
        true,
      )
    }
    box(ball, -19, 22, 44, 24, 21, 8, '#fff', true)
    box(ball, 18, -23, 41, 34, 10, 8, cyan, true)
    move = (t, r) => {
      ball.position.set(48 * Math.sin(5 * t), 74 + Math.abs(Math.cos(t * 5)) * 87, -136 - r * 173)
      ball.rotation.y = t * 0.85
      paddles.forEach(
        (bat, i) => (bat.rotation.z = (i ? -1 : 1) * (0.1 + r * 0.75 + 0.19 * Math.sin(t * 10 + i))),
      )
    }
  } else if (id === 14) {
    // Komet: a cracked ember cradled by a pair of white ceramic heat shields.
    box(base, 0, -73, -93, 235, 105, 327, ink)
    box(base, 0, -65, 51, 198, 85, 80, casing)
    for (const side of [-1, 1]) {
      box(base, side * 137, -13, -125, 56, 166, 299, ink, false, -side * 0.17)
      box(base, side * 156, 10, -97, 44, 123, 224, ivory, false, -side * 0.17)
      box(base, side * 153, 79, -163, 68, 38, 167, accent)
      box(base, side * 153, 101, -163, 44, 12, 121, color, true)
      for (let i = 0; i < 3; i++) box(base, side * 159, 44 - i * 36, 19, 39, 14, 12, hot, true)
    }
    box(base, 0, -59, 101, 171, 47, 37, casing)
    for (let i = -2; i <= 2; i++) box(base, i * 31, -59, 121, 19, 33, 10, i % 2 ? amber : hot, true)
    const flame = part(0, 31, -144)
    for (let i = -4; i <= 4; i++) {
      const height = [218, 168, 143, 190, 126][Math.abs(i)]
      box(flame, i * 23, height * 0.5, 0, 24, height, 59, hot, true)
      box(flame, i * 23, height * 0.4, 33, 24, height * 0.8, 11, amber, true)
    }
    const core = part(0, 43, -125)
    for (let i = 0; i < 3; i++) {
      box(core, 0, 0, 0, 158, 158, 158, '#ff6322', true, i * 0.55, i * 0.36)
    }
    // Staggered rock fragments leave orange fissures across the core.
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      box(
        core,
        89 * Math.cos(a),
        89 * Math.sin(a),
        40,
        54 + (i % 3) * 6,
        60,
        132,
        i % 2 ? ink : '#5d2739',
        false,
        a,
        0.18,
      )
    }
    box(core, 0, 0, 110, 86, 86, 18, '#ffc125', true, 0.785)
    box(core, 0, 0, 124, 48, 48, 15, '#fff5b1', true, 0.785)
    move = (t, r) => {
      core.rotation.z = t * 0.79
      core.scale.setScalar(0.96 + 0.044 * Math.sin(t * 7) - 0.46 * r)
      flame.scale.y = 0.94 + 0.085 * Math.sin(14 * t) - 0.22 * r
      flame.rotation.z = 0.12 * Math.sin(5 * t)
    }
  } else if (id === 15) {
    // A squeaky puffer on a diving bell. The whole fish deflates on recoil.
    const fish = part(0, 49, -96)
    box(base, 0, -49, -88, 173, 58, 286, ink)
    box(base, 0, -22, -76, 200, 20, 190, color, true)
    for (let i = -3; i <= 3; i++) {
      const size = [262, 250, 210, 135][Math.abs(i)]
      box(fish, 0, i * 35, 0, size, 35, size * 0.9, i < -1 ? '#fff5cd' : i > 1 ? '#ff9637' : '#ffd353')
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      box(fish, Math.sin(a) * 139, Math.cos(a) * 139, -16, 28, 76, 26, '#ff912a', false, -a)
      box(fish, Math.sin(a) * 173, Math.cos(a) * 173, -16, 19, 23, 20, '#fff697', true, -a)
    }
    for (const k of [-1, 1]) {
      box(fish, k * 128, -15, 14, 92, 42, 99, '#f77d27', false, k * 0.41)
      box(fish, k * 68, 35, 111, 63, 76, 39, '#45202b')
      box(fish, k * 68, 37, 120, 54, 64, 35, '#ffffe8', true)
      box(fish, k * 60, 40, 142, 27, 42, 9, '#301238', true)
      box(fish, k * 60 - 6, 50, 148, 11, 14, 4, ivory, true)
      box(fish, k * 84, -17, 115, 31, 15, 12, '#ff8268', true)
      box(fish, k * 55, -70, 93, 26, 12, 33, '#f8b65b')
      box(fish, k * 35, 94, 83, 26, 18, 16, '#eb7037')
    }
    box(fish, 0, -20, 124, 59, 48, 31, '#ff7966')
    box(fish, 0, -20, 145, 35, 29, 25, '#fe9a6f', true)
    box(fish, 0, -19, 159, 18, 16, 6, '#392139')
    box(fish, 0, 18, -175, 137, 123, 95, '#fb8125', false, 0, 0, 0.33)
    move = (t, r) => {
      fish.scale.setScalar(1 + Math.sin(t * 3) * 0.035 - 0.33 * r)
      fish.rotation.set(r * 0.29, 0.14 * Math.sin(t * 1.6), 0.11 * Math.sin(t * 3.4))
    }
  } else if (id === 16) {
    // A striped cinema carton. The loose kernels hop inside the opening.
    const red = '#e63849',
      butter = '#ffca55'
    for (let i = 0; i < 5; i++) {
      const w = 194 + i * 11
      box(base, 0, -60 + i * 38, -90, w, 39, w, red)
      for (let j = -1; j <= 1; j++) {
        box(base, j * w * 0.31, -60 + i * 38, -90 + w / 2, w * 0.16, 38, 5, '#fffbe6')
        for (const k of [-1, 1])
          box(base, (k * w) / 2, -60 + i * 38, -90 + j * w * 0.31, 5, 38, w * 0.16, '#fffbe6')
      }
    }
    box(base, 0, 108, -90, 260, 28, 260, '#fff7dd')
    box(base, 0, 128, -90, 252, 16, 252, red)
    box(base, 0, 22, 44, 124, 92, 22, '#71123d')
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      box(base, -Math.sin(a) * 19, 22 + Math.cos(a) * 19, 61, 23, 42, 8, butter, true, a)
    }
    box(base, 0, -59, 20, 121, 13, 9, color, true)
    // Stagger the kernels in four batches so the carton is cheap in split-screen.
    const pops = Array.from({ length: 4 }, () => part())
    for (let i = 0; i < 16; i++) {
      const row = Math.floor(i / 4)
      const x = ((i % 4) - 1.5) * 56,
        y = 133 + 17 * Math.cos(i * 1.4),
        z = row * 51 - 164
      const kernel = pops[(i + row) % 4]
      box(kernel, x, y, z, 57, 51, 54, butter, false, i * 2.36)
      box(kernel, x + 11, y + 12, z + 4, 48, 43, 57, '#fff6b8', false, i)
      box(kernel, x - 9, y + 16, z + 5, 34, 41, 55, '#fffde6', false, -i)
    }
    move = (t, r) =>
      pops.forEach((v, i) => {
        v.position.y = Math.max(0, Math.sin(t * 6 + i * 1.55)) ** 8 * 48 + (i % 3) * r * 35
        v.rotation.z = Math.sin(t * 4 + i) * 0.06
      })
  } else if (id === 17) {
    const green = '#64da65',
      lime = '#c8ff6a'
    // The tongue unrolls over the lower jaw with each leap.
    box(base, 0, -40, -86, 198, 70, 287, '#30935d')
    box(base, 0, -63, -63, 187, 42, 245, lime)
    const head = part(0, 43, -88)
    box(head, 0, 0, 0, 267, 122, 230, green)
    box(head, 0, 42, -7, 221, 68, 186, green)
    box(head, 0, -27, 74, 236, 63, 105, lime)
    box(head, 0, -14, 130, 165, 25, 11, '#1b2439')
    box(head, 0, -29, 135, 90, 25, 12, '#591940')
    for (const k of [-1, 1]) {
      box(head, k * 78, 81, 39, 89, 99, 125, '#3cc966')
      box(head, k * 78, 91, 93, 81, 78, 56, '#ffffde', true)
      box(head, k * 70, 87, 126, 40, 54, 17, ink)
      box(head, k * 70 - 9, 102, 137, 12, 13, 6, '#fff', true)
      box(head, k * 112, 7, 115, 28, 18, 13, '#ff9086', true)
      box(head, k * 19, 27, 117, 11, 8, 7, '#336637')
      box(head, k * 84, -44, -96, 62, 69, 223, '#25ab66', false, k * 0.45, -0.32)
      box(head, k * 119, -41, -10, 49, 52, 160, '#349f73', false, -k * 0.38, 0.44)
      for (let i = 0; i < 3; i++)
        box(head, k * (93 + 23 * i), -62, 82, 20, 28, 57, lime, false, 0, 0, k * (i - 1) * 0.33)
    }
    const tongue = part(0, -1, 50)
    box(tongue, 0, 0, 0, 44, 33, 57, '#ff449c')
    box(tongue, -8, 0, 28, 12, 26, 6, '#ff9bb9', true)
    box(base, 0, -60, 73, 114, 14, 13, color, true)
    move = (t, r) => {
      const y = 43 + Math.sin(t * 5) * 6 + 42 * r
      head.position.y = y
      tongue.position.y = y - 44 - 44 * r
      tongue.scale.y = 1 + 3.1 * r
    }
  } else if (id === 18) {
    // A waffle cone, three flavours, a cherry and a little paper parasol.
    for (let i = 0; i < 6; i++) {
      const w = 105 + i * 14
      box(base, 0, -62 + 16 * i, -35, w, 17, w, '#cd7943')
      for (let j = -2; j <= 2; j++) {
        const x = (j + (i % 2) * 0.35) * w * 0.19
        box(base, x, -62 + 16 * i, -35 + w / 2, 14, 13, 8, '#ffc177', false, 0.57)
      }
    }
    box(base, 0, 27, -35, 195, 22, 190, color)
    const scoops = ['#78ebba', '#ffe9bd', '#ff8cc2'].map((shade, i) => {
      const scoop = part((i - 1) * 43, 72 + i * 51, -53 - i * 67)
      const w = 172 - i * 14
      for (let j = -2; j <= 2; j++) {
        const d = w * (1 - 0.094 * j * j)
        box(scoop, 0, j * 26, 0, d, 27, d, shade)
      }
      for (let j = -2; j <= 2; j++) {
        const y = Math.sin(j * 4 + i * 2) * 22
        box(
          scoop,
          j * 19,
          y,
          w * 0.5,
          18,
          9,
          7,
          [hot, '#754432', pink, cyan, ivory][j + 2],
          true,
          0.6 * j + i,
        )
      }
      if (i === 2) {
        box(scoop, -7, 78, 38, 51, 53, 48, '#ec2459')
        box(scoop, -19, 86, 63, 15, 11, 9, '#ff8095', true)
        box(scoop, 4, 121, 38, 10, 57, 10, '#4e7832', false, -0.37)
      }
      return scoop
    })
    box(base, -97, 109, -179, 11, 238, 11, '#f8d48c', false, 0.34)
    for (let i = -2; i <= 2; i++)
      box(
        base,
        -136 + i * 30,
        223 - Math.abs(i) * 10,
        -179,
        31,
        18,
        110,
        i % 2 ? color : '#fffbed',
        false,
        -i * 0.17,
      )
    move = (t, r) =>
      scoops.forEach((v, i) => {
        v.position.y = 72 + i * 51 + 6 * Math.sin(t * 3 + i) - 24 * r
        v.rotation.z = 0.1 * Math.sin(t * 4 + i) + r * 0.35
        v.scale.setScalar(1 - r * (0.2 + i * 0.14))
      })
  } else if (id === 19) {
    // Spring-loaded plunger with a pressure gauge and bouncing rubber lip.
    box(base, 0, -30, -70, 132, 98, 303, ink)
    box(base, 0, -12, -82, 102, 78, 302, accent)
    box(base, 0, 22, -105, 86, 21, 294, color, true)
    const plunger = part(0, 37, -48)
    box(plunger, 0, 0, -115, 53, 53, 363, '#e6a065')
    for (let j = 0; j < 8; j++) {
      box(plunger, 0, 0, -11 - j * 26, 77, 77, 12, j === 0 ? color : steel, false, 0.78)
    }
    for (let j = 0; j < 5; j++) {
      const w = 106 + j * 54
      box(plunger, 0, 0, -219 - j * 34, w, w * 0.81, 37, j === 4 ? '#892542' : '#ed3a4b')
      box(plunger, 0, 0, -219 - j * 34, w * 0.78, w, 37, j === 4 ? '#892542' : '#ed3a4b')
      if (j !== 4) box(plunger, -w * 0.22, w * 0.39, -198 - j * 34, 38, 18, 13, '#ff8173', true)
    }
    box(base, 0, 12, 99, 131, 129, 45, casing)
    box(base, 0, 12, 124, 107, 105, 14, '#fff8df', true)
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.44
      box(
        base,
        -Math.sin(a) * 43,
        12 + Math.cos(a) * 43,
        135,
        8,
        15,
        6,
        i < -1 ? '#ec2f42' : ink,
        false,
        a,
      )
    }
    const dial = part(0, 9, 141)
    box(dial, 0, 16, 0, 9, 47, 10, '#ed3155')
    box(dial, 0, 0, 6, 16, 15, 10, ink)
    move = (t, r) => {
      dial.rotation.z = 0.9 + Math.sin(t * 5) * 0.11 - 2 * r
      plunger.position.z = -48 + 128 * r
      plunger.scale.y = 1 + 0.2 * r
    }
  }
  const samples = []
  for (const [group, layers] of batches) {
    layers.forEach((layer, lit) => {
      if (!layer.length) return
      if (!samples[lit]) {
        const sample = make(gun, 0, 0, 0, 1, 1, 1, 0xffffff, !!lit)
        gun.remove(sample)
        samples[lit] = sample
      }
      const { geometry, material } = samples[lit]
      const mesh = new T.InstancedMesh(geometry, material, layer.length)
      layer.forEach(([matrix, shade], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, shade)
      })
      group.add(mesh)
    })
  }
  gun.userData.wildId = id
  gun.userData.move = move
  return gun
}

export function animateWild(gun, id, time, recoil) {
  if (gun.userData.wildId === id) gun.userData.move?.(time, recoil)
}
