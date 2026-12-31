import { arsenal } from './arsenal.js'
import { cast, solids } from './world.js'
import { palette } from './art.js'

export function shoot(s, p, draw) {
  const gun = arsenal[p.weapon]
  const speed = gun.speed + (gun.bow ? draw * 29 : 0)
  const pitch = p.pitch + (p.weapon === 8 ? 0.28 : 0)
  for (let i = 0; i < (gun.pellets || 1); i++) {
    const angle =
      p.yaw + (gun.pellets ? (i / 3 - 1) * gun.spread : (Math.random() - 0.5) * (gun.spread || 0))
    const vx = Math.sin(angle) * speed * Math.cos(pitch),
      vz = -Math.cos(angle) * speed * Math.cos(pitch)
    s.shots.push({
      x: p.x,
      y: p.y + 1.35,
      z: p.z,
      vx,
      vz,
      vy: speed * Math.sin(pitch),
      weapon: p.weapon,
      id: p.id,
      remaining: gun.range,
      bounces: gun.bounces || 0,
    })
  }
}

function reflect(r) {
  // Find the contacted face of a building, the road, or either side of a bridge.
  let closest = Math.abs(r.y),
    axis = 'vy'
  for (const [x, z, w, d, top, base = 0] of solids) {
    const dx = Math.abs(r.x - x) - w / 2,
      dz = Math.abs(r.z - z) - d / 2
    if (dx > 0.08 || dz > 0.08 || r.y < base - 0.08 || r.y > top + 0.08) continue
    for (const [dist, key] of [
      [dx, 'vx'],
      [dz, 'vz'],
      [r.y - top, 'vy'],
      [r.y - base, 'vy'],
    ]) {
      if (Math.abs(dist) < closest) {
        closest = Math.abs(dist)
        axis = key
      }
    }
  }
  r[axis] *= -1
}
function collide(s, r, owner, gun) {
  for (const p of s.players) {
    if (p === owner || p.dead || p.immune) continue
    const d = Math.hypot(p.x - r.x, p.z - r.z)
    if (d > (gun.rocket ? 1 : 0.78) || Math.abs(r.y - (p.y + 1)) > 1.01) continue
    if (d > 0.01 && cast(r, (p.x - r.x) / d, (p.z - r.z) / d, d, (p.y + 1 - r.y) / d, r.y) < d - 0.03)
      continue
    return p
  }
}
function detonate(s, r, owner, gun, score, sound) {
  s.blast = { x: r.x, y: r.y, z: r.z, life: 0.28, size: gun.blast }
  sound('hit')
  for (const o of s.players) {
    const d = Math.hypot(o.x - r.x, o.z - r.z)
    if (o === owner || o.dead || o.immune || Math.hypot(d, o.y + 1 - r.y) > gun.blast) continue
    if (d > 0 && cast(r, (o.x - r.x) / d, (o.z - r.z) / d, d, (o.y + 1 - r.y) / d, r.y) < d - 0.08)
      continue
    score(s, owner, o)
    if (s.mode === 'end' || (s.gunGame && o.dead)) break
  }
}

