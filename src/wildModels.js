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
