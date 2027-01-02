import { layouts } from './layouts/index.js'
// World coordinates use X east, Z south. Box tuples are [x, z, width, depth, top, base, kind].
export const halfSize = 26
const edge = halfSize + 0.5
const boundary = [
  [-edge, 0, 1, 2 * edge + 1, 5],
  [edge, 0, 1, 2 * edge + 1, 5],
  [0, -edge, 2 * halfSize, 1, 5],
  [0, edge, 2 * halfSize, 1, 5],
]
const downtown = [
  ...boundary,
  [-13, -11, 6, 6, 11],
  [-3, -14, 5, 4, 5.3],
  [6, -12, 6, 3, 7],
  [13, -5, 5, 7, 9],
  [15, 5, 3, 4, 3.8],
  [10, 14, 7, 4, 12],
  [1, 11, 3, 6, 4.2],
  [-7, 14, 6, 3, 6],
  [-14, 6, 4, 6, 10],
  [-8, -2, 7, 3, 4],
  [5, 1, 3, 6, 6],
  [-3, 5, 4, 2, 2.4],
  [-17, -3, 2, 3, 2],
  [0, -7, 4, 2, 2.3],
  [12, -15, 2, 3, 2],
  [8, 7, 3, 2, 2.3],
  [-13, 14, 2, 2, 2],
  [1, 17, 2, 2, 2.4],
  // West transmitter, north arcade and south hotel.
  [-21, -8, 4, 6, 15, 0, 'relay'],
  [-18, -22, 5, 3, 7],
  [-13, -19, 4, 4, 2.2],
  [-4, -21, 5, 4, 8],
  [14, -22.5, 3, 2.8, 12],
  [-23, 12, 2, 7, 8],
  [10, 21, 4, 5, 13, 0, 'hotel'],
  [14, 22, 3, 2, 2.1],
  [21, 19.5, 3, 4, 7],
  [20, 10, 4, 4, 2.3],
  [23, 4, 2, 4, 7],
]
const docks = [
  ...boundary,
  [-15, -13, 4, 8, 7],
  [-7, -14, 6, 3, 2.4],
  [2, -10, 5, 5, 5],
  [14, -14, 6, 4, 9],
  [11, -4, 4, 3, 2.2],
  [15, 1, 3, 6, 4.7],
  [5, 4, 5, 4, 3.8],
  [13, 13, 5, 6, 2.4],
  [-14, 3, 5, 5, 8],
  [-4, 13, 7, 4, 5.6],
  [3, 15, 3, 3, 2],
  [-16, 14, 3, 5, 2],
  [-7, -5, 4, 3, 2.3],
  [-5, 1, 2.5, 4, 8],
  [-9, 6, 3, 2, 2],
  [5, -3, 2, 2, 2],
  // Stacked cargo around the piers and two gantry cranes.
  [-21, -21, 4, 4, 14, 0, 'gantry'],
  [-9, -23, 7, 2, 2.1],
  [1, -16, 5, 2, 2.2],
  [8.5, -21, 4, 6, 6.3],
  [16, -22, 4, 2, 2.1],
  [21, -14, 3, 6, 4.2],
  [22, -6.5, 4, 5, 15, 0, 'gantry'],
  [23, 6, 2, 8, 4.2],
  [16, 7, 4, 2, 2.1],
  [-7.5, 20.5, 6, 3, 6.3],
  [-13, 18, 5, 2, 2.1],
  [-21, 22, 3, 4, 4.2],
]
export const walls = [],
  platforms = [],
  solids = [],
  refuges = [],
  tunnels = []
export const districts = ['Neon City', 'Cyberdocks']
// Bumped whenever the collision world is rebuilt, so cached navigation can follow.
export let revision = 0
const overlaps = (x, z, b, r = 0.34) =>
  Math.abs(x - b[0]) < b[2] / 2 + r && Math.abs(z - b[1]) < b[3] / 2 + r
export const fit = (x, z, y) =>
  Math.max(Math.abs(x), Math.abs(z)) <= halfSize - 0.34 + 1e-6 &&
  !solids.some((b) => overlaps(x, z, b) && y < b[4] - 0.001 && y + 1.68 > (b[5] || 0) + 0.001)
