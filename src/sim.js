import { startCrates, tickCrates, trade } from './crates.js'
import { tickGadgets, useGadget } from './secondary.js'
import { layouts, underwater } from './layouts/index.js'
import { swim, swimBot } from './swim.js'
import { installMovers, moveDecks } from './movers.js'
import { startDirector, tickDirector } from './scenarios.js'
import { schedule, hazard } from './events.js'
import { initProps, stepProps } from './props.js'
import { startRogue, pick, eliminate } from './rogue.js'
import { startHorde, stepHorde } from './horde.js'
import { maps } from './themes/index.js'
import { centre, mobility, resetMovement } from './mobility.js'
import { usePlate } from './routes.js'
import { shoot, fly } from './flight.js'
import { stock, collect } from './pickups.js'
import { arsenal, stages, enableGunGame } from './arsenal.js'
import { configure, free, fit, refuges, cast, parkour, streetYaw } from './world.js'
export { free } from './world.js'
const spawns = [
  [-9, 9],
  [9, -9],
  [9, 9],
  [-9, -9],
]
export function moveToStreet(p) {
  if (fit(p.x, p.z, p.y ?? 0)) return
  for (let dist = 0.25; dist < 9; dist += 0.25)
    for (let i = 0; i < 32; i++) {
      const x = p.x + Math.sin((i * Math.PI) / 16) * dist,
        z = p.z + Math.cos((i * Math.PI) / 16) * dist
      if (free(x, z)) {
        Object.assign(p, { x, z, y: 0, immune: 3 })
        return
      }
    }
}
export function spawn(i, arena) {
  const [x, z] = layouts[arena]?.starts[i] ?? spawns[i]
  const player = {
    x,
    z,
    y: 0,
    vy: 0,
    yaw: Math.atan2(-x, z),
    pitch: 0,
    cool: 0,
    immune: 1,
    dead: 0,
    pulse: 0,
    grounded: true,
    boostX: 0,
    boostZ: 0,
    wall: 0,
    usedWall: 0,
    draw: 0,
    jumpHeld: false,
    warpUntil: 0,
    warpHeld: false,
    roll: 0,
    lock: 0,
    item: null,
    secondaryHeld: false,
    ammo: null,
    rounds: 0,
    skateX: undefined,
    skateZ: undefined,
    bladeAt: null,
    revealedUntil: 0,
    impactAt: null,
  }
  resetMovement(player)
  return player
}
// Underwater starts look at the pearl under the arch.
function faceLandmark(p) {
  p.yaw = Math.atan2(-p.x, p.z)
  p.pitch = Math.atan2(5.2, Math.max(6, Math.hypot(p.x, p.z)))
}
export function start(s) {
  s.impact ??= true
  s.visibility ??= 0
  s.speed ??= 1
  s.activeArena = maps[s.arena] ? s.arena : 0
  s.theme = maps[s.activeArena].key
  s.horde = null
  s.rogue = s.nextMode === 'rogue'
  configure(s.activeArena)
  s.players = s.slots.flatMap((source, id) =>
    source === null ? [] : [{ ...spawn(id, s.activeArena), source, id, score: 0 }],
  )
  if (s.players.length === 1 && s.nextMode !== 'horde') {
    const id = s.players[0].id === 0 ? 1 : 0
    s.players.push({ ...spawn(id, s.activeArena), id, source: 'bot', score: 0 })
  }
  for (const p of s.players) {
    moveToStreet(p)
    p.mods = []
    if (underwater(s.activeArena)) faceLandmark(p)
    else if (layouts[s.activeArena]) p.yaw = streetYaw(p.x, p.z)
  }
  s.decoys = []
  s.shocks = []
  s.traces = []
  s.mode = 'play'
  s.time = 0
  stock(s, free)
  startDirector(s)
  installMovers(s)
  initProps(s)
  s.blast = null
  s.gunGame = false
  s.shots = []
  if (s.rogue) startRogue(s)
  else if (s.nextMode === 'horde') {
    for (const p of s.players) p.weapon = 2
    s.goal = 5
    startHorde(s)
  } else if (s.nextMode !== 'classic') enableGunGame(s)
  else {
    s.goal = s.scoreLimit || 5
    for (const p of s.players) p.weapon = 0
  }
  startCrates(s)
}
// Use match time so pauses do not consume a reveal. Each finalist has their own clock.
function bladePulse(s, p) {
  if (!s.gunGame || p.weapon !== stages.at(-1)) return
  if (p.bladeAt == null) p.bladeAt = s.time + 3 + Math.random() * 4
  if (s.time >= p.bladeAt) {
    p.revealedUntil = s.time + 0.5
    p.bladeAt = s.time + 3 + Math.random() * 4
  }
}

