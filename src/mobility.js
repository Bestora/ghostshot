import { cast } from './world.js'

export const eye = (p) => p.y + 1.42 - 0.64 * (p.crouch || 0)
export const centre = (p) => p.y + 1 - 0.44 * (p.crouch || 0)

export function resetMovement(p) {
  p.hook = null
  p.slideUntil = p.slideReady = p.hookReady = p.crouch = p.missUntil = 0
  p.carryX = p.carryZ = p.swimX = p.swimZ = 0
  p.hookHeld = p.slideHeld = false
  p.pad = null
  p.launchedUntil = p.boostedUntil = 0
}

function target(p, time) {
  const dx = Math.sin(p.yaw) * Math.cos(p.pitch),
    dz = -Math.cos(p.yaw) * Math.cos(p.pitch),
    dy = Math.sin(p.pitch)
  const d = cast(p, dx, dz, 26, dy, eye(p))
  if (d >= 26 || d < 1.6) return null
  const x = p.x + dx * d,
    z = p.z + dz * d,
    y = eye(p) + dy * d
  // The upper part of the invisible boundary and the ground are not anchors.
  if (y < 0.08 || (Math.max(Math.abs(x), Math.abs(z)) > 25.99 && y > 5)) return null
  return { x, y, z, start: time }
}

export function mobility(p, a, time, dt, sound) {
  const jump = a.jump && !p.jumpHeld
  const fire = a.hook && !p.hookHeld
  const slide = a.slide && !p.slideHeld
  p.hookHeld = !!a.hook
  p.slideHeld = !!a.slide
  if (p.hook && (jump || fire)) {
    p.hook = null
    if (jump) p.vy = Math.max(p.vy, 7.5)
  } else if (fire && !(p.hookReady > time)) {
    p.hook = target(p, time)
    if (p.hook) {
      sound('echo')
      p.hookReady = time + 3.2 * (p.mods?.includes('coil') ? 0.6 : 1)
      p.slideUntil = 0
      p.grounded = false
      p.missUntil = 0
      p.carryX = p.carryZ = 0
    } else p.missUntil = time + 0.45
  }
  if (p.hook) {
    const h = p.hook,
      dx = h.x - p.x,
      dz = h.z - p.z,
      dy = h.y - eye(p)
    const distance = Math.hypot(dx, dy, dz)
    const age = time - h.start
    // Pull to the visible surface only. A passing deck or a corner can cut the cable.
    if (distance < 1.18 || age > 1.36 || cast(p, dx, dz, 1, dy, eye(p)) < 0.995) {
      p.hook = null
      p.carryX *= 0.42
      p.carryZ *= 0.42
    } else {
      const speed = Math.min(23, 11 + age * 60, 7 + distance * 4)
      p.carryX = (dx / distance) * speed
      p.carryZ = (dz / distance) * speed
      p.vy = (dy / distance) * speed + (dy > 0 ? 5.8 : 1.6)
      p.lock = 0.12
    }
  }
  // A tap gives one slide. The residual velocity carries into a jump or off a ledge.
  const forward = a.forward || 0,
    side = a.side || 0,
    n = Math.hypot(forward, side)
  if (slide && p.grounded && !jump && !p.hook && !(p.slideReady > time) && n > 0.28) {
    const x = (forward * Math.sin(p.yaw) + side * Math.cos(p.yaw)) / n
    const z = (-forward * Math.cos(p.yaw) + side * Math.sin(p.yaw)) / n
    const momentum = Math.max(0, x * (p.carryX || 0) + z * (p.carryZ || 0))
    const speed = Math.min(20, 12 + momentum * 0.55 + (p.turbo > time ? 2 : 0))
    p.carryX = x * speed
    p.carryZ = z * speed
    p.slideUntil = time + 0.72
    p.slideReady = time + 1.08
    sound('click')
  }
  if (!p.grounded || jump) p.slideUntil = 0
  const low = p.slideUntil > time
  p.crouch = Math.min(1, Math.max(0, (p.crouch || 0) + dt * (low ? 9 : -8)))
}
