// Weightless movement and 3D navigation for underwater maps.
import { arsenal } from './arsenal.js'
import { tr } from './language.js'
import { centre, eye } from './mobility.js'
import { cast, fit, halfSize, revision, solids } from './world.js'

// Highest position of a diver's feet. The drawn water surface is above this.
export const ceiling = 9
// Coasting falls to a tenth of the speed in about 0.8 seconds.
export const drag = 2.9
const impulseDrag = 1.6
const height = 1.68

export const swimHint = () =>
  tr(
    'Unterwasser für die ganze Runde · Schwimmen in Blickrichtung · Leertaste / A: auf · C / B: ab',
    'Underwater for the whole round · Swim where you look · Space / A: up · C / B: down',
  )
export const swimKeys = (source) =>
  source === 'keys'
    ? tr('[LEER] AUF · [C] AB', '[SPACE] UP · [C] DOWN')
    : tr('[A] AUF · [B] AB', '[A] UP · [B] DOWN')

const over = (x, z, b) => Math.abs(x - b[0]) < b[2] / 2 + 0.34 && Math.abs(z - b[1]) < b[3] / 2 + 0.34

// Velocity approaches the target exponentially. The closed form makes the
// distance independent of the frame rate.
function approach(v, target, dt, k) {
  const decay = Math.exp(-k * dt)
  return [target * dt + ((v - target) * (1 - decay)) / k, target + (v - target) * decay]
}

function slide(p, axis, amount) {
  const x = p.x + (axis === 'x' ? amount : 0),
    z = p.z + (axis === 'z' ? amount : 0)
  if (fit(x, z, p.y)) {
    p.x = x
    p.z = z
    return true
  }
  // Glide over a lip instead of snagging on it.
  for (const b of solids) {
    const top = b[4]
    if (!over(x, z, b) || top <= p.y || top - p.y > 0.3 || !fit(x, z, top)) continue
    p.x = x
    p.z = z
    p.y = top
    return true
  }
  return false
}

// Returns false when rock, sand or the surface stopped the vertical motion.
function lift(p, amount) {
  const wanted = p.y + amount,
    y = Math.max(0, Math.min(ceiling, wanted))
  if (fit(p.x, p.z, y)) {
    p.y = y
    return y === wanted
  }
  let edge = amount < 0 ? 0 : ceiling
  for (const b of solids) {
    if (!over(p.x, p.z, b)) continue
    if (amount < 0 && b[4] <= p.y + 0.001) edge = Math.max(edge, b[4])
    if (amount > 0 && (b[5] || 0) >= p.y + height - 0.001) edge = Math.min(edge, b[5] - height)
  }
  if (fit(p.x, p.z, edge)) p.y = edge
  return false
}

export function swim(p, a, time, dt, sound) {
  const forward = a.forward || 0,
    side = a.side || 0,
    level = Math.cos(p.pitch)
  let x = Math.sin(p.yaw) * level * forward + Math.cos(p.yaw) * side,
    z = -Math.cos(p.yaw) * level * forward + Math.sin(p.yaw) * side,
    y = Math.sin(p.pitch) * forward + (a.jump ? 1 : 0) - (a.slide ? 1 : 0)
  const length = Math.max(1, Math.hypot(x, y, z))
  const pace = (p.mods?.includes('light') ? 1.2 : 1) * (p.turbo > time ? 9.3 : 6.2) * (1 + (p.haste || 0))
  x = (x / length) * pace
  y = (y / length) * pace
  z = (z / length) * pace
  if (y > 0) {
    y *= (p.mods?.includes('leap') ? 1.15 : 1) * (1 + (p.spring || 0))
    // Soft surface: thrust fades out over the last metre.
    y *= Math.max(0, Math.min(1, (ceiling - p.y) / 1.2))
  }
  if (a.jump && !p.jumpHeld) sound('jump')
  p.jumpHeld = !!a.jump
  p.hook = null
  p.wall = p.roll = p.crouch = p.lock = p.slideUntil = p.usedWall = 0

  let dx, dy, dz
  ;[dx, p.swimX] = approach(p.swimX || 0, x, dt, drag)
  ;[dz, p.swimZ] = approach(p.swimZ || 0, z, dt, drag)
  ;[dy, p.vy] = approach(p.vy || 0, y, dt, drag)
  // Currents, shock waves and other pushes fade on their own.
  for (const [key, axis] of [
    ['carryX', 'x'],
    ['boostX', 'x'],
    ['carryZ', 'z'],
    ['boostZ', 'z'],
  ]) {
    const [moved, rest] = approach(p[key] || 0, 0, dt, impulseDrag)
    if (axis === 'x') dx += moved
    else dz += moved
    p[key] = rest
  }

  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / 0.105))
  for (let i = 0; i < steps; i++) {
    if (dx && !slide(p, 'x', dx / steps)) dx = p.swimX = p.carryX = p.boostX = 0
    if (dz && !slide(p, 'z', dz / steps)) dz = p.swimZ = p.carryZ = p.boostZ = 0
    if (dy && !lift(p, dy / steps)) dy = p.vy = 0
  }
  p.grounded = p.y <= 0.001 || !fit(p.x, p.z, p.y - 0.02)
}