export function scanActive(s, p) {
  if (s.horde || p.dead) return false
  return s.visibility === 3 || (s.visibility === 1 && p.pulse > 0) || (!s.visibility && p.pulse > 5.6)
}

export function visibleTo(s, viewer, other) {
  if (viewer === other || other.dead) return false
  if (s.horde || s.visibility === 2 || s.time < other.revealedUntil || scanActive(s, viewer)) return true
  return !s.visibility && (s.time - other.lastFire < 0.31 || other.pulse > 5.6)
}
export function respawn(p, players, water = false) {
  const foes = players.filter((o) => o !== p && o.dead <= 0)
  let best = -Infinity,
    spot
  for (const [x, z] of refuges) {
    let nearest = 40,
      exposed = 0
    for (const o of foes) {
      const d = Math.hypot(o.x - x, o.z - z)
      nearest = Math.min(nearest, d)
      if (
        d < 0.1 ||
        (water
          ? cast({ x, z }, o.x - x, o.z - z, 1, centre(o) - 1.42) >= 0.999
          : cast({ x, z }, (o.x - x) / d, (o.z - z) / d, d) >= d)
      )
        exposed++
    }
    const safety =
      Math.min(23, nearest) -
      exposed * 11 -
      (nearest < 10 ? 40 : 0) -
      (Math.hypot(p.x - x, p.z - z) < 9 ? 14 : 0) +
      Math.random() * 5
    if (safety > best) {
      best = safety
      spot = [x, z]
    }
  }
  const [x, z] = spot
  Object.assign(p, spawn(0), {
    x,
    z,
    yaw: streetYaw(x, z),
    immune: 3,
    aim: 0,
    shield: 0,
    turbo: 0,
    rapid: 0,
  })
  if (water) faceLandmark(p)
}
function bot(s, p, dt) {
  if (underwater(s.activeArena)) return swimBot(s, p, dt)
  const others = (s.horde?.enemies || s.players).filter((o) => o !== p && !o.dead)
  if (!s.horde) others.push(...(s.decoys || []).filter((o) => o.id !== p.id))
  const dist = (o) => Math.hypot(o.x - p.x, o.z - p.z)
  const o = others.sort((a, b) => dist(a) - dist(b))[0]
  if (!o) return {}
  const d = Math.max(0.001, dist(o))
  const slope = (o.y - p.y) / d
  const visible = cast(p, (o.x - p.x) / d, (o.z - p.z) / d, d, slope) >= d
  const aim = Math.atan(slope) + (arsenal[p.weapon].bow ? d * 0.003 : 0)
  p.pitch += (aim - p.pitch) * Math.min(1, dt * 4)
  let angle = Math.atan2(o.x - p.x, p.z - o.z) - p.yaw
  angle = Math.atan2(Math.sin(angle), Math.cos(angle))
  p.yaw += Math.sign(angle) * Math.min(Math.abs(angle), dt * 2.1)
  p.aim = visible ? (p.aim || 0) + dt : 0
  const fire = p.aim > [3.4, 2.1, 1.2][s.difficulty] && Math.abs(angle) < 0.2
  if (fire) {
    p.aim = 0
    p.yaw += (Math.random() - 0.5) * [0.65, 0.36, 0.19][s.difficulty]
  }
  if (arsenal[p.weapon].bow && fire) p.hold = s.time + 0.85
  return {
    forward: d > (arsenal[p.weapon].melee ? 1.3 : 6) ? 0.85 : -0.15,
    side: visible ? Math.sin(s.time * 1.35) * 0.48 : 0.58,
    fire: fire || p.hold > s.time,
    jump: !visible && s.time % 1.35 < 0.1,
  }
}
export function step(s, dt, controls, sound) {
  s.time += dt
  tickCrates(s)
  tickGadgets(s)
  moveDecks(s)
  if (!s.director) startDirector(s)
  tickDirector(s, sound)
  const events = schedule(s)
  s.gravityScale = events.gravity
  s.flightScale = events.flight
  if (s.props) stepProps(s, dt, events)
  fly(s, dt, score, sound)
  if (s.horde) stepHorde(s, dt, sound)
  if (s.mode === 'end') return
  const water = underwater(s.activeArena)
  for (const p of s.players) {
    if (p.down || p.out) continue
    if (p.dead > 0) {
      p.dead -= dt
      if (p.dead <= 0) respawn(p, s.players, water)
      continue
    }
    bladePulse(s, p)
    const a = p.source === 'bot' ? bot(s, p, dt) : controls(p)
    if (s.rogue) pick(s, p, a)
    if (!s.gunGame && !s.rogue && a.switch && !p.switching) {
      p.draw = 0
      p.mods = []
      p.weapon = (p.weapon + 1) % arsenal.length
      p.cool = 0.22
    }
    p.switching = a.switch
    if (!trade(s, p, a, sound)) usePlate(s, p, a, sound)
    hazard(p, events, s.time)
    p.zoom = a.zoom && arsenal[p.weapon].scope
    p.yaw += (a.turn || 0) * dt * 3.1 * s.sensitivity * (p.zoom ? 0.4 : 1)
    const tilt = water ? 1.25 : 0.85
    p.pitch = Math.max(-tilt, Math.min(tilt, p.pitch + (a.look || 0) * dt * 2 * s.sensitivity))
    const dx = Math.sin(p.yaw),
      dz = -Math.cos(p.yaw)
    // Underwater there is no grapple, slide or wall run.
    if (water) swim(p, a, s.time, dt, sound)
    else {
      mobility(p, a, s.time, dt, sound)
      parkour(p, a, dt, s.time, sound, events)
    }
    collect(s, p, sound)
    useGadget(s, p, a, sound)
    p.cool = Math.max(0, p.cool - dt)
    p.immune = Math.max(0, p.immune - dt)
    p.pulse = Math.max(0, p.pulse - dt)
    const scan = s.visibility === 1 && p.echoCharge && !p.echoHeld
    if (a.echo && !p.pulse && (!s.visibility || scan)) {
      p.pulse = scan ? 1.4 : 7
      if (scan) p.echoCharge = false
      sound('echo')
    }
    p.echoHeld = !!a.echo
    if (p.cool) continue
    const gun = arsenal[p.weapon]
    if (gun.bow && a.fire) {
      p.draw = Math.min(1, (p.draw || 0) + dt * 1.25)
      continue
    }
    if (!a.fire && !p.draw) continue
    p.cool =
      (gun.delay * (p.mods?.includes('fast') ? 0.8 : 1) * (p.rapid > s.time ? 0.62 : 1)) /
      (1 + (p.tempo || 0))
    if (s.impact && s.time - (p.lastFire ?? -1) > 0.4) {
      p.burstAt = s.time
      p.burstWeapon = p.weapon
    }
    p.lastFire = s.time
    p.immune = 0
    sound('shot')
    if (gun.melee) {
      let reach = gun.range,
        victim
      for (const o of s.horde?.enemies || s.players) {
        if (o === p || o.dead || o.immune) continue
        const x = o.x - p.x,
          z = o.z - p.z,
          d = Math.hypot(x, z)
        const height = o.y - p.y
        const range = Math.hypot(d, height)
        if (range > reach) continue
        if (water) {
          // A target can be directly above or below the diver. Use the full
          // look vector and a 3D sight line, including cover under a shell.
          const facing = (x * dx + z * dz) * Math.cos(p.pitch) + height * Math.sin(p.pitch)
          if (facing < 0.32 * range || cast(p, x, z, 1, height, centre(p)) < 0.999) continue
        } else {
          if (x * dx + z * dz < 0.32 * d) continue
          if (d > 0 && cast(p, x / d, z / d, d, height / d) < d - 0.03) continue
        }
        victim = o
        reach = water ? range : d
      }
      if (victim) {
        score(s, p, victim)
        sound('hit')
      }
      if (s.mode === 'end') return
      continue
    }
    shoot(s, p, p.draw || 0)
    p.draw = 0
  }
}

function score(s, p, target, weapon = p.weapon, secondary = false) {
  if (s.horde) {
    if (--target.hp <= 0) {
      target.dead = true
      p.score++
      p.hit = s.time
      if (s.impact) {
        p.impactAt = s.time
        p.struck = false
      }
    }
    return
  }
  if (target.shield > s.time) {
    target.shield = 0
    target.immune = 0.45
    target.pickup = 'GEBLOCKT'
    target.got = s.time
    return
  }
  target.dead = 1.6
  target.killer = p.id
  target.lethalWeapon = secondary ? p.weapon : weapon
  p.hit = s.time
  if (s.impact) {
    p.impactAt = target.impactAt = s.time
    target.struck = true
    p.struck = false
  }
  if (secondary && s.gunGame) return
  if (s.rogue) return eliminate(s, p, target)
  if (++p.score >= s.goal) {
    s.winner = p.id
    s.mode = 'end'
    return
  }
  if (s.gunGame) {
    p.mods = []
    p.weapon = s.stages[p.score]
    p.cool = 0.38
  }
}