export const free = (x, z) => fit(x, z, 0)
export function configure(id) {
  revision++
  const plan = layouts[id]
  walls.length = platforms.length = solids.length = refuges.length = tunnels.length = 0
  if (plan) walls.push(...boundary, ...plan.buildings)
  else walls.push(...(id ? docks : downtown))
  // Platforms specify top and bottom independently, leaving the street open beneath.
  function stairs(x, z, dx, dz, width, h) {
    const steps = Math.ceil(h / 0.18)
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps
      platforms.push([
        x + dx * t,
        z + dz * t,
        dx ? Math.abs(dx) / steps : width,
        dz ? Math.abs(dz) / steps : width,
        (h * (i + 1)) / steps,
        0,
        'step',
      ])
    }
  }
  // A tunnel has solid side banks and a walkable, shot-blocking roof. The local
  // long axis runs through both portals. Renderers use the same portal dimensions.
  const level = 3.6
  function tunnel(name, x, z, alongX, hue, length = 12, width = 4, level = 3.6) {
    const bank = plan ? 1 : 1.1,
      clearance = plan ? level - 0.5 : 3
    tunnels.push({ name, x, z, alongX, length, width, clearance, level, hue })
    for (const dir of [-1, 1]) {
      const offset = (dir * (width + bank)) / 2
      platforms.push(
        alongX
          ? [x, z + offset, length, bank, clearance, 0, 'bank']
          : [x + offset, z, bank, length, clearance, 0, 'bank'],
      )
    }
    const span = width + 2 * bank
    platforms.push([x, z, alongX ? length : span, alongX ? span : length, level, clearance, 'roof'])
  }
  if (plan) {
    for (const [name, x, z, alongX, length, width, top] of plan.tunnels)
      tunnel(name, x, z, alongX, null, length, width, top)
    platforms.push(...plan.decks)
    for (const flight of plan.stairs) stairs(...flight)
  } else if (!id) {
    tunnel('METRO', -9, 20, true, '#ff54bb')
    tunnel('FLUX', 20, -10, false, '#5df5ff')
    platforms.push(
      [-8, 5, 8, 2.5, 2.4, 2.1, 'bridge'],
      [8, -5.7, 6, 2.6, 3.2, 2.85, 'bridge'],
      [4.1, 10, 3.2, 3, 2.1, 0, 'plinth'],
      [4, 13, 3, 3, 4.2, 0, 'plinth'],
      [-6, -11.2, 4, 2.4, 3, 2.65, 'bridge'],
      [-1.85, -10, 4.3, 2.5, 3, 2.65, 'bridge'],
      // Low branch from the old west bridge to the new rooftop circuit.
      [-10.9, 8.1, 2, 3.7, 2.4, 2.05, 'bridge'],
      [-13.95, 10.95, 8.1, 2, 2.4, 2.05, 'bridge'],
      [-19.5, 12, 3, 4, level, 0, 'plinth'],
      [-19.5, 17.75, 3, 7.5, level, 3.25, 'bridge'],
      [-16.5, 20, 3, 3, level, 3.25, 'bridge'],
      [-1.5, 20, 3, 3, level, 3.25, 'bridge'],
      // Raised corner over the north entrance of FLUX.
      [20, -2.5, 2.6, 3, level, 3.25, 'bridge'],
      [20, -18.4, 3, 4.8, level, 3.25, 'bridge'],
      [15.5, -19.3, 6, 3, level, 3.25, 'bridge'],
      [11, -19.3, 3, 3, level, 0, 'plinth'],
    )
    stairs(-19.5, 4, 0, 6, 2.6, level)
    stairs(6, 20, -6, 0, 2.6, level)
    stairs(20, 5, 0, -6, 2.6, level)
    stairs(3.5, -19.3, 6, 0, 2.6, level)
    stairs(-8.6, 0.1, 0, 3.65, 2.4, 2.4)
    stairs(8.35, 1.3, 0, -5.7, 2.4, 3.2)
    stairs(-6, -6.3, 0, -3.7, 2, 3)
  } else {
    tunnel('PIER 1', -20, -2, false, '#ffb22f')
    tunnel('PIER 2', 13, 20, true, '#30ffd4')
    platforms.push(
      [-9, 2, 8, 2, 3.3, 2.9, 'bridge'],
      [9, 3.1, 8, 2.2, 3.8, 3.5, 'bridge'],
      [4.5, -13, 8, 2, 3.1, 2.7, 'bridge'],
      [7, 12, 2.5, 6, 3, 2.6, 'bridge'],
      // West conveyor continues above both exits and branches onto the quay.
      [-20, 8, 3, 8, level, 3.25, 'bridge'],
      [-15.25, 10, 6.5, 2.5, level, 3.25, 'bridge'],
      [-20, -9.5, 3, 3, level, 3.25, 'bridge'],
      [-12, -19.5, 8, 3, level, 3.25, 'bridge'],
      // South loading lane turns at the east corner.
      [5.5, 20, 3, 2.5, level, 3.25, 'bridge'],
      [20.5, 15.25, 3, 12.5, level, 3.25, 'bridge'],
      [16.5, 13, 5, 2.5, level, 3.25, 'bridge'],
      [7, 15.9, 2.5, 1.8, 3, 2.6, 'bridge'],
    )
    stairs(-20, 18, 0, -6, 2.5, level)
    stairs(-20, -17, 0, 6, 2.5, level)
    stairs(-2, -19.5, -6, 0, 2.5, level)
    stairs(-2, 20, 6, 0, 2.5, level)
    stairs(20.5, 3, 0, 6, 2.5, level)
    stairs(-9, -3, 0, 4, 2.3, 3.3)
    stairs(9, 8, 0, -3.8, 2.1, 3.8)
    stairs(7, -7, 0, -5, 2, 3.1)
    stairs(7, 4.5, 0, 4.5, 2, 3)
  }
  solids.push(...walls.map((b, i) => (i < 4 ? [...b.slice(0, 4), 100] : b)), ...platforms)
  for (let x = -halfSize + 4; x < halfSize; x += 4)
    for (let z = -halfSize + 4; z < halfSize; z += 4)
      if (free(x, z) && Math.abs(x) + Math.abs(z) >= 14) refuges.push([x, z])
}
configure(0)

