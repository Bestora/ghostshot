import { eye, centre } from './mobility.js'
import { pufferRadius, wildProjectile, wildTrail } from './wildFlight.js'
import { arsenal } from './arsenal.js'
import { cast, solids } from './world.js'
import { palette } from './art.js'

function aim(r, p, speed, yaw, pitch) {
  r.x = p.x
  r.y = eye(p) - 0.07
  r.z = p.z
  r.vx = Math.sin(yaw) * speed * Math.cos(pitch)
  r.vz = -Math.cos(yaw) * speed * Math.cos(pitch)
  r.vy = speed * Math.sin(pitch)
}

export function shoot(s, p, draw = 0) {
  const gun = arsenal[p.weapon]
  if (gun.melee) return
  const ammo = p.rounds > 0 ? p.ammo : null
  if (ammo && --p.rounds === 0) p.ammo = null
  const speed = gun.speed + (gun.bow ? draw * 29 : 0)
  const pitch = p.pitch + (p.weapon === 8 ? 0.28 : gun.comet ? 0.16 : gun.frog ? 0.06 : 0)
  const count = gun.swarm || gun.scoops ? 3 : gun.helix ? 2 : gun.pellets || 1
  const copies = ammo === 'twins' ? 2 : 1
  for (let i = 0; i < count; i++) {
    const spread = gun.swarm
      ? (i - 1) * 0.195
      : gun.pellets
        ? (i / 3 - 1) * gun.spread
        : (Math.random() - 0.5) * (gun.spread || 0)
    for (let copy = 0; copy < copies; copy++) {
      const offset = copies === 2 ? (copy ? 0.048 : -0.048) : 0
      const r = {
        weapon: p.weapon,
        id: p.id,
        remaining: gun.range,
        jet: p.mods?.includes('jet'),
        rapid: p.rapid > s.time,
        ammo,
        bounces: (gun.bounces || 0) + (p.mods?.includes('bank') ? 1 : 0) + (ammo === 'rubber' ? 2 : 0),
        strand: gun.helix ? 2 * i - 1 : 0,
      }
      aim(r, p, speed, p.yaw + spread + offset, pitch)
      if (gun.scoops) Object.assign(r, { scoop: i, delay: i * 0.095, offset })
      if (gun.frog) r.hops = 3
      s.shots.push(r)
    }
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
  return axis
}
// A vertical blast under a bridge has zero horizontal range. Test the
// complete segment in world space so the ceiling still blocks it.
function exposed(r, p) {
  return cast(r, p.x - r.x, p.z - r.z, 1, centre(p) - r.y, r.y) >= 1
}
function collide(s, r, owner, gun) {
  const radius = gun.puffer ? pufferRadius(r) + 0.37 : (gun.hitRadius ?? (gun.rocket ? 1 : 0.78))
  for (const p of s.horde?.enemies || s.players) {
    if (p === owner || p.dead || p.immune) continue
    const d = Math.hypot(p.x - r.x, p.z - r.z)
    if (
      d > radius ||
      Math.abs(r.y - centre(p)) > (gun.puffer ? radius + 0.34 : 1.01 - 0.44 * (p.crouch || 0))
    )
      continue
    if (exposed(r, p)) return p
  }
}
function detonate(s, r, owner, gun, score, sound) {
  const size = r.ammo === 'blast' ? (gun.blast ? gun.blast + 0.75 : 2.2) : gun.blast
  s.blast = { x: r.x, y: r.y, z: r.z, life: 0.28, size }
  sound('hit')
  for (const o of s.horde?.enemies || s.players) {
    const d = Math.hypot(o.x - r.x, o.z - r.z)
    if (o === owner || o.dead || o.immune || Math.hypot(d, centre(o) - r.y) > size) continue
    if (!exposed(r, o)) continue
    score(s, owner, o, r.weapon, r.secondary)
    if (s.mode === 'end' || (s.gunGame && o.dead)) break
  }
}

// The three seekers have individual lock cones. A wall, immunity or moving
// out of the cone breaks the lock without giving away a target through cover.
function seek(s, r, owner, dt) {
  let nearest = 14
  let target
  for (const p of s.horde?.enemies || s.players) {
    if (p === owner || p.dead || p.immune) continue
    const x = p.x - r.x,
      z = p.z - r.z,
      y = centre(p) - r.y
    const d = Math.hypot(x, y, z)
    if (d < 0.01 || d >= nearest || x * r.vx + y * r.vy + z * r.vz < 0.86 * arsenal[r.weapon].speed * d)
      continue
    if (cast(r, x, z, 1, y, r.y) < 1) continue
    nearest = d
    target = p
  }
  if (!target) return
  const speed = arsenal[r.weapon].speed
  const blend = 1 - Math.exp(-4.4 * dt)
  const k = (speed * blend) / nearest
  r.vx = (1 - blend) * r.vx + (target.x - r.x) * k
  r.vy = (1 - blend) * r.vy + (centre(target) - r.y) * k
  r.vz = (1 - blend) * r.vz + (target.z - r.z) * k
  accelerate(r, speed / Math.hypot(r.vx, r.vy, r.vz))
}

function accelerate(r, factor) {
  r.vx *= factor
  r.vy *= factor
  r.vz *= factor
}

// Offset the ray around its original axis, in its local right/up plane.
function helix(r, d) {
  const phase = d * 1.4
  const radius = r.strand * Math.min(0.48, d * 0.3)
  const side = radius * Math.cos(phase)
  const up = radius * Math.sin(phase)
  const flat = Math.hypot(r.vx, r.vz),
    v = Math.hypot(flat, r.vy)
  return {
    x: (-r.vz * side - (r.vx * r.vy * up) / v) / flat,
    z: (r.vx * side - (r.vz * r.vy * up) / v) / flat,
    y: (up * flat) / v,
  }
}

function refract(s, r, timeLeft) {
  for (let i = -2; i <= 2; i++) {
    const turn = i * 0.145,
      c = Math.cos(turn),
      d = Math.sin(turn)
    s.shots.push({ ...r, vx: r.vx * c - r.vz * d, vz: r.vz * c + r.vx * d, shard: i + 2, timeLeft })
  }
  r.remaining = 0
}

// Pop at a fixed distance or against cover. Each kernel starts on the
// exposed side of the impact and must clear its own path through the map.
function pop(s, r, timeLeft) {
  const angle = Math.atan2(r.vx, -r.vz)
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * Math.PI) / 4
    s.shots.push({
      ...r,
      vx: Math.sin(a) * 18,
      vz: -Math.cos(a) * 18,
      vy: r.y < 0.7 ? 2 : 0,
      kernel: i,
      timeLeft,
    })
  }
  r.remaining = 0
}

