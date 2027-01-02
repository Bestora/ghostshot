import { layouts, underwater } from './layouts/index.js'
import { solids, fit } from './world.js'

// Each line crosses a street with clear space above and beneath its deck.
const lines = [
  [
    [-23, -3, -23, 6],
    [1, -23, 10, -23],
    [8, 10, 16, 10],
    [1, 1, 1, 6],
  ],
  [
    [-1, -5, -1, 8],
    [-11, -10, -3, -10],
    [13, -19, 23, -19],
    [-10, 9, -10, 15],
  ],
]
export const paths = (id) => layouts[id]?.rides ?? lines[id]
const height = 2.06
function offset(i, time) {
  return 0.5 - 0.5 * Math.cos(time * 0.91 + i * 1.7)
}
function position(arena, i, time) {
  const [x, z, endX, endZ] = paths(arena)[i]
  const f = offset(i, time)
  return [x + (endX - x) * f, z + (endZ - z) * f]
}

export function installMovers(s) {
  s.movers = paths(s.activeArena).map((_, i) => {
    const [x, z] = position(s.activeArena, i, s.time)
    const deck = [x, z, 2.4, 2.4, height, height - 0.22, 'shuttle']
    solids.push(deck)
    return deck
  })
}
export function moveDecks(s) {
  if (!s.movers) return
  const water = underwater(s.activeArena)
  const bodies = water && s.horde ? [...s.players, ...s.horde.enemies] : s.players
  s.movers.forEach((deck, i) => {
    const [x, z] = position(s.activeArena, i, s.time)
    const [oldX, oldZ] = deck
    const aboard = (p, x, z) => Math.abs(p.x - x) < 1.54 && Math.abs(p.z - z) < 1.54
    deck[0] = x
    deck[1] = z
    for (const p of bodies) {
      if (p.dead) continue
      if (p.grounded && Math.abs(p.y - height) < 0.001 && aboard(p, oldX, oldZ)) {
        const tx = p.x + x - oldX,
          tz = p.z + z - oldZ
        if (fit(tx, tz, p.y)) {
          p.x = tx
          p.z = tz
        }
      } else if (p.y < height - 0.001 && p.y + 1.68 > deck[5] && aboard(p, x, z)) {
        // Let submerged swimmers (including stunned enemies) glide past a shell.
        // Pushing sideways instead can trap them against a canyon wall.
        if (water) {
          const below = deck[5] - 1.68
          p.y = p.y - below < height - p.y ? below : height
          if ('vy' in p) {
            p.vy = 0
            p.grounded = p.y === height
          }
          continue
        }
        // A passing edge cannot trap a jumping player inside its collision slab.
        if (p.y > height - 0.25 && p.vy <= 0) {
          p.y = height
          p.vy = 0
          p.grounded = true
        } else if (x !== oldX) p.x = x + Math.sign(x - oldX) * 1.541
        else p.z = z + Math.sign(z - oldZ) * 1.541
      }
    }
  })
}

// A map may bring its own model. Its top must sit at the model's origin.
export function deckModels(T, scene, arena, model) {
  const blocks = []
  const gold = '#ffcb48',
    ink = '#211639',
    cyan = '#5cfbff'
  blocks.push(
    [0, -0.116, 0, 2.4, 0.2, 2.4, ink],
    [0, -0.055, 0, 2.42, 0.065, 2.42, arena ? gold : cyan],
    [0, -0.014, 0, 2.31, 0.027, 2.31, '#69508a'],
  )
  for (const side of [-1, 1]) {
    blocks.push([0, 0.007, side, 2.2, 0.018, 0.1, gold], [side, 0.007, 0, 0.1, 0.018, 2.2, gold])
    for (const j of [-1, 1]) blocks.push([side * 0.94, -0.23, j * 0.94, 0.34, 0.12, 0.34, cyan])
  }
  for (let i = -1; i <= 1; i++) blocks.push([i * 0.41, 0.012, 0, 0.24, 0.02, 1.3, ink])
  const meshes = paths(arena).map(() => {
    if (model) {
      const own = model()
      scene.add(own)
      return own
    }
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), blocks.length)
    const m = new T.Matrix4(),
      tint = new T.Color()
    blocks.forEach(([a, b, c, w, h, d, col], i) => {
      mesh.setMatrixAt(i, m.makeScale(w, h, d).setPosition(a, b, c))
      mesh.setColorAt(i, tint.set(col))
    })
    scene.add(mesh)
    return mesh
  })
  return (time) =>
    meshes.forEach((mesh, i) => {
      const [x, z] = position(arena, i, time)
      if (model) {
        const [u, v] = position(arena, i, time + 0.05)
        if (Math.hypot(u - x, v - z) > 0.002) mesh.rotation.y = Math.atan2(u - x, v - z)
      }
      mesh.position.set(x, height, z)
    })
}