// Ray against vertical slabs, including the thin decks of the elevated streets.
export function cast(p, dx, dz, max, dy = 0, y = (p.y || 0) + 1.42) {
  let d = dy < 0 ? Math.min(max, -y / dy) : max
  for (const [x, z, w, h, top, base = 0] of solids) {
    const u = (x - p.x) / (dx || 1e-8),
      v = (z - p.z) / (dz || 1e-8)
    const a = w / 2 / Math.abs(dx || 1e-8),
      b = h / 2 / Math.abs(dz || 1e-8)
    let near = Math.max(0, u - a, v - b),
      far = Math.min(d, u + a, v + b)
    if (near > far) continue
    if (dy) {
      const lo = (base - y) / dy,
        hi = (top - y) / dy
      near = Math.max(near, Math.min(lo, hi))
      far = Math.min(far, Math.max(lo, hi))
    } else if (y < base || y > top) continue
    if (near <= far) d = near
  }
  return d
}

// Look along a lane when the straight line to the centre faces a wall.
// Score a cone so that the opening stays visible in narrow split-screen views.
export function streetYaw(x, z) {
  const centre = Math.atan2(-x, z)
  const sight = (angle) => cast({ x, z }, Math.sin(angle), -Math.cos(angle), 14)
  let yaw = centre,
    best = -Infinity
  const turn = Math.PI / 12
  for (let i = -12; i < 12; i++) {
    const angle = centre + i * turn
    const width = Math.min(sight(angle - turn), sight(angle + turn))
    const score = sight(angle) + width * 0.6 + 5 * Math.cos(i * turn)
    if (score > best) {
      best = score
      yaw = angle
    }
  }
  return yaw
}

// Extra horizontal movement always goes through parkour's collision substeps.
function drift(p, e, dt, vx, vz) {
  if (e.id === 'ice' && p.grounded) {
    const grip = 1 - Math.exp(-dt * 2.15)
    p.skateX = (p.skateX ?? vx) * (1 - grip) + vx * grip
    p.skateZ = (p.skateZ ?? vz) * (1 - grip) + vz * grip
    return [p.skateX, p.skateZ]
  }
  p.skateX = p.skateZ = undefined
  if (e.id === 'rush') return [vx * 1.55, vz * 1.55]
  if (e.id === 'gust') return [vx + e.windX * 3.25 * e.fade, vz + e.windZ * 3.25 * e.fade]
  if (e.id === 'vortex') {
    const x = e.x - p.x,
      z = e.z - p.z,
      pull = (4.5 * e.fade) / Math.max(2, Math.hypot(x, z))
    return [vx + x * pull, vz + z * pull]
  }
  if (e.id === 'jelly' && p.y < 0.35 && e.pools.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < 2.6))
    return [vx * 0.4, vz * 0.4]
  return [vx, vz]
}