const popAt = 6
const splitAt = 3.2
const returnAt = 14

// A curved or bouncing flight can use several line segments during one frame.
// Each segment is tested against the world and the players before continuing.
function advance(s, r, owner, gun, time, score, sound, rate) {
  const gravity = (gun.gravity || 0) * (s.gravityScale ?? 1)
  while (time > 1e-7 && r.remaining > 0.001) {
    const traveled = gun.range - r.remaining
    if (gun.swarm) seek(s, r, owner, time)
    if (r.returning) {
      const x = owner.x - r.x,
        y = eye(owner) - 0.07 - r.y,
        z = owner.z - r.z
      const d = Math.hypot(x, y, z)
      if (d < 0.35 || owner.dead) {
        r.remaining = 0
        return
      }
      r.vx = (x * gun.speed) / d
      r.vy = (y * gun.speed) / d
      r.vz = (z * gun.speed) / d
      time = Math.min(time, d / gun.speed)
    }
    const speed = gun.helix || gun.swarm || r.returning ? gun.speed : Math.hypot(r.vx, r.vz)
    let distance = Math.min(r.remaining, time * speed)
    if (gun.popcorn && r.kernel == null) distance = Math.min(distance, popAt - traveled)
    if (gun.prism && r.shard == null) distance = Math.min(distance, splitAt - traveled)
    if (gun.saw && !r.returning) distance = Math.min(distance, returnAt - traveled)
    if (gun.helix || gun.frog) distance = Math.min(distance, 0.55)
    const interval = distance / speed
    let x = r.vx * interval,
      z = r.vz * interval,
      y = (r.vy - gravity * interval * 0.5) * interval
    if (gun.helix) {
      const a = helix(r, traveled),
        b = helix(r, traveled + distance)
      x += b.x - a.x
      z += b.z - a.z
      y += b.y - a.y
    }
    // cast accepts a parametric segment. This includes nearly vertical return flights.
    const wall = cast(r, x, z, 1.001, y, r.y)
    const stop = wall <= 1
    const length = Math.hypot(x, y, z)
    const fraction = stop ? Math.max(0, wall - 0.022 / Math.max(0.022, length)) : 1
    const steps = Math.max(1, Math.ceil((length * fraction) / 0.34))
    // Skip the muzzle end of a new trail to keep the owner's camera clear.
    const near = Math.max(0, 0.9 - traveled) / Math.max(distance, 1e-6)
    const origin = { x: r.x + x * near, y: r.y + y * near, z: r.z + z * near }
    let hit,
      completed = fraction
    for (let i = 0; i < steps; i++) {
      r.x += (x * fraction) / steps
      r.y += (y * fraction) / steps
      r.z += (z * fraction) / steps
      hit = collide(s, r, owner, gun)
      if (hit) {
        completed *= (i + 1) / steps
        break
      }
    }
    if (r.returning && Math.hypot(owner.x - r.x, eye(owner) - 0.07 - r.y, owner.z - r.z) < 0.7 && !hit) {
      r.remaining = 0
      return
    }
    const used = Math.min(1, wall)
    time -= interval * used
    r.vy -= gravity * interval * used
    r.remaining -= distance * used
    const life = gun.rocket || gun.comet ? 0.58 : gun.pellets || gun.swarm || gun.prism ? 0.28 : 0.42
    if (completed > near)
      s.traces.push({
        ...origin,
        id: r.id,
        tx: r.x,
        ty: r.y,
        tz: r.z,
        life,
        max: life,
        weapon: r.weapon,
        shard: r.shard,
        strand: r.strand,
        returning: r.returning,
        ammo: r.ammo,
        kernel: r.kernel,
        scoop: r.scoop,
      })
    if (!hit && r.remaining > 0.001) {
      if (stop && (r.bounces > 0 || (r.hops > 0 && r.vy < 0))) {
        const axis = reflect(r)
        if (axis === 'vy' && r.vy > 0 && r.hops > 0) {
          r.hops--
          r.vy = 9.6
          continue
        }
        if (r.bounces > 0) {
          if (gun.flipper) accelerate(r, 1.18)
          r.bounces--
          continue
        }
      }
      if (gun.saw && !r.returning && (stop || traveled + distance >= returnAt - 1e-6)) {
        r.returning = true
        continue
      }
      if (gun.popcorn && r.kernel == null && (stop || traveled + distance >= popAt - 1e-6)) {
        pop(s, r, time)
        return
      }
      if (stop && gun.plunger) {
        // Count real match seconds here, regardless of projectile-speed modifiers.
        r.fuse = 1 - time / rate
        return
      }
      if (!stop && gun.prism && r.shard == null && traveled + distance >= splitAt - 1e-6) {
        refract(s, r, time)
        return
      }
      if (!stop) continue
    }
    r.remaining = 0
    if (gun.blast || r.ammo === 'blast') detonate(s, r, owner, gun, score, sound)
    else if (hit) {
      score(s, owner, hit, r.weapon)
      sound('hit')
    }
    return
  }
}

