import { aliens } from './aliens.js'
import { dinosaurs } from './dinos.js'
import { cast } from './world.js'
import { paths } from './movers.js'
import { plates } from './routes.js'
import { partyModels } from './partyModels.js'
import { ammoTypes } from './arsenal.js'
import { equipAmmo } from './pickups.js'

const tau = 2 * Math.PI
// A cue is immutable once it begins. All randomness is chosen before the warning.
export function schedule(s, time = s.time, cue = s.director?.current) {
  const e = { beams: [], stomp: undefined, gravity: 1, flight: 1 }
  if (!cue || time < cue.start || time >= cue.end) return e
  const { id, start, end, seed } = cue,
    age = time - start
  const fade = Math.min(1, age * 2, (end - time) * 1.5)
  Object.assign(e, { id, age, start, seed, fade })
  const stops = plates(s.activeArena)
  if (id === 'moon') e.gravity = 1 - 0.7 * fade
  if (id === 'slowMo') e.flight = 1 - 0.62 * fade
  if (id === 'aliens') {
    for (const offset of [0, Math.floor(stops.length / 2)]) {
      const f = Math.min(1, age / 3)
      const mix = f * f * (3 - 2 * f)
      const [x, z] = stops[(seed + offset) % stops.length]
      const [tx, tz] = stops[(seed + 1 + offset) % stops.length]
      e.beams.push({ x: x + (tx - x) * mix, z: z + (tz - z) * mix, radius: 2.5, age })
    }
  } else if (id === 'dinosaurs') {
    const radius = (age - 1.5) * 11
    e.stomp = { x: 0, z: -24, age, radius: radius > 0 && radius <= 52 ? radius : 0 }
  } else if (id === 'ducks') {
    e.ducks = []
    paths(s.activeArena).forEach(([x, z, u, v], i) => {
      for (let j = 0; j < 3; j++) {
        const a = age * 1.35 + i * 2.7 + seed - j * 0.57
        const f = 0.5 + Math.sin(a) * 0.5
        const yaw = Math.atan2(u - x, v - z) + (Math.cos(a) < 0 ? Math.PI : 0)
        e.ducks.push({ x: x + (u - x) * f, z: z + (v - z) * f, yaw, scale: (j ? 0.65 : 1) * fade })
      }
    })
  } else if (id === 'geysers') {
    e.jets = stops.map(([x, z], i) => {
      const phase = (age + ((seed + i) % 4)) % 3.5
      return { x, z, height: Math.max(0, Math.min(1, (phase - 1) * 4, (2.75 - phase) * 3)) * fade }
    })
  } else if (id === 'jelly') {
    e.pools = s.pickups.filter((o, i) => !o.y && i % 2 === seed % 2 && i < 18)
  } else if (id === 'gust') {
    const a = ((seed % 8) * tau) / 8
    e.windX = Math.sin(a)
    e.windZ = Math.cos(a)
  } else if (id === 'vortex') {
    const a = seed + age * 0.54
    e.x = Math.sin(a) * 8
    e.z = Math.cos(a) * 8
  }
  return e
}

function launch(p, speed) {
  p.vy = speed
  p.grounded = false
  p.lock = 0.18
}

export function hazard(p, e, time) {
  const { beams, stomp } = e
  if (stomp?.radius && p.grounded && p.y < 0.3 && !(p.lastStomp >= e.start)) {
    if (Math.abs(Math.hypot(p.x - stomp.x, p.z - stomp.z) - stomp.radius) < 0.8) {
      p.lastStomp = time
      launch(p, 7.6)
    }
  }
  p.beamed = false
  for (const beam of beams) {
    if (beam.age < 5 || beam.age >= 8 || Math.hypot(beam.x - p.x, beam.z - p.z) > beam.radius) continue
    if (p.y > 7.5 || cast(p, 0, 0, 9 - p.y, 1, p.y + 0.2) < 9 - p.y) continue
    p.beamed = true
    launch(p, Math.min(7, (6.8 - p.y) * 3) + 0.45)
    break
  }
  if (e.id === 'moon' && p.liftAt !== e.start) {
    p.liftAt = e.start
    if (p.grounded) launch(p, 7.4)
  }
  if (e.id === 'jackpot' && p.prizeAt !== e.start) {
    p.prizeAt = e.start
    equipAmmo(p, ammoTypes[e.seed % ammoTypes.length], time)
  }
  if (e.id === 'ducks' && p.y < 1.1 && !(p.duckUntil > time)) {
    for (const d of e.ducks) {
      if (d.scale < 0.25 || Math.hypot(p.x - d.x, p.z - d.z) > d.scale + 0.4) continue
      p.boostX = Math.sin(d.yaw) * 12
      p.boostZ = Math.cos(d.yaw) * 12
      launch(p, 7)
      p.duckUntil = time + 0.85
      break
    }
  }
  if (
    e.id === 'geysers' &&
    p.y < 1 &&
    p.vy <= 0 &&
    e.jets.some((j) => j.height > 0.3 && Math.hypot(p.x - j.x, p.z - j.z) < 1.9)
  )
    launch(p, 14)
}

export function eventModels(T, scene) {
  let ships, rex, party
  return (s, time, cue) => {
    const e = schedule(s, time, cue)
    if (e.beams.length && !ships) ships = aliens(T, scene)
    if (e.stomp && !rex) rex = dinosaurs(T, scene)
    ships?.(time, !!e.beams.length, e.beams)
    rex?.(time, !!e.stomp, e.stomp ? [e.stomp] : [])
    if (e.id && !party) party = partyModels(T, scene)
    party?.(e)
  }
}