export function parkour(p, a, dt, time, sound, e = {}) {
  const dx = Math.sin(p.yaw),
    dz = -Math.cos(p.yaw)
  const forward = a.forward || 0,
    side = a.side || 0,
    len = Math.max(1, Math.hypot(forward, side))
  const ux = (dx * forward - dz * side) / len,
    uz = (dz * forward + dx * side) / len
  const jump = a.jump && !p.jumpHeld
  p.jumpHeld = !!a.jump
  p.lock = Math.max(0, (p.lock || 0) - dt)
  let nx = 0,
    nz = 0,
    id = 0,
    gap = 0.83
  if (!p.grounded && !p.lock)
    for (let i = 0; i < solids.length; i++) {
      const [x, z, w, d, h, bottom = 0, type] = solids[i]
      if (type === 'step' || p.y > h - 0.13 || p.y + 1.25 < bottom) continue
      const sx = Math.abs(p.x - x) - w / 2,
        sz = Math.abs(p.z - z) - d / 2
      if (sx < gap && sz <= 0 && sx > 0) {
        nx = Math.sign(p.x - x)
        nz = 0
        gap = sx
        id = i + 1
      }
      if (sz < gap && sx <= 0 && sz > 0) {
        nz = Math.sign(p.z - z)
        nx = 0
        gap = sz
        id = i + 1
      }
    }
  if (jump && p.grounded) {
    p.vy = 9.6 * (p.mods?.includes('leap') ? 1.15 : 1) * (1 + (p.spring || 0))
    p.grounded = false
    sound('jump')
  } else if (jump && id && p.usedWall !== id) {
    p.vy = 10.4
    p.boostX = nx * 9
    p.boostZ = nz * 9
    p.lock = 0.22
    p.usedWall = id
    sound('jump')
  }
  const along = ux * nz - uz * nx
  const wallRun = id && !p.lock && Math.abs(along) > 0.45 && (p.runTime || 0) < 1.45
  p.wall = wallRun ? Math.sign(dx * nz - dz * nx) : 0
  p.roll = (p.roll || 0) + ((p.wall || 0) * 0.13 - (p.roll || 0)) * Math.min(1, dt * 11)
  const pace = p.hook?.start != null ? 0.55 : p.slideUntil > time ? 0.64 : 1
  const speed =
    pace *
    (p.mods?.includes('light') ? 1.2 : 1) *
    (p.turbo > time ? 9.3 : 6.25) *
    (1 + (p.haste || 0)) *
    (wallRun ? 1.46 : 1)
  if (wallRun) {
    p.vy = Math.max(-0.8, p.vy - 5 * dt)
    p.runTime = (p.runTime || 0) + dt
  } else p.vy -= 19 * (e.gravity ?? 1) * dt
  // A launch pad under lunar gravity would otherwise throw you over 19 m high.
  if (e.id === 'moon') p.vy = Math.min(10.4, Math.max(-6, p.vy))
  const [walkX, walkZ] = drift(p, e, dt, ux * speed, uz * speed)
  const vx = (walkX + (p.boostX || 0) + (p.carryX || 0)) * dt,
    vz = (walkZ + (p.boostZ || 0) + (p.carryZ || 0)) * dt
  const drag = Math.exp(-dt * (p.grounded ? 1.95 : 1.25))
  p.carryX = (p.carryX || 0) * drag
  p.carryZ = (p.carryZ || 0) * drag
  p.boostX = (p.boostX || 0) * Math.exp(-dt * 3.4)
  p.boostZ = (p.boostZ || 0) * Math.exp(-dt * 3.4)
  // Substeps keep a fast wall jump from skipping stairs or passing through a ledge.
  const steps = Math.ceil(Math.max(0.01, Math.abs(vx), Math.abs(vz), Math.abs(p.vy * dt)) / 0.105)
  for (let j = 0; j < steps; j++) {
    for (const axis of ['x', 'z']) {
      const x = p.x + (axis === 'x' ? vx / steps : 0),
        z = p.z + (axis === 'z' ? vz / steps : 0)
      let floor = p.y
      for (const b of solids)
        if (overlaps(x, z, b) && p.y + 1.68 > (b[5] || 0) && b[4] > p.y) {
          if (b[4] - p.y > 0.25) {
            floor = Infinity
            break
          }
          floor = Math.max(floor, b[4])
        }
      if (Number.isFinite(floor) && fit(x, z, floor)) {
        p.x = x
        p.z = z
        p.y = floor
      } else if (axis === 'x') p.carryX = 0
      else p.carryZ = 0
    }
    let floor = 0,
      ceiling = Infinity
    for (const b of solids)
      if (overlaps(p.x, p.z, b)) {
        if (b[4] <= p.y + 0.001) floor = Math.max(floor, b[4])
        else if (b[5]) ceiling = Math.min(ceiling, b[5] - 1.68)
      }
    p.y += (p.vy * dt) / steps
    if (p.y > ceiling) {
      p.y = ceiling
      p.vy = 0
    }
    p.grounded = p.y <= floor + 0.001 && p.vy <= 0
    if (p.grounded) {
      p.y = floor
      p.vy = 0
      p.usedWall = 0
      p.runTime = 0
      p.wall = 0
    }
  }
}
