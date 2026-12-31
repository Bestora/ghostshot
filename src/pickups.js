export const bonuses = [
  {
    id: 'turbo',
    name: 'TURBO',
    color: '#61ff9d',
    symbol: ['0001100', '0011100', '0111000', '1111111', '0001110', '0011100', '0011000'],
  },
  {
    id: 'shield',
    name: 'SCHILD',
    color: '#49e7ff',
    symbol: ['0111110', '1111111', '1100011', '1100011', '0110110', '0011100', '0001000'],
  },
  {
    id: 'rapid',
    name: 'SCHNELLFEUER',
    color: '#ffbb4a',
    symbol: ['0010100', '0110110', '1100011', '0010100', '0110110', '1100011', '1000001'],
  },
]
export function stock(s, free) {
  const coords = [
    [-7, 7],
    [1, 1],
    [9, -4],
    [14, 11],
    [-8, -10],
    [-14, 1],
    [3, 15],
    [3, -16],
    [-16, -16],
  ]
  s.pickups = coords
    .map(([x, z], i) => {
      for (let d = 0; d <= 8; d++)
        for (let a = 0; a < 8; a++) {
          const u = x + Math.round(d * Math.cos((a * Math.PI) / 4)),
            v = z + Math.round(d * Math.sin((a * Math.PI) / 4))
          if (Math.abs(u) < 19 && Math.abs(v) < 19 && free(u, v))
            return { x: u, z: v, kind: i % 3, available: 0 }
        }
    })
    .filter(Boolean)
}
export function collect(s, p, sound) {
  for (const item of s.pickups) {
    if (p.y > 1.8 || item.available > s.time || Math.hypot(p.x - item.x, p.z - item.z) > 1.15) continue
    const bonus = bonuses[item.kind]
    item.available = s.time + 17
    p[bonus.id] = s.time + (bonus.id === 'shield' ? 14 : 8)
    p.pickup = bonus.name
    p.got = s.time
    sound('join')
  }
}
export function pickupModels(T, scene, items) {
  // Pack the extruded pixel symbols into one instanced mesh per pickup.
  const geometry = new T.BoxGeometry()
  const transform = new T.Matrix4()
  return items.map(({ kind, x, z }) => {
    const { color, symbol } = bonuses[kind]
    const cubes = symbol
      .join('')
      .split('')
      .filter((k) => k === '1')
    const mesh = new T.InstancedMesh(geometry, new T.MeshBasicMaterial({ color }), cubes.length)
    let id = 0
    symbol.forEach((row, i) =>
      Array.from(row).forEach((v, j) => {
        if (v === '1')
          mesh.setMatrixAt(
            id++,
            transform.makeScale(0.148, 0.148, 0.19).setPosition((j - 3) * 0.14, (3 - i) * 0.14, 0),
          )
      }),
    )
    mesh.scale.setScalar(0.68)
    mesh.position.set(x, 1, z)
    scene.add(mesh)
    const ring = new T.Mesh(
      new T.RingGeometry(0.69, 0.78, 16),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    )
    ring.position.set(x, 0.023, z)
    ring.rotation.x = -Math.PI / 2
    scene.add(ring)
    return { mesh, ring }
  })
}
