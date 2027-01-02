import { lanes } from './lanes.js'
import { streetYaw } from './world.js'
import { layouts, underwater } from './layouts/index.js'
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

const near = (p, points, radius) =>
  points.findIndex(([x, z]) => (x - p.x) ** 2 + (z - p.z) ** 2 < radius ** 2)

export function plateHint(s, p) {
  if (!p.grounded || p.y > 0.1) return ''
  if (p.pad?.startsWith('jump')) {
    const lift = underwater(s.activeArena) ? 'LUFTBLASEN' : 'KATAPULT'
    return (p.source === 'keys' ? 'LEER · ' : 'A · ') + lift
  }
  if (!usesPortals(s.activeArena) || near(p, plates(s.activeArena), 1.4) < 0) return ''
  if (p.warpUntil > s.time) return 'PORTAL · ' + Math.ceil(p.warpUntil - s.time) + 's'
  return 'X · PORTAL'
}

export function usePlate(s, p, a, sound) {
  const edge = a.warp && !p.warpHeld
  p.warpHeld = !!a.warp
  const arena = s.activeArena || 0,
    { boosts, jumps } = lanes[arena],
    gates = usesPortals(arena),
    rings = plates(arena)
  // Stay latched until the player leaves the footprint, including while airborne.
  const springs = gates ? jumps : rings
  const i = near(p, springs, 1.3),
    j = near(p, boosts, 1.23)
  const pad = i >= 0 ? 'jump' + i : j >= 0 ? 'boost' + j : null
  const entered = p.pad !== pad
  if (!pad) p.pad = null
  if (!p.grounded || p.y > 0.1 || p.dead) return
  if (pad) {
    const moving =
      Math.hypot(a.forward || 0, a.side || 0) > 0.12 || Math.hypot(p.carryX || 0, p.carryZ || 0) > 1
    if (i >= 0 && ((entered && moving) || (a.jump && !p.jumpHeld))) {
      p.pad = pad
      p.vy = 15
      p.hook = null
      p.grounded = false
      p.lock = 0.42
      p.launchedUntil = s.time + 0.65
      sound('jump')
    } else if (j >= 0 && entered && moving) {
      p.pad = pad
      const [, , dx, dz] = boosts[j]
      p.carryX = dx * 17
      p.carryZ = dz * 17
      p.boostedUntil = s.time + 0.65
      sound('join')
    }
    return
  }
  if (!gates || !edge || p.warpUntil > s.time) return
  const gate = near(p, rings, 1.4)
  if (gate < 0) return
  const [x, z] = rings[gate ^ 1]
  p.x = x
  p.z = z
  p.yaw = streetYaw(x, z)
  p.pitch = 0
  p.hook = null
  p.carryX = p.carryZ = p.boostX = p.boostZ = 0
  p.warpUntil = s.time + 3
  p.immune = Math.max(p.immune, 0.65)
  sound('echo')
}

// A single draw call for every floor marker and all the moving particles in the district.
export function routeLights(T, scene, arena) {
  const { boosts, jumps } = lanes[arena]
  const points = [...plates(arena), ...jumps]
  const portals = usesPortals(arena) ? 4 : 0
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    points.length * 96 + boosts.length * 14,
  )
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
    const docks = i < portals,
      col = plateColor(docks, i)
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
  for (const [x, z, dx, dz] of boosts) {
    const a = Math.atan2(dz, dx)
    light(x, 0.041, z, 2.52, 0.07, 2.12, a, '#11133d')
    for (const k of [-1, 1]) {
      light(x - dz * k, 0.09, z + dx * k, 2.44, 0.055, 0.1, a, '#33fbdd')
      light(x + dx * k * 1.22, 0.09, z + dz * k * 1.22, 0.08, 0.05, 1.95, a, '#73a8fc')
    }
  }
  const base = mesh.count
  return (time) => {
    mesh.count = base
    points.forEach(([x, z], i) => {
      const docks = i < portals,
        col = plateColor(docks, i)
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
    for (const [x, z, dx, dz] of boosts) {
      const a = Math.atan2(dz, dx)
      for (let j = 0; j < 3; j++)
        for (const k of [-1, 1]) {
          const t = (j - 1) * 0.68
          const glow = Math.floor(time * 6) % 3 === j
          light(
            x + dx * t - dz * k * 0.35,
            0.117,
            z + dz * t + dx * k * 0.35,
            0.88,
            0.064,
            0.175,
            a - k * 1.02,
            glow ? '#ffffff' : '#3affb5',
          )
        }
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
}