export function fly(s, dt, score, sound) {
  s.traces = s.traces.filter((t) => (t.life -= dt) > 0)
  if (s.blast) s.blast.life -= dt
  // Fragments appended during this pass inherit only the unused flight time.
  for (const r of s.shots) {
    const owner = s.players.find((o) => o.id === r.id)
    if (!owner || (s.gunGame && !r.secondary && owner.weapon !== r.weapon)) {
      r.remaining = 0
      continue
    }
    const gun = arsenal[r.weapon]
    let elapsed = dt
    if (r.delay > 0) {
      // Each scoop leaves from the current muzzle, so a sweeping burst can
      // catch several runners. A death or weapon switch cancels queued shots.
      if (owner.dead || owner.down || owner.out || owner.weapon !== r.weapon) {
        r.remaining = 0
        continue
      }
      r.delay -= dt
      if (r.delay > 0) continue
      elapsed = -r.delay
      aim(r, owner, gun.speed, owner.yaw + r.offset, owner.pitch)
    }
    if (r.fuse != null) {
      r.fuse -= dt
      if (r.fuse > 0) continue
      r.remaining = 0
      detonate(s, r, owner, gun, score, sound)
    } else {
      const rate =
        s.speed *
        (r.jet ? 1.4 : 1) *
        (s.flightScale ?? 1) *
        (r.rapid ? 2 : 1) *
        (r.ammo === 'nitro' ? 1.6 : 1)
      const time = r.timeLeft ?? elapsed * rate
      r.timeLeft = undefined
      advance(s, r, owner, gun, time, score, sound, rate)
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
    for (const r of s.shots) {
      const gun = arsenal[r.weapon],
        col = palette[r.id][0]
      if (r.fuse == null && gun.range - r.remaining < (gun.comet || gun.rocket ? 1.65 : 0.9)) continue
      const v = Math.hypot(r.vx, r.vy, r.vz)
      const dx = r.vx / v,
        dy = r.vy / v,
        dz = r.vz / v
      const stem = (a, b, w, h, c) =>
        bar(r.x - dx * a, r.y - dy * a, r.z - dz * a, r.x - dx * b, r.y - dy * b, r.z - dz * b, w, h, c)
      if (wildProjectile(r, gun, col, s.time, stem, bar)) continue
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
    for (const t of s.traces) {
      const frac = t.life / t.max,
        gun = arsenal[t.weapon]
      if (wildTrail(t, gun, palette[t.id][0], frac, bar)) continue
      const w = (gun.rocket ? 0.16 : gun.pellets ? 0.035 : 0.078) * Math.sqrt(frac)
      bar(t.x, t.y, t.z, t.tx, t.ty, t.tz, w, w, palette[t.id][0], frac)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
