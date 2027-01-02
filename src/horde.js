import { cast, halfSize, refuges, solids } from './world.js'
import { underwater } from './layouts/index.js'
import { swimEnemy } from './swim.js'

// Half-metre cells, with a node for each walkable level at a crossing.
// Cache per round outside the live state so a release or replay stays lightweight.
const side = 4 * halfSize + 1,
  area = side * side
const cell = (x, z) => Math.round((x + halfSize) * 2) + side * Math.round((z + halfSize) * 2)
const posX = (i) => (i % side) * 0.5 - halfSize
const posZ = (i) => Math.floor((i % area) / side) * 0.5 - halfSize
const dirs = [1, -1, side, -side]
const paths = new WeakMap()
function streetMap() {
  const columns = Array.from({ length: area }, () => [])
  for (const box of solids) {
    const [x, z, w, d, , , kind] = box
    if (kind === 'shuttle') continue
    const left = Math.max(0, Math.ceil((x + halfSize - w / 2 - 0.33999) * 2))
    const top = Math.max(0, Math.ceil((z + halfSize - d / 2 - 0.33999) * 2))
    const right = Math.min(side - 1, Math.floor((x + halfSize + w / 2 + 0.33999) * 2))
    const bottom = Math.min(side - 1, Math.floor((z + halfSize + d / 2 + 0.33999) * 2))
    for (let j = top; j <= bottom; j++)
      for (let i = left; i <= right; i++) columns[j * side + i].push(box)
  }
  // Merge overlapping slabs from the ground up. Plane zero always refers
  // to the street, so a spawn cell keeps the same index on every map.
  const floors = [new Float32Array(area).fill(-1)]
  const ceilings = [new Float32Array(area).fill(Infinity)]
  for (const [n, column] of columns.entries()) {
    column.sort((a, b) => (a[5] || 0) - (b[5] || 0))
    let floor = 0,
      plane = 0
    function add(ceiling) {
      if (floor + 1.68 > ceiling + 0.001 || floor >= 100) return
      if (!floors[plane]) {
        floors.push(new Float32Array(area).fill(-1))
        ceilings.push(new Float32Array(area).fill(Infinity))
      }
      floors[plane][n] = floor
      ceilings[plane][n] = ceiling
      plane++
    }
    for (const [, , , , top, base = 0] of column) {
      add(base)
      floor = Math.max(floor, top)
      plane = Math.max(1, plane)
    }
    add(Infinity)
  }
  const y = new Float32Array(area * floors.length)
  const headroom = new Float32Array(y.length)
  for (const [plane, heights] of floors.entries()) {
    y.set(heights, plane * area)
    headroom.set(ceilings[plane], plane * area)
  }
  const links = Array.from(y, () => [])
  const climbs = []
  for (let i = 0; i < y.length; i++)
    if (y[i] >= 0) {
      for (const dir of dirs) {
        const next = (i % area) + dir
        for (let j = next; j < y.length; j += area) {
          if (!(y[j] >= 0)) continue
          if (y[j] + 1.68 > headroom[i] + 0.001 || y[i] + 1.68 > headroom[j] + 0.001) continue
          if (Math.abs(y[i] - y[j]) <= 2.45) links[i].push(j)
          else if (y[i] < y[j]) climbs.push([i, j])
        }
      }
    }
  // Give isolated rooftops one climb point. This keeps walkers on the streets
  // unless a survivor actually camps on an otherwise inaccessible roof.
  const queue = new Int32Array(y.length),
    reached = new Uint8Array(y.length)
  let length = 0,
    head = 0
  function visit(start) {
    queue[length++] = start
    reached[start] = 1
    while (head < length) {
      for (const n of links[queue[head++]]) {
        if (reached[n]) continue
        reached[n] = 1
        queue[length++] = n
      }
    }
  }
  visit(cell(0, 0))
  climbs.sort(([a, b], [c, d]) => y[b] - y[a] - (y[d] - y[c]))
  for (const [low, high] of climbs) {
    if (!reached[low] || reached[high]) continue
    links[low].push(high)
    links[high].push(low)
    visit(high)
  }
  return { y, links, queue, dist: new Int16Array(y.length), next: 0 }
}