export function fly(s, dt, score, sound) {
  s.traces = s.traces.filter((t) => (t.life -= dt) > 0)
  if (s.blast) s.blast.life -= dt
  for (const r of s.shots) {
    const owner = s.players.find((o) => o.id === r.id),
      gun = arsenal[r.weapon]
    if (!owner || (s.gunGame && owner.weapon !== r.weapon)) {
      r.remaining = 0
      continue
    }
    const speed = Math.hypot(r.vx, r.vz)
    const interval = Math.min(dt * s.speed, r.remaining / speed)
    const dx = r.vx / speed,
      dz = r.vz / speed
    r.vy -= (gun.gravity || 0) * interval * 0.5
    const dy = r.vy / speed
    const distance = interval * speed
    const wall = cast(r, dx, dz, distance + 0.1, dy, r.y)
    const stop = wall <= distance + 0.005
    const end = stop ? Math.max(0, wall - 0.022) : distance
    const origin = { x: r.x, y: r.y, z: r.z }
    let hit
    const steps = Math.max(1, Math.ceil((end * Math.hypot(1, dy)) / 0.34))
    for (let i = 0; i < steps; i++) {
      r.x += (dx * end) / steps
      r.z += (dz * end) / steps
      r.y += (dy * end) / steps
      hit = collide(s, r, owner, gun)
      if (hit) break
    }
    r.vy -= (gun.gravity || 0) * interval * 0.5
    r.remaining -= distance
    const life = gun.rocket ? 0.58 : gun.pellets ? 0.24 : 0.42
    s.traces.push({ ...origin, id: r.id, tx: r.x, ty: r.y, tz: r.z, life, max: life, weapon: r.weapon })
    if (!hit && stop && r.bounces > 0) {
      reflect(r)
      r.bounces--
      continue
    }
    if (!hit && !stop && r.remaining > 0.001) continue
    r.remaining = 0
    if (gun.blast) detonate(s, r, owner, gun, score, sound)
    else if (hit) {
      score(s, owner, hit)
      sound('hit')
    }
    if (s.mode === 'end') return
  }
  s.shots = s.shots.filter((r) => r.remaining > 0.001)
}

// Pool all flight effects in one instanced draw call, shared between viewports.
export function flightMeshes(T, scene) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 2048)
  const obj = new T.Object3D(),
    tint = new T.Color()
  mesh.frustumCulled = false
  scene.add(mesh)
  function bar(x, y, z, tx, ty, tz, w, h, c, light = 1) {
    if (mesh.count >= 2048) return
    obj.position.set((x + tx) / 2, (y + ty) / 2, (z + tz) / 2)
    obj.lookAt(tx, ty, tz)
    obj.scale.set(w, h, Math.hypot(x - tx, y - ty, z - tz) + 0.015)
    obj.updateMatrix()
    mesh.setMatrixAt(mesh.count, obj.matrix)
    mesh.setColorAt(mesh.count++, tint.set(c).multiplyScalar(light))
  }
  return (s) => {
    mesh.count = 0
    for (const t of s.traces) {
      const frac = t.life / t.max,
        gun = arsenal[t.weapon]
      const w = (gun.rocket ? 0.16 : gun.pellets ? 0.035 : 0.078) * Math.sqrt(frac)
      bar(t.x, t.y, t.z, t.tx, t.ty, t.tz, w, w, palette[t.id][0], frac)
    }
    for (const r of s.shots) {
      const gun = arsenal[r.weapon],
        col = palette[r.id][0]
      const v = Math.hypot(r.vx, r.vy, r.vz)
      const dx = r.vx / v,
        dy = r.vy / v,
        dz = r.vz / v
      const stem = (a, b, w, h, c) =>
        bar(r.x - dx * a, r.y - dy * a, r.z - dz * a, r.x - dx * b, r.y - dy * b, r.z - dz * b, w, h, c)
      if (gun.rocket) {
        stem(-0.37, -0.1, 0.19, 0.19, '#fff2a1')
        stem(-0.1, 0.42, 0.29, 0.29, col)
        stem(0.42, 0.69, 0.34, 0.34, '#ff953b')
        stem(0.69, 1.08, 0.14, 0.14, '#fffecd')
      } else if (gun.bow) {
        stem(0, 0.98, 0.054, 0.054, '#fff2aa')
        stem(-0.17, 0.08, 0.12, 0.12, col)
        stem(0.78, 0.97, 0.27, 0.078, col)
      } else if (gun.bounces) {
        stem(-0.35, 0.35, 0.72, 0.11, col)
        stem(-0.23, 0.23, 0.46, 0.14, '#f9ffff')
      } else if (gun.blast) {
        stem(-0.2, 0.2, 0.39, 0.39, '#ffd43a')
        stem(-0.12, 0.12, 0.45, 0.45, col)
      } else {
        const size = gun.pellets ? 0.09 : 0.15
        stem(-0.24, 0.23, size, size, '#fff9ec')
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