// --- Navigation: a 1 m grid with seven depth layers ---------------------------

const side = 2 * halfSize,
  layers = 7,
  rise = ceiling / (layers - 1),
  area = side * side,
  total = area * layers
const position = (n) => ({
  x: (n % side) - halfSize + 0.5,
  z: Math.floor((n % area) / side) - halfSize + 0.5,
  y: Math.floor(n / area) * rise,
})
let cached

function build() {
  // Moving turtles are left out: the grid describes the fixed reef.
  const fixed = solids.filter((b) => b[6] !== 'shuttle')
  const columns = new Map()
  const column = (x, z) => {
    const key = x * 1000 + z
    let list = columns.get(key)
    if (!list) columns.set(key, (list = fixed.filter((b) => over(x, z, b))))
    return list
  }
  const open = (x, z, y) =>
    Math.max(Math.abs(x), Math.abs(z)) <= halfSize - 0.34 &&
    !column(x, z).some((b) => y < b[4] - 0.001 && y + height > (b[5] || 0) + 0.001)
  const passable = new Uint8Array(total)
  for (let n = 0; n < total; n++) {
    const { x, y, z } = position(n)
    passable[n] = open(x, z, y) ? 1 : 0
  }
  const links = new Int32Array(total * 6).fill(-1)
  const directions = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  for (let n = 0; n < total; n++) {
    if (!passable[n]) continue
    const i = n % side,
      j = Math.floor((n % area) / side),
      l = Math.floor(n / area)
    const { x, y, z } = position(n)
    directions.forEach(([a, b, c], d) => {
      if (i + a < 0 || i + a >= side || j + b < 0 || j + b >= side || l + c < 0 || l + c >= layers) return
      const next = n + a + b * side + c * area
      if (passable[next] && open(x + a / 2, z + b / 2, y + (c * rise) / 2)) links[n * 6 + d] = next
    })
  }
  return { revision, passable, links, queue: new Int32Array(total), fields: new WeakMap() }
}
const grid = () => (cached?.revision === revision ? cached : (cached = build()))

function nearest(map, p) {
  const clamp = (v, max) => Math.max(0, Math.min(max, v))
  const i = clamp(Math.floor(p.x + halfSize), side - 1),
    j = clamp(Math.floor(p.z + halfSize), side - 1),
    l = clamp(Math.round((p.y || 0) / rise), layers - 1)
  let best = -1,
    cost = Infinity
  for (let reach = 0; reach < 4 && best < 0; reach++)
    for (let c = -reach; c <= reach; c++)
      for (let b = -reach; b <= reach; b++)
        for (let a = -reach; a <= reach; a++) {
          if (i + a < 0 || i + a >= side || j + b < 0 || j + b >= side || l + c < 0 || l + c >= layers)
            continue
          const n = i + a + (j + b) * side + (l + c) * area
          if (!map.passable[n]) continue
          const q = position(n)
          const d = (q.x - p.x) ** 2 + (q.y - (p.y || 0)) ** 2 + (q.z - p.z) ** 2
          if (d < cost) {
            cost = d
            best = n
          }
        }
  return best
}

// One breadth-first distance field per target set, shared and refreshed a few
// times per match second. Cached outside the live state, never sent to guests.
function field(s, key, targets) {
  const map = grid()
  let byKey = map.fields.get(s)
  if (!byKey) map.fields.set(s, (byKey = new Map()))
  let entry = byKey.get(key)
  if (entry && s.time >= entry.time && s.time - entry.time < 0.35) return entry.dist
  entry ??= { dist: new Int16Array(total) }
  byKey.set(key, entry)
  entry.time = s.time
  const { dist } = entry,
    { queue, links } = map
  dist.fill(-1)
  let length = 0
  for (const target of targets) {
    const n = nearest(map, target)
    if (n < 0 || dist[n] === 0) continue
    dist[n] = 0
    queue[length++] = n
  }
  for (let head = 0; head < length; head++) {
    const current = queue[head]
    for (let d = 0; d < 6; d++) {
      const n = links[current * 6 + d]
      if (n < 0 || dist[n] >= 0) continue
      dist[n] = dist[current] + 1
      queue[length++] = n
    }
  }
  return dist
}

