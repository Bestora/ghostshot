import { free, platforms } from './world.js'

// Hand-picked stretches of pavement, clear of the stairways, pads and pickups.
const cafes = [
  [
    [9, 3],
    [-13, -6],
    [1, 5],
    [16, 9],
  ],
  [
    [-3, 5],
    [16, -6],
    [-12, -2],
    [10, 0],
  ],
]
const courts = [
  [
    [-3, 2],
    [2, -4],
    [-14, -3],
    [-9, -6],
    [8, -16],
    [11, -11],
    [4, 6],
    [-8, 10],
    [16, 1],
    [20, 14],
  ],
  [
    [2, -4],
    [-3, -7],
    [-15, -6],
    [5, 0],
    [7, -16],
    [18, -8],
    [12, 7],
    [-10, 13],
    [-4, 9],
    [0, 6],
  ],
]
const radius = 0.33
const tau = 2 * Math.PI
function body(kind, x, z, style, yaw = 0) {
  return {
    kind,
    x,
    z,
    style,
    yaw,
    homeX: x,
    homeZ: z,
    y: kind === 'ball' ? radius : 0,
    vx: 0,
    vy: 0,
    vz: 0,
    rx: 0,
    rz: 0,
    lock: 0,
  }
}
export function initProps(s) {
  const map = s.activeArena || 0
  const objects = courts[map].map(([x, z], i) => body('ball', x, z, i % 3))
  cafes[map].forEach(([x, z], i) => {
    const a = i % 2 ? 0 : Math.PI / 2
    const style = (i + map) % 3
    objects.push(body('table', x, z, style))
    for (const k of [-1, 1]) {
      objects.push(
        body('chair', x + k * Math.sin(a), z + k * Math.cos(a), style, a + (k < 0 ? Math.PI : 0)),
      )
    }
  })
  const leaves = []
  // Stable placement across reloads. No physics state is attached to the scene.
  for (let i = 1; i <= 180; i++) {
    const x = ((i * 17.625) % 48) - 24,
      z = ((i * i * 11.87) % 48) - 24
    if (free(x, z)) leaves.push({ x, z, phase: i * 2.39, lift: 0 })
  }
  s.props = { objects, leaves }
}

function bump(o, dx, dz, shot) {
  const ball = o.kind === 'ball'
  const speed = ball ? (shot ? 14 : 7.7) : o.kind === 'chair' ? 4 : 1.55
  const factor = speed / (Math.hypot(dx, dz) || 1)
  o.vx = dx * factor
  o.vz = dz * factor
  o.vy = ball ? (shot ? 6.4 : 3.3) : o.kind === 'chair' ? 1.65 : 0.65
  o.lock = 0.25
}
function collide(o, s) {
  const ball = o.kind === 'ball'
  const size = ball ? radius : o.kind === 'chair' ? 0.35 : 0.55
  let touching = false
  for (const p of s.players) {
    if (p.dead || p.y > o.y + size || p.y + 1.68 < o.y - size) continue
    const dx = (ball ? o.x : o.homeX) - p.x,
      dz = (ball ? o.z : o.homeZ) - p.z
    if (dx * dx + dz * dz < (size + 0.35) ** 2) {
      touching = true
      if (o.touching) continue
      o.touching = true
      if (dx === 0 && dz === 0) bump(o, Math.sin(p.yaw || 0), -Math.cos(p.yaw || 0), false)
      else bump(o, dx, dz, false)
      return
    }
  }
  o.touching = touching
  // Traces are appended by the flight simulation. Only test this tick's swept
  // segments so a lingering trail cannot keep kicking a ball across the map.
  for (let i = (s.traces?.length || 0) - 1; i >= 0; i--) {
    const t = s.traces[i]
    if (t.life < t.max) break
    const dx = t.tx - t.x,
      dy = t.ty - t.y,
      dz = t.tz - t.z
    const x = o.x - t.x,
      y = o.y + (ball ? 0 : 0.58) - t.y,
      z = o.z - t.z
    const f = Math.max(0, Math.min(1, (x * dx + y * dy + z * dz) / (dx * dx + dy * dy + dz * dz || 1)))
    if ((x - dx * f) ** 2 + (y - dy * f) ** 2 + (z - dz * f) ** 2 < (size + 0.12) ** 2) {
      bump(o, dx, dz, true)
      return
    }
  }
}