// One multi-source search for the entire horde, even in four-player matches.
function chase(map, players, time) {
  if (map.next > time) return
  map.next = time + 0.16
  const { dist, y, queue, links } = map
  dist.fill(-1)
  let length = 0
  for (const p of players) {
    if (p.down) continue
    const start = cell(p.x, p.z)
    let target = -1,
      best = Infinity
    for (let iz = -3; iz <= 3; iz++)
      for (let ix = -3; ix <= 3; ix++)
        for (let plane = 0; plane < y.length; plane += area) {
          const n = start + ix + iz * side + plane
          if (!(y[n] >= 0)) continue
          const cost = (p.x - posX(n)) ** 2 + (p.z - posZ(n)) ** 2 + (p.y - y[n]) ** 2
          if (cost < best) {
            best = cost
            target = n
          }
        }
    if (target >= 0 && dist[target] < 0) {
      dist[target] = 0
      queue[length++] = target
    }
  }
  for (let i = 0; i < length; i++) {
    const current = queue[i]
    for (const j of links[current]) {
      if (dist[j] >= 0) continue
      dist[j] = dist[current] + 1
      queue[length++] = j
    }
  }
}

function march(e, map, dt, time) {
  const sprint = e.boss && (time + e.id) % 4 < 1.3
  const pace = e.speed * (sprint ? 1.95 : 1)
  if (e.to == null) {
    const choices = map.links[e.cell]
    if (!choices) return
    for (let i = 0; i < choices.length; i++) {
      const j = choices[(i + e.id) % choices.length]
      if (map.dist[j] >= 0 && map.dist[j] < map.dist[e.cell]) {
        e.to = j
        break
      }
    }
    if (e.to == null) return
  }
  const dx = posX(e.to) - e.x,
    dz = posZ(e.to) - e.z,
    dy = map.y[e.to] - e.y
  const d = Math.hypot(dx, dz)
  // Climb before crossing a ledge. Step out before dropping to the street.
  if (dy > 0 || d < 0.0001) e.y += Math.sign(dy) * Math.min(Math.abs(dy), dt * 8)
  if (dy <= 0 && d > 0.0001) {
    const amount = Math.min(1, (pace * dt) / d)
    e.x += dx * amount
    e.z += dz * amount
    const diff = Math.atan2(dx, dz) - e.yaw
    e.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 11)
  }
  if (Math.abs(e.y - map.y[e.to]) < 0.0001 && Math.hypot(e.x - posX(e.to), e.z - posZ(e.to)) < 0.0001) {
    e.cell = e.to
    e.to = null
  }
}

function wave(s) {
  const h = s.horde,
    count = 2 + 2 * h.wave + 2 * s.players.length
  const positions = refuges
    .map(([x, z]) => {
      const d = Math.min(...s.players.map((p) => Math.hypot(p.x - x, p.z - z)))
      return { x, z, cost: Math.abs(d - 13) + Math.random() * 7 + (d < 8 ? 100 : 0) }
    })
    .sort((a, b) => a.cost - b.cost)
  h.remaining = count
  h.enemies = positions.slice(0, count).map(({ x, z }, i) => {
    const boss = h.wave === 5 && i === 0
    const hp = boss ? 6 + 3 * s.players.length : 1
    return {
      id: h.serial++,
      x,
      z,
      y: 0,
      cell: cell(x, z),
      yaw: Math.atan2(-x, -z),
      immune: 0,
      dead: false,
      boss,
      hp,
      maxHp: hp,
      speed: boss ? 3.25 : 1.75 + h.wave * 0.41 + (i % 3) * 0.23,
      nextAttack: s.time + 0.5,
    }
  })
}
export function startHorde(s) {
  for (const p of s.players) Object.assign(p, { hp: 3, down: false, revive: 0, hurtUntil: 0 })
  s.horde = { enemies: [], wave: 1, remaining: 0, won: false, serial: 10, breakTime: 0 }
  wave(s)
}

