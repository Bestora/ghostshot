import { layouts } from './layouts/index.js'
import { free, solids } from './world.js'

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
const version = 2
// Height of the centre of mass in each model, horizontal radius and mass.
const bodies = {
  ball: [radius, radius, 0.43],
  chair: [0.5, 0.325, 1],
  table: [0.48, 0.57, 2.65],
  umbrella: [2.18, 1.24, 1.32],
}
function body(kind, x, z, style, yaw = 0) {
  const [offset, r, mass] = bodies[kind]
  return {
    kind,
    x,
    z,
    style,
    yaw,
    offset,
    r,
    mass,
    y: offset,
    vx: 0,
    vy: 0,
    vz: 0,
    rx: 0,
    rz: 0,
    tilt: 0,
    tipSpeed: 0,
    spin: 0,
    bearing: 0,
    lock: 0,
    mounted: false,
  }
}
export function initProps(s) {
  const map = s.activeArena || 0
  const plan = layouts[map]
  const objects = (plan?.balls ?? courts[map]).map(([x, z], i) => body('ball', x, z, i % 3))
  const seating = plan?.cafes ?? cafes[map]
  seating.forEach(([x, z], i) => {
    const a = i % 2 ? 0 : Math.PI / 2
    const style = (i + map) % 3
    const mount = objects.length
    objects.push(body('table', x, z, style))
    objects.push({ ...body('umbrella', x, z, style), mount, mounted: true })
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
  s.props = { version, objects, leaves }
}

function impulse(o, dx, dz, shot, offAxis = 0) {
  const ball = o.kind === 'ball'
  const speed = ball ? (shot ? 14 : 7.7) : (shot ? 12 : 7) / Math.sqrt(o.mass)
  const scale = speed / (Math.hypot(dx, dz) || 1)
  o.vx = dx * scale
  o.vz = dz * scale
  o.vy = ball ? (shot ? 6.4 : 3.3) : speed * 0.24
  o.lock = 0.21
  if (ball) return
  o.mounted = false
  o.spin = (offAxis + 0.47) * speed
  if (o.tilt < 0.22) o.bearing = Math.atan2(dx, dz)
  o.tipSpeed = o.tilt > 1.3 ? -speed * 0.46 : speed * 0.92
}

function touch(o, s) {
  if (!o.mounted) {
    let contact = false
    for (const p of s.players) {
      if (p.dead || p.y > o.y + o.r || p.y + 1.68 < o.y - o.r) continue
      const x = o.x - p.x,
        z = o.z - p.z
      if (x * x + z * z > (o.r + 0.35) ** 2) continue
      contact = true
      if (!o.touching) {
        const yaw = p.yaw || 0
        if (x === 0 && z === 0) impulse(o, Math.sin(yaw), -Math.cos(yaw), false)
        else impulse(o, x, z, false, x * Math.cos(yaw) + z * Math.sin(yaw))
        o.touching = true
        return
      }
    }
    o.touching = contact
  }
  // Test fresh swept shots, including the parasol pole and its broad canopy.
  for (let i = (s.traces?.length || 0) - 1; i >= 0; i--) {
    const t = s.traces[i]
    if (t.life < t.max) break
    const dx = t.tx - t.x,
      dy = t.ty - t.y,
      dz = t.tz - t.z
    const x = o.x - t.x,
      z = o.z - t.z
    const f = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz || 1)))
    const y = t.y + dy * f - o.y
    const d = (x - dx * f) ** 2 + (z - dz * f) ** 2
    const shield = o.kind === 'umbrella'
    const height = shield ? 0.48 + Math.sin(o.tilt) * 0.81 : o.kind === 'ball' ? radius : 0.59
    const pole = shield && o.mounted && y >= -1.37 && y <= 0.2 && d < 0.21 ** 2
    if (pole || (Math.abs(y) < height + 0.1 && d < (o.r + 0.08) ** 2)) {
      impulse(o, dx, dz, true, (x * dz - z * dx) / (Math.hypot(dx, dz) || 1))
      return
    }
  }
}