function roll(o, dt) {
  const decay = Math.exp(-(o.y > radius ? 0.25 : 1.37) * dt)
  o.vx *= decay
  o.vz *= decay
  if (Math.abs(o.vx) + Math.abs(o.vz) < 0.025) o.vx = o.vz = 0
  const dx = o.vx * dt,
    dz = o.vz * dt
  // Props respond to the map, never the other way around.
  if (free(o.x + dx, o.z)) {
    o.x += dx
    o.rz -= dx / radius
  } else o.vx *= -0.74
  if (free(o.x, o.z + dz)) {
    o.z += dz
    o.rx += dz / radius
  } else o.vz *= -0.74
  o.vy -= 15 * dt
  o.y += o.vy * dt
  if (o.y < radius) {
    o.y = radius
    o.vy = o.vy < -0.95 ? -o.vy * 0.62 : 0
  }
  if (o.y > 1.6)
    for (const [x, z, w, d, , base] of platforms) {
      if (
        !base ||
        o.y + radius <= base ||
        Math.abs(x - o.x) > w / 2 + radius ||
        Math.abs(z - o.z) > d / 2 + radius
      )
        continue
      o.y = base - radius
      o.vy = -Math.abs(o.vy) * 0.54
    }
}

export function stepProps(s, dt) {
  if (!s.props) initProps(s)
  for (const o of s.props.objects) {
    o.lock = Math.max(0, o.lock - dt)
    if (!o.lock) collide(o, s)
    if (o.kind === 'ball') {
      if (o.vx || o.vz || o.vy || o.y > radius) roll(o, dt)
      continue
    }
    // A spring lets the chairs skid and the parasol sway without permanently
    // displacing the café into the racing line.
    const decay = Math.exp(-6 * dt)
    o.vx = (o.vx + (o.homeX - o.x) * 32 * dt) * decay
    o.vz = (o.vz + (o.homeZ - o.z) * 32 * dt) * decay
    o.x += o.vx * dt
    o.z += o.vz * dt
    o.vy -= 14 * dt
    o.y = Math.max(0, o.y + o.vy * dt)
    if (o.y === 0) o.vy = 0
    o.rx = (o.z - o.homeZ) * 0.64
    o.rz = (o.homeX - o.x) * 0.64
  }
  for (const l of s.props.leaves) {
    l.lift = Math.max(0, l.lift - dt)
    for (const p of s.players) {
      if (!p.dead && p.y < 0.8 && (p.x - l.x) ** 2 + (p.z - l.z) ** 2 < 1.6) l.lift = 1
    }
  }
}

const cream = '#fff0c8',
  ink = '#291b40',
  gold = '#ffb33f'
