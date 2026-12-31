const downtown = [
  [-20.5, 0, 1, 42, 5],
  [20.5, 0, 1, 42, 5],
  [0, -20.5, 40, 1, 5],
  [0, 20.5, 40, 1, 5],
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
]
const docks = [
  ...downtown.slice(0, 4),
  [-15, -13, 4, 8, 7],
  [-7, -14, 6, 3, 2.4],
  [2, -10, 5, 5, 5],
  [14, -14, 6, 4, 9],
  [11, -4, 4, 3, 2.2],
  [15, 1, 3, 6, 4.7],
  [5, 4, 5, 4, 3.8],
  [13, 13, 5, 7, 2.4],
  [-14, 3, 6, 5, 8],
  [-4, 13, 7, 4, 5.6],
  [3, 15, 3, 3, 2],
  [-16, 14, 3, 5, 2],
  [-7, -5, 4, 3, 2.3],
  [-5, 1, 2.5, 4, 8],
  [-9, 6, 3, 2, 2],
  [5, -3, 2, 2, 2],
]
export const walls = [],
  platforms = [],
  solids = [],
  refuges = []
export const districts = ['Neon City', 'Cyberdocks']
const overlaps = (x, z, b, r = 0.34) =>
  Math.abs(x - b[0]) < b[2] / 2 + r && Math.abs(z - b[1]) < b[3] / 2 + r
export const fit = (x, z, y) =>
  !solids.some((b) => overlaps(x, z, b) && y < b[4] - 0.001 && y + 1.68 > (b[5] || 0) + 0.001)
export const free = (x, z) => fit(x, z, 0)
export function configure(id) {
  walls.length = platforms.length = solids.length = refuges.length = 0
  walls.push(...(id ? docks : downtown))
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
  if (!id) {
    platforms.push(
      [-8, 5, 8, 2.5, 2.4, 2.1, 'bridge'],
      [8, -5.7, 6, 2.6, 3.2, 2.85, 'bridge'],
      [4.1, 10, 3.2, 3, 2.1, 0, 'plinth'],
      [4, 13, 3, 3, 4.2, 0, 'plinth'],
      [-6, -11.2, 4, 2.4, 3, 2.65, 'bridge'],
      [-1.85, -10, 4.3, 2.5, 3, 2.65, 'bridge'],
    )
    stairs(-8.6, 0.1, 0, 3.65, 2.4, 2.4)
    stairs(8.35, 1.3, 0, -5.7, 2.4, 3.2)
    stairs(-6, -6.3, 0, -3.7, 2, 3)
  } else {
    platforms.push(
      [-9, 2, 8, 2, 3.3, 2.9, 'bridge'],
      [9, 3.1, 8, 2.2, 3.8, 3.5, 'bridge'],
      [4.5, -13, 8, 2, 3.1, 2.7, 'bridge'],
      [7, 12, 2.5, 6, 3, 2.6, 'bridge'],
    )
    stairs(-9, -3, 0, 4, 2.3, 3.3)
    stairs(9, 8, 0, -3.8, 2.1, 3.8)
    stairs(7, -7, 0, -5, 2, 3.1)
    stairs(7, 4.5, 0, 4.5, 2, 3)
  }
  solids.push(...walls.map((b, i) => (i < 4 ? [...b.slice(0, 4), 100] : b)), ...platforms)
  for (let x = -17; x <= 17; x += 4)
    for (let z = -17; z <= 17; z += 4)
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

export function parkour(p, a, dt, time, sound) {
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
    p.vy = 9.6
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
  const speed = (p.turbo > time ? 9.3 : 6.25) * (wallRun ? 1.46 : 1)
  if (wallRun) {
    p.vy = Math.max(-0.8, p.vy - 5 * dt)
    p.runTime = (p.runTime || 0) + dt
  } else p.vy -= 19 * dt
  const vx = (ux * speed + (p.boostX || 0)) * dt,
    vz = (uz * speed + (p.boostZ || 0)) * dt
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
      }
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