function close(a, b, range) {
  const x = b.x - a.x,
    z = b.z - a.z,
    y = b.y - a.y
  return x * x + z * z + y * y < range * range && cast(a, x, z, 1, y, a.y + 1) >= 1
}
function medic(s, p, dt, sound) {
  const helper = s.players.some((o) => !o.down && close(o, p, 2.2))
  p.revive = helper ? Math.min(1, p.revive + dt / 1.25) : 0
  if (p.revive >= 1) {
    Object.assign(p, { down: false, hp: 2, revive: 0, hurtUntil: s.time + 2.5 })
    sound('join')
  }
}
function bite(s, e, p, sound) {
  e.yaw = Math.atan2(p.x - e.x, p.z - e.z)
  if (s.time < e.nextAttack || p.immune > 0 || s.time < p.hurtUntil) return
  e.nextAttack = s.time + 1.12
  p.hurtUntil = s.time + 1
  if (p.shield > s.time) {
    p.shield = 0
    p.pickup = 'GEBLOCKT'
    p.got = s.time
    sound('echo')
    return
  }
  p.hp--
  if (s.impact) {
    p.impactAt = s.time
    p.struck = true
  }
  if (!p.hp) {
    p.hook = null
    p.down = true
    p.draw = 0
    p.zoom = false
  }
  sound('hit')
}

export function stepHorde(s, dt, sound) {
  const h = s.horde
  if (!h || s.mode === 'end') return
  for (const p of s.players) if (p.down) medic(s, p, dt, sound)
  if (h.breakTime > 0) {
    h.breakTime = Math.max(0, h.breakTime - dt)
    if (!h.breakTime) {
      h.wave++
      wave(s)
      sound('echo')
    }
    return
  }
  const water = underwater(s.activeArena)
  if (!water && !paths.has(h)) paths.set(h, streetMap())
  const map = paths.get(h)
  if (!water) chase(map, s.decoys?.length ? s.decoys : s.players, s.time)
  let alive = 0
  for (const e of h.enemies) {
    if (e.dead) continue
    alive++
    if (e.stunnedUntil > s.time) continue
    const prey = s.players.find((p) => !p.down && close(e, p, e.boss ? 2.08 : 1.3))
    if (prey) bite(s, e, prey, sound)
    else if (water) swimEnemy(s, e, dt)
    else march(e, map, dt, s.time)
  }
  h.remaining = alive
  if (s.players.every((p) => p.down)) {
    s.mode = 'end'
    return
  }
  if (alive) return
  if (h.wave === 5) {
    h.won = true
    s.mode = 'end'
    return
  }
  for (const p of s.players) if (!p.down) p.hp = Math.min(3, p.hp + 1)
  h.breakTime = 3
  sound('join')
}

// Each location gives the undead a different uniform and headgear.
const outfits = {
  bath: ['#5cdbef', '#ffe45d'],
  bakery: ['#fb9581', '#fff7cc'],
  arcade: ['#7730cc', '#27ffdc'],
  reef: ['#1d6f80', '#ff8f7a'],
  city: ['#765dc2', '#54f6ff'],
  docks: ['#23608b', '#ffc640'],
  west: ['#924339', '#fcb85c'],
  fort: ['#455c35', '#bcb58b'],
  toys: ['#ff4e57', '#ffe94a'],
  cow: ['#ebe2cc', '#ff718b'],
  ring: ['#594254', '#ff701f'],
  galaxy: ['#493598', '#aa8dff'],
  heroes: ['#2653ba', '#ff3569'],
  rainbow: ['#fc68d9', '#4bfadd'],
  space: ['#c9dded', '#38ccdb'],
  samurai: ['#aa2c41', '#ffb544'],
  fantasy: ['#73429a', '#b48cff'],
}