// Can a body travel in a straight line from a to b?
export function clear(a, b) {
  const dx = b.x - a.x,
    dy = (b.y || 0) - (a.y || 0),
    dz = b.z - a.z
  const steps = Math.ceil(Math.hypot(dx, dy, dz) / 0.3)
  for (let i = 1; i <= steps; i++)
    if (!fit(a.x + (dx * i) / steps, a.z + (dz * i) / steps, (a.y || 0) + (dy * i) / steps)) return false
  return true
}

function waypoint(s, from, key, targets) {
  const dist = field(s, key, targets),
    map = grid()
  let n = nearest(map, from)
  if (n < 0 || dist[n] < 0) return null
  let goal = position(n)
  for (let hop = 0; hop < 4 && dist[n] > 0; hop++) {
    let next = -1
    for (let d = 0; d < 6; d++) {
      const j = map.links[n * 6 + d]
      if (j >= 0 && dist[j] >= 0 && dist[j] < dist[n]) {
        next = j
        break
      }
    }
    if (next < 0) break
    const q = position(next)
    if (hop && !clear(from, q)) break
    goal = q
    n = next
  }
  return goal
}

export function swimBot(s, p, dt) {
  const others = (s.horde?.enemies || s.players).filter((o) => o !== p && !o.dead)
  if (!s.horde) others.push(...(s.decoys || []).filter((o) => o.id !== p.id))
  const distance = (o) => Math.hypot(o.x - p.x, o.y - p.y, o.z - p.z)
  const o = others.sort((a, b) => distance(a) - distance(b))[0]
  if (!o) return {}
  const d = Math.max(0.001, distance(o)),
    flat = Math.max(0.001, Math.hypot(o.x - p.x, o.z - p.z))
  const dy = centre(o) - eye(p)
  const visible = cast(p, o.x - p.x, o.z - p.z, 1, dy, eye(p)) >= 0.999
  const goal = visible ? o : (waypoint(s, p, (s.horde ? 'z' : 'p') + o.id, [o]) ?? o)
  const pitch = visible ? Math.atan2(dy, flat) + (arsenal[p.weapon].bow ? d * 0.003 : 0) : 0
  p.pitch += (pitch - p.pitch) * Math.min(1, dt * 4)
  let angle = Math.atan2(goal.x - p.x, p.z - goal.z) - p.yaw
  angle = Math.atan2(Math.sin(angle), Math.cos(angle))
  p.yaw += Math.sign(angle) * Math.min(Math.abs(angle), dt * 2.4)
  p.aim = visible ? (p.aim || 0) + dt : 0
  const fire = p.aim > [3.4, 2.1, 1.2][s.difficulty] && Math.abs(angle) < 0.2
  if (fire) {
    p.aim = 0
    p.yaw += (Math.random() - 0.5) * [0.65, 0.36, 0.19][s.difficulty]
  }
  if (arsenal[p.weapon].bow && fire) p.hold = s.time + 0.85
  const climb = goal.y - p.y
  const slack = visible ? 1.2 : 0.2
  return {
    forward: visible
      ? d > (arsenal[p.weapon].melee ? 1.3 : 6)
        ? 0.85
        : -0.15
      : Math.abs(angle) < 1.1
        ? 1
        : 0.15,
    side: visible ? Math.sin(s.time * 1.35) * 0.48 : 0,
    fire: fire || p.hold > s.time,
    jump: climb > slack,
    slide: climb < -slack,
  }
}

// Zombies swim too, so open water is no safe place.
export function swimEnemy(s, e, dt) {
  const targets = s.decoys?.length ? s.decoys : s.players.filter((p) => !p.down && !p.dead)
  const distance = (o) => Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z)
  const prey = targets.reduce((a, b) => (!a || distance(b) < distance(a) ? b : a), null)
  if (!prey) return
  const goal = clear(e, prey) ? prey : waypoint(s, e, 'horde', targets)
  if (!goal) return
  const dx = goal.x - e.x,
    dy = goal.y - e.y,
    dz = goal.z - e.z
  const d = Math.hypot(dx, dy, dz)
  if (d < 0.01) return
  const sprint = e.boss && (s.time + e.id) % 4 < 1.3
  const move = Math.min(d, e.speed * (sprint ? 1.95 : 1) * dt) / d
  if (fit(e.x + dx * move, e.z, e.y)) e.x += dx * move
  if (fit(e.x, e.z + dz * move, e.y)) e.z += dz * move
  const y = Math.max(0, Math.min(ceiling, e.y + dy * move))
  if (fit(e.x, e.z, y)) e.y = y
  const turn = Math.atan2(dx, dz) - e.yaw
  e.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 11)
}
