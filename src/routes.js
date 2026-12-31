import { streetYaw } from './world.js'
import { layouts } from './layouts/index.js'
// Floor plates occupy existing open streets. Neighbouring indices form a two-way pair.
const springs = [
  [-16, 1],
  [-5, 9],
  [13, 1],
  [15, -11],
  [16, 15],
  [-1, -2],
]
const portals = [
  [-13, -5],
  [3, 9],
  [-5, 17],
  [15, -9],
]
export const plates = (arena) => layouts[arena]?.pads ?? (arena ? portals : springs)
const usesPortals = (arena) => plates(arena).length === 4
export const plateColor = (docks, i) => (docks ? (i < 2 ? '#40ffd5' : '#ff66cc') : '#ffb522')

function nearby(s, p) {
  if (!p.grounded || p.dead || p.y > 0.1) return -1
  return plates(s.activeArena).findIndex(([x, z]) => (x - p.x) ** 2 + (z - p.z) ** 2 < 1.4 ** 2)
}

export function plateHint(s, p) {
  if (nearby(s, p) < 0) return ''
  if (!usesPortals(s.activeArena)) return p.source === 'keys' ? 'LEER · KATAPULT' : 'A · KATAPULT'
  if (p.warpUntil > s.time) return 'PORTAL · ' + Math.ceil(p.warpUntil - s.time) + 's'
  return 'X · PORTAL'
}

export function usePlate(s, p, a, sound) {
  const edge = a.warp && !p.warpHeld
  p.warpHeld = !!a.warp
  const i = nearby(s, p)
  if (i < 0) return
  if (!usesPortals(s.activeArena)) {
    if (a.jump && !p.jumpHeld) {
      p.vy = 15
      p.grounded = false
      p.lock = 0.42
      sound('jump')
    }
    return
  }
  if (!edge || p.warpUntil > s.time) return
  const [x, z] = plates(s.activeArena)[i ^ 1]
  p.x = x
  p.z = z
  p.yaw = streetYaw(x, z)
  p.pitch = 0
  p.boostX = p.boostZ = 0
  p.warpUntil = s.time + 3
  p.immune = Math.max(p.immune, 0.65)
  sound('echo')
}

// A single draw call for every floor marker and all the moving particles in the district.
export function routeLights(T, scene, arena) {
  const points = plates(arena)
  const docks = usesPortals(arena)
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), points.length * 96)
  mesh.frustumCulled = false
  scene.add(mesh)
  const transform = new T.Object3D(),
    tint = new T.Color()
  function light(x, y, z, w, h, d, angle, color) {
    transform.position.set(x, y, z)
    transform.scale.set(w, h, d)
    transform.rotation.y = -angle
    transform.updateMatrix()
    mesh.setMatrixAt(mesh.count, transform.matrix)
    mesh.setColorAt(mesh.count++, tint.set(color))
  }
  mesh.count = 0
  points.forEach(([x, z], i) => {
    const col = plateColor(docks, i)
    for (let j = 0; j < 32; j++) {
      const a = (j * Math.PI) / 16,
        u = Math.cos(a),
        v = Math.sin(a)
      light(x + u * 1.16, 0.025, z + v * 1.16, 0.45, 0.04, 0.27, a, '#1c102a')
      light(x + u * 1.27, 0.055, z + v * 1.27, 0.09, 0.04, 0.213, a, j % 8 === 0 ? '#fffbd2' : col)
    }
    if (!docks)
      for (let j = 0; j < 3; j++)
        for (const side of [-1, 1]) {
          light(
            x + side * 0.26,
            0.044,
            z - 0.42 + j * 0.42,
            0.62,
            0.045,
            0.138,
            side * 0.54,
            j === 0 ? '#fff7b2' : col,
          )
        }
  })
  const base = mesh.count
  return (time) => {
    mesh.count = base
    points.forEach(([x, z], i) => {
      const col = plateColor(docks, i)
      for (let j = 0; j < 20; j++) {
        const step = (j * 0.618 + time * (docks ? 0.61 : 1.04)) % 1
        const a = j * 2.399 + time * (docks ? 2 : 0.3)
        const r = docks ? 0.9 - step * 0.85 : 1.09
        const y = docks ? 0.1 + step * 0.25 : step * 2.25
        const size = 0.04 + 0.09 * (1 - step)
        light(
          x + Math.cos(a) * r,
          y,
          z + Math.sin(a) * r,
          size,
          docks ? 0.066 : 0.15,
          docks ? 0.235 : size,
          a,
          j % 5 === 0 ? '#fffbee' : col,
        )
      }
      if (docks)
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4 - time * 0.68
          const y = 0.18 + ((k * 0.324 + time * 0.4) % 1.55)
          light(x + Math.cos(a) * 1.12, y, z + Math.sin(a) * 1.12, 0.06, 0.12, 0.06, a, col)
        }
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
}