export function hordeModels(T, scene) {
  let mesh
  const transform = new T.Matrix4(),
    tint = new T.Color()
  const night = '#18142a',
    pale = '#fff4c8',
    gold = '#ffd53a',
    red = '#ff3646'
  function block(x, y, z, w, h, d, color, c = 1, sn = 0) {
    transform.set(c * w, 0, sn * d, x, 0, h, 0, y, -sn * w, 0, c * d, z, 0, 0, 0, 1)
    mesh.setMatrixAt(mesh.count, transform)
    mesh.setColorAt(mesh.count++, tint.set(color))
  }
  return (s) => {
    if (!s.horde) {
      if (mesh) mesh.visible = false
      return
    }
    if (!mesh) {
      mesh = new T.InstancedMesh((scene.userData.reef ? new T.IcosahedronGeometry(0.55, 1) : new T.BoxGeometry()), new T.MeshBasicMaterial(), 1024)
      mesh.frustumCulled = false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(mesh)
    }
    mesh.count = 0
    const key = s.theme || (s.activeArena ? 'docks' : 'city')
    const [coat, light] = outfits[key] || outfits.city
    for (const e of s.horde.enemies) {
      if (e.dead) continue
      const boss = e.boss
      const skin = boss ? '#cf70a5' : e.id % 2 ? '#91d64b' : '#54c58d'
      const stride = Math.sin(s.time * e.speed * 3.6 + e.id)
      const bounce = Math.abs(stride) * 0.051
      const c = Math.cos(e.yaw),
        sn = Math.sin(e.yaw)
      const size = boss ? 1.36 : 1
      function put(x, y, z, w, h, d, col) {
        block(
          e.x + (x * c + z * sn) * size,
          e.y + (y + bounce) * size,
          e.z + (z * c - x * sn) * size,
          w * size,
          h * size,
          d * size,
          col,
          c,
          sn,
        )
      }
      put(0, 0.84, 0, 0.67, 0.79, 0.43, boss ? night : coat)
      put(0, 0.61, 0, 0.72, 0.12, 0.48, night)
      put(0, 0.61, 0.27, 0.21, 0.15, 0.09, boss ? gold : light)
      put(0, 1.52, 0.08, 0.84, 0.74, 0.69, skin)
      put(0, 1.87, 0.05, 0.87, 0.14, 0.77, night)
      put(0, 1.33, 0.44, 0.44, 0.15, 0.05, night)
      put(0.1, 1.36, 0.48, 0.081, 0.108, 0.04, pale)
      for (const k of [-1, 1]) {
        put(k * 0.18, 0.29, stride * 0.17 * k, 0.26, 0.55, 0.31, night)
        put(k * 0.18, 0.08, 0.05 + stride * 0.17 * k, 0.3, 0.16, 0.4, '#423551')
        put(k * 0.42, 1.03, 0.14, 0.24, 0.31, 0.57, boss ? gold : coat)
        put(k * 0.42, 1.03 + 0.07 * stride * k, 0.58, 0.19, 0.22, 0.48, skin)
        put(k * 0.2, 1.61, 0.443, 0.29, 0.24, 0.046, night)
        put(k * 0.2, 1.61, 0.48, 0.159, 0.14, 0.049, boss ? gold : red)
      }
      if (boss) {
        put(0, 2, 0.04, 1.16, 0.22, 0.88, gold)
        for (const k of [-1, 0, 1]) {
          put(k * 0.47, 2.2, 0.13, 0.21, 0.4, 0.76, gold)
          put(k * 0.47, 2.19, 0.54, 0.14, 0.14, 0.11, red)
        }
        // Health strips on both sides of the crown.
        put(0, 2.59, 0, 1.85, 0.21, 0.19, night)
        const ratio = e.hp / e.maxHp
        put((ratio - 1) * 0.86, 2.59, 0, ratio * 1.72, 0.115, 0.22, red)
      } else if (key === 'west' || key === 'fantasy') {
        put(0, 1.94, 0.06, 1.25, 0.11, 1.15, coat)
        put(0, 2.06, 0.06, 0.74, 0.21, 0.71, light)
        put(0, 2.19, 0.06, 0.65, 0.16, 0.63, coat)
        if (key === 'fantasy') put(0, 2.41, 0.06, 0.33, 0.42, 0.36, coat)
      } else if (key === 'cow') {
        for (const k of [-1, 1]) {
          put(k * 0.49, 1.75, 0.08, 0.29, 0.18, 0.28, light)
          put(k * 0.31, 1.99, 0.09, 0.14, 0.32, 0.2, pale)
        }
        put(0, 1.32, 0.47, 0.51, 0.26, 0.11, light)
        for (const k of [-1, 1]) put(k * 0.12, 1.33, 0.54, 0.093, 0.09, 0.05, night)
      } else if (key === 'ring' || key === 'samurai') {
        put(0, 1.94, 0.08, 1.11, 0.19, 0.88, coat)
        for (const k of [-1, 1]) {
          put(k * 0.51, 2.09, 0.2, 0.13, 0.37, 0.16, light)
          put(k * 0.59, 2.26, 0.2, 0.11, 0.24, 0.15, light)
        }
      } else if (key === 'galaxy' || key === 'space') {
        put(0, 1.99, 0.09, 0.92, 0.23, 0.85, coat)
        for (const k of [-1, 1]) put(k * 0.47, 1.61, 0.09, 0.14, 0.63, 0.83, light)
        put(0, 1.17, 0.09, 0.92, 0.13, 0.8, coat)
      } else if (key === 'heroes') {
        put(0, 1.68, 0.44, 0.89, 0.18, 0.061, light)
        put(0, 0.87, -0.28, 0.98, 1.19, 0.129, light)
      } else if (key === 'toys' || key === 'rainbow') {
        const colors = ['#ff506f', '#ffbd32', '#92ee42', '#51ceff', '#b376ff']
        colors.forEach((color, i) =>
          put((i - 2) * 0.16, 2.02, 0.08, 0.16, 0.39 - Math.abs(i - 2) * 0.084, 0.64, color),
        )
      } else if (key === 'reef') {
        // Coral sprouts and a diving mask.
        for (const k of [-1, 0, 1])
          put(k * 0.24, 2.1 - Math.abs(k) * 0.05, 0.03, 0.11, 0.4 - Math.abs(k) * 0.1, 0.13, light)
        put(0, 1.61, 0.52, 0.72, 0.09, 0.05, coat)
        put(0.46, 1.45, 0, 0.12, 0.34, 0.24, '#874b4b')
        put(-0.46, 1.45, 0, 0.12, 0.34, 0.24, '#874b4b')
        put(0, 1.05, -0.3, 0.1, 0.56, 0.34, '#315f5b')
        put(0, 1.9, -0.24, 0.09, 0.4, 0.36, '#315f5b')
        put(0, 0.9, 0.2, 0.4, 0.46, 0.14, '#93a28d')
      } else if (key === 'bath') {
        put(0, 1.98, 0, 0.85, 0.25, 0.7, light)
        put(0, 2.1, 0, 0.62, 0.18, 0.52, light)
        put(0, 1.94, 0.39, 0.33, 0.13, 0.19, '#ff762c')
      } else if (key === 'bakery') {
        put(0, 2, 0, 0.79, 0.37, 0.7, pale)
        for (let i = -1; i <= 1; i++) put(i * 0.31, 2.25 - Math.abs(i) * 0.07, 0, 0.44, 0.34, 0.82, light)
      } else if (key === 'arcade') {
        put(0, 2.08, 0, 0.1, 0.54, 0.11, night)
        put(0, 2.39, 0, 0.32, 0.32, 0.32, '#ff3e86')
        put(0, 1.68, 0.37, 0.88, 0.18, 0.06, light)
      } else if (key === 'fort' || key === 'docks') {
        put(0, 1.94, 0.09, 1, 0.19, 0.96, light)
        put(0, 2.06, 0.09, 0.79, 0.17, 0.76, coat)
      } else put(0, 1.96, 0.05, 0.21, 0.39, 0.74, light)
    }
    for (const p of s.players)
      if (p.down) {
        const y = p.y + 2.35 + 0.1 * Math.sin(s.time * 5)
        const color = p.revive ? '#4efbae' : red
        block(p.x, y, p.z, 0.23, 0.91, 0.23, color)
        block(p.x, y, p.z, 0.91, 0.23, 0.23, color)
        block(p.x, y, p.z, 0.23, 0.23, 0.91, color)
      }
    mesh.visible = mesh.count > 0
    if (mesh.visible) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
    }
  }
}