const fabrics = ['#ff475f', '#17e6db', '#ffbc28']
function furniture(add, o) {
  const tint = fabrics[o.style]
  if (o.kind === 'chair') {
    for (const x of [-0.235, 0.235])
      for (const z of [-0.23, 0.23])
        add(x, z > 0 ? 0.48 : 0.23, z, 0.07, z > 0 ? 0.96 : 0.46, 0.07, cream)
    add(0, 0.47, 0, 0.61, 0.09, 0.59, ink)
    add(0, 0.54, 0, 0.59, 0.07, 0.58, tint)
    for (const y of [0.76, 0.93]) add(0, y, 0.24, 0.63, 0.123, 0.08, tint)
    return
  }
  add(0, 0.05, 0, 0.51, 0.1, 0.51, ink)
  add(0, 0.42, 0, 0.14, 0.76, 0.14, gold)
  add(0, 0.76, 0, 1.14, 0.11, 1.14, ink)
  add(0, 0.83, 0, 1.18, 0.075, 1.18, cream)
  for (const side of [-1, 1]) {
    add(side * 0.37, 0.96, 0.16, 0.135, 0.2, 0.135, tint)
    add(side * 0.37, 1.075, 0.16, 0.15, 0.035, 0.15, cream)
    add(side * 0.37, 1.15, 0.16, 0.024, 0.15, 0.024, '#ff738b')
  }
  add(0, 1.68, 0, 0.07, 1.77, 0.07, cream)
  // Eight striped, stepped panels form a scalloped parasol.
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8,
      x = Math.sin(a),
      z = Math.cos(a),
      c = i % 2 ? tint : cream
    for (let k = 0; k < 4; k++) {
      const r = 0.205 + 0.296 * k
      add(x * r, 2.52 - k * 0.114, z * r, 0.315 + 0.245 * k, 0.148, 0.34, c, a)
    }
    add(x * 1.229, 2.088, z * 1.229, 1.02, 0.18, 0.069, c, a)
    add(x * 1.229, 1.97, z * 1.229, 0.71, 0.076, 0.068, c, a)
  }
  add(0, 2.61, 0, 0.23, 0.16, 0.23, gold)
}
function beachBall(add, o) {
  for (let j = -2; j <= 2; j++) {
    const span = [0.63, 0.57, 0.37][Math.abs(j)]
    const c = j === 0 ? cream : fabrics[(o.style + (j < 0 ? 1 : 0)) % 3]
    add(0, j * 0.124, 0, span, 0.125, span * 0.5, c)
    add(0, j * 0.124, 0, span * 0.5, 0.125, span, c)
    add(0, j * 0.124, 0, span * 0.78, 0.125, span * 0.78, c)
  }
  add(0, 0.317, 0, 0.14, 0.018, 0.14, cream)
}

// All café furniture, balls, contact shadows and leaves share a single draw.
export function propModels(T, scene) {
  const geo = new T.BoxGeometry()
  const shade = []
  for (const light of [0.82, 0.68, 1, 0.57, 0.96, 0.75])
    for (let i = 0; i < 4; i++) shade.push(light, light, light)
  geo.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ vertexColors: true }), 1024)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  const pose = new T.Object3D(),
    piece = new T.Object3D(),
    m = new T.Matrix4(),
    tint = new T.Color()
  function add(x, y, z, w, h, d, c, angle = 0) {
    piece.position.set(x, y, z)
    piece.rotation.y = angle
    piece.scale.set(w, h, d)
    piece.updateMatrix()
    mesh.setMatrixAt(mesh.count, m.multiplyMatrices(pose.matrix, piece.matrix))
    mesh.setColorAt(mesh.count++, tint.set(c))
  }
  return (s) => {
    mesh.count = 0
    if (!s.props) return
    for (const o of s.props.objects) {
      const size = o.kind === 'ball' ? 0.48 : o.kind === 'chair' ? 0.63 : 1.17
      pose.position.set(o.x, 0, o.z)
      pose.rotation.set(0, 0, 0)
      pose.updateMatrix()
      add(0, 0.012, 0, size, 0.012, size, '#231834')
      pose.position.y = o.y
      pose.rotation.set(o.rx, o.yaw, o.rz, 'ZXY')
      pose.updateMatrix()
      if (o.kind === 'ball') beachBall(add, o)
      else furniture(add, o)
    }
    for (const l of s.props.leaves) {
      const a = s.time * 1.9 + l.phase
      const wind = 0.4 * Math.sin(a * 0.51) + l.lift
      const lift = Math.max(0, Math.sin(a * 0.61)) ** 5
      pose.position.set(
        l.x + Math.sin(a) * wind,
        0.05 + lift * 0.28 + l.lift * 0.78,
        l.z + Math.cos(a * 0.81) * wind,
      )
      pose.rotation.set(0.25 + lift * 3.1, a, wind * 2)
      pose.updateMatrix()
      add(0, 0, 0, 0.15, 0.024, 0.081, Math.sin(l.phase) > 0 ? '#ff8b3e' : '#ff6572')
      add(0.044, 0.014, 0.028, 0.088, 0.021, 0.065, gold)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
}