function support(o) {
  if (o.kind === 'ball') return radius
  const sin = Math.sin(o.tilt),
    cos = Math.cos(o.tilt)
  if (o.kind === 'umbrella') return Math.max(1.33 * cos + 0.036 * sin, 0.25 * cos + 1.28 * sin)
  return o.offset * cos + o.r * sin
}
function width(o) {
  if (o.kind === 'umbrella') return 1.13 - 0.42 * Math.sin(o.tilt)
  return o.r + (o.offset - o.r) * Math.sin(o.tilt)
}

function integrate(o, dt, gravity) {
  const ball = o.kind === 'ball'
  const grounded = o.y <= support(o) + 0.005
  const decay = Math.exp(-(grounded ? (ball ? 1.37 : 3.45) : 0.38) * dt)
  o.vx *= decay
  o.vz *= decay
  if (Math.abs(o.vx) + Math.abs(o.vz) < 0.023) o.vx = o.vz = 0
  o.x += o.vx * dt
  o.z += o.vz * dt
  if (ball) {
    o.rz -= (o.vx * dt) / radius
    o.rx += (o.vz * dt) / radius
  } else {
    o.yaw += o.spin * dt
    o.spin *= decay
    if (Math.abs(o.spin) < 0.02) o.spin = 0
    // Gravity about the contacting lower edge. Passing the balance point
    // makes a chair or table fall all the way onto its side.
    if (o.tilt > 0 && o.tilt < Math.PI / 2 && grounded) {
      const lever = o.kind === 'umbrella' ? 1.1 : o.offset * Math.sin(o.tilt) - o.r * Math.cos(o.tilt)
      o.tipSpeed += ((gravity * lever) / (o.r * o.r + o.offset * o.offset)) * dt
    }
    o.tilt += dt * o.tipSpeed
    if (o.tilt >= Math.PI / 2 || o.tilt <= 0) {
      o.tilt = Math.max(0, Math.min(Math.PI / 2, o.tilt))
      o.tipSpeed = 0
    }
  }
  o.vy -= gravity * dt
  o.y += o.vy * dt
  const floor = support(o)
  if (o.y <= floor) {
    o.y = floor
    o.vy = o.vy < -0.95 ? -o.vy * (ball ? 0.62 : 0.18) : 0
  }
}

function world(o) {
  const r = width(o)
  for (const [x, z, w, d, top, base = 0] of solids) {
    const dx = o.x - x,
      dz = o.z - z,
      px = w / 2 + r - Math.abs(dx),
      pz = d / 2 + r - Math.abs(dz)
    if (px <= 0 || pz <= 0 || o.y - r > top) continue
    if (base > 0 && o.y < base) {
      if (o.y + r > base) {
        o.y = Math.max(support(o), base - r)
        o.vy = -Math.abs(o.vy) * 0.38
      }
      continue
    }
    const bounce = o.kind === 'ball' ? 0.74 : 0.31
    if (px < pz) {
      const sign = dx < 0 ? -1 : 1
      o.x += px * sign
      if (o.vx * sign < 0) o.vx *= -bounce
    } else {
      const sign = dz < 0 ? -1 : 1
      o.z += pz * sign
      if (o.vz * sign < 0) o.vz *= -bounce
    }
  }
}

// Props exchange momentum only with one another. Gameplay hit tests never
// see them, so even a fallen parasol cannot trap a player or stop a projectile.
function separate(a, b) {
  const x = b.x - a.x,
    z = b.z - a.z,
    reach = width(a) + width(b)
  if (x * x + z * z >= reach * reach || Math.abs(a.y - b.y) > reach) return
  const d = Math.hypot(x, z),
    nx = d ? x / d : 1,
    nz = d ? z / d : 0
  const invA = 1 / a.mass,
    invB = 1 / b.mass
  const gap = (reach - d) / (invA + invB)
  a.x -= nx * gap * invA
  a.z -= nz * gap * invA
  b.x += nx * gap * invB
  b.z += nz * gap * invB
  const approach = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz
  if (approach <= 0) return
  const j = (1.36 * approach) / (invA + invB)
  a.vx -= nx * j * invA
  a.vz -= nz * j * invA
  b.vx += nx * j * invB
  b.vz += nz * j * invB
  for (const o of [a, b]) {
    if (o.kind === 'ball') continue
    o.spin += (o === a ? -1 : 1) * j * 0.34
    if (o.tilt === 0 && j / o.mass > 2.65) {
      o.bearing = Math.atan2(o.vx, o.vz)
      o.tipSpeed = (j / o.mass) * 1.25
    }
  }
}

