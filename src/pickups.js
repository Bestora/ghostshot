import { layouts } from './layouts/index.js'
import { fit, halfSize } from './world.js'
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
  {
    id: 'echoCharge',
    name: 'ECHO GELADEN',
    color: '#e87bff',
    symbol: ['0000000', '0011100', '0100010', '1001001', '0100010', '0011100', '0000000'],
    charge: true,
  },
]
export function available(s, item) {
  return item.available <= s.time && (!bonuses[item.kind].charge || s.visibility === 1)
}
// The last three items in each district sit on bridge decks or tunnel roofs.
const outerRoutes = [
  [
    [-9, 20],
    [20, -10],
    [-20, 0],
    [1, -21],
    [18, 17],
    [-20, -18],
    [-13.5, 20, 3.6],
    [20, -14, 3.6],
    [-8, 5, 2.4],
  ],
  [
    [-20, -2],
    [13, 20],
    [20, 1],
    [1, -20],
    [-15, 21],
    [20, -20],
    [-20, 2, 3.6],
    [17, 20, 3.6],
    [10, 3.1, 3.8],
  ],
]
export function stock(s, free, previous = []) {
  const coords = layouts[s.activeArena]?.items ?? [
    [-7, 7],
    [1, 1],
    [9, -4],
    [14, 11],
    [-8, -10],
    [-14, 1],
    [3, 15],
    [3, -16],
    [-16, -16],
    ...outerRoutes[s.activeArena || 0],
    ...(s.activeArena
      ? [
          [-11, -7],
          [12, -9],
          [0, 9],
        ]
      : [
          [-5, -5],
          [12, 4],
          [-3, 10],
        ]),
  ]
  s.pickups = coords
    .map(([x, z, y = 0], i) => {
      for (let d = 0; d <= 8; d++)
        for (let a = 0; a < 8; a++) {
          const u = x + Math.round(d * Math.cos((a * Math.PI) / 4)),
            v = z + Math.round(d * Math.sin((a * Math.PI) / 4))
          if (Math.max(Math.abs(u), Math.abs(v)) > halfSize - 1) continue
          if (y === 0 ? free(u, v) : fit(u, v, y) && !fit(u, v, y - 0.05))
            return {
              x: u,
              y,
              z: v,
              kind: i >= coords.length - 3 ? 3 : i % 3,
              available: previous[i]?.available ?? 0,
            }
        }
    })
    .filter(Boolean)
}
export function collect(s, p, sound) {
  for (const item of s.pickups) {
    if (
      p.y < item.y - 0.25 ||
      p.y > item.y + 1.8 ||
      !available(s, item) ||
      Math.hypot(p.x - item.x, p.z - item.z) > 1.15
    )
      continue
    const bonus = bonuses[item.kind]
    if (bonus.charge && p.echoCharge) continue
    item.available = s.time + 17
    if (bonus.charge) p.echoCharge = true
    else p[bonus.id] = s.time + (bonus.id === 'shield' ? 14 : 8)
    p.pickup = bonus.name
    p.got = s.time
    sound('join')
  }
}
export function pickupModels(T, scene, items) {
  // Pack the extruded pixel symbols into one instanced mesh per pickup.
  const geometry = new T.BoxGeometry()
  const transform = new T.Matrix4()
  return items.map(({ kind, x, y, z }) => {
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
    mesh.position.set(x, y + 1, z)
    scene.add(mesh)
    const ring = new T.Mesh(
      new T.RingGeometry(0.69, 0.78, 16),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    )
    ring.position.set(x, y + 0.03, z)
    ring.rotation.x = -Math.PI / 2
    scene.add(ring)
    return { mesh, ring }
  })
}