export function stepProps(s, dt, e = {}) {
  if (s.props?.version !== version) initProps(s)
  const objects = s.props.objects
  for (const o of objects) {
    o.lock = Math.max(0, o.lock - dt)
    if (!o.lock) touch(o, s)
    if (o.mounted) continue
    if (e.id === 'moon' && o.liftAt !== e.start) {
      o.liftAt = e.start
      if (o.kind === 'ball') o.vy = 5.5
    }
    if (e.id === 'gust' && o.kind === 'ball') {
      o.vx += e.windX * dt * 9 * e.fade
      o.vz += e.windZ * dt * 9 * e.fade
    }
  }
  const steps = Math.max(1, Math.ceil(dt * 70))
  for (let n = 0; n < steps; n++) {
    let moving = false
    for (const o of objects) {
      if (o.mounted) {
        const table = objects[o.mount]
        if (Math.hypot(table.vx, table.vz) > 0.8 || table.tilt > 0.1) {
          // A heavy jolt releases the pole. Its top-heavy canopy follows
          // behind the table, rotating about its own centre of mass.
          impulse(o, -table.vx, -table.vz, false)
          o.vx *= 0.55
          o.vz *= 0.55
          o.vy = 0.6
          o.spin *= 0.48
          o.tipSpeed = 3.02
        } else {
          o.x = table.x
          o.z = table.z
          continue
        }
      }
      if (!o.vx && !o.vz && !o.vy && !o.tipSpeed && !o.spin && o.y <= support(o)) continue
      moving = true
      integrate(o, dt / steps, 15 * (e.gravity ?? 1))
      world(o)
    }
    if (!moving) continue
    for (let i = 0; i < objects.length; i++) {
      const a = objects[i]
      if (a.mounted) continue
      for (let j = 0; j < i; j++) {
        const b = objects[j]
        if (b.mounted || Math.abs(a.x - b.x) > 2.6 || Math.abs(a.z - b.z) > 2.6) continue
        separate(a, b)
      }
    }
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
  if (o.kind === 'table') {
    add(0, 0.05, 0, 0.51, 0.1, 0.51, ink)
    add(0, 0.42, 0, 0.14, 0.76, 0.14, gold)
    add(0, 0.76, 0, 1.14, 0.11, 1.14, ink)
    add(0, 0.83, 0, 1.18, 0.075, 1.18, cream)
    for (const side of [-1, 1]) {
      add(side * 0.37, 0.96, 0.16, 0.135, 0.2, 0.135, tint)
      add(side * 0.37, 1.075, 0.16, 0.15, 0.035, 0.15, cream)
      add(side * 0.37, 1.15, 0.16, 0.024, 0.15, 0.024, '#ff738b')
    }
    return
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
  let centre = 0
  const axis = new T.Vector3(),
    spin = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0)
  function add(x, y, z, w, h, d, c, angle = 0) {
    piece.position.set(x, y - centre, z)
    piece.rotation.y = angle
    piece.scale.set(w, h, d)
    piece.updateMatrix()
    mesh.setMatrixAt(mesh.count, m.multiplyMatrices(pose.matrix, piece.matrix))
    mesh.setColorAt(mesh.count++, tint.set(c))
  }
  return (s) => {
    mesh.count = 0
    if (s.props?.version !== version) initProps(s)
    for (const o of s.props.objects) {
      const size = o.kind === 'ball' ? 0.48 : o.kind === 'chair' ? 0.63 : 1.17
      pose.position.set(o.x, 0, o.z)
      pose.rotation.set(0, 0, 0)
      pose.updateMatrix()
      centre = 0
      if (!o.mounted) add(0, 0.012, 0, size, 0.012, size, '#231834')
      pose.position.y = o.y
      if (o.kind === 'ball') pose.rotation.set(o.rx, o.yaw, o.rz, 'ZXY')
      else {
        centre = o.offset
        axis.set(Math.cos(o.bearing), 0, -Math.sin(o.bearing))
        pose.quaternion.setFromAxisAngle(axis, o.tilt).multiply(spin.setFromAxisAngle(up, o.yaw))
      }
      pose.updateMatrix()
      if (o.kind === 'ball') beachBall(add, o)
      else furniture(add, o)
    }
    centre = 0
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
