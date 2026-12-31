import { layouts } from './layouts/index.js'
import { aliens } from './aliens.js'
import { dinosaurs } from './dinos.js'
import { cast } from './world.js'

// The display and physics sample the same schedule, including during killcam playback.
const targets = [
  [
    [-5, 9],
    [15, -11],
    [-16, 1],
    [16, 15],
    [-1, -2],
    [13, 1],
  ],
  [
    [-13, -5],
    [3, 9],
    [15, -9],
    [-5, 17],
    [0, -4],
    [-14, -7],
  ],
]
export function schedule(s, time = s.time) {
  const beams = []
  if (s.aliens && time >= s.alienAt) {
    const stops = layouts[s.activeArena]?.pads ?? targets[s.activeArena || 0]
    const t = time - s.alienAt
    for (const offset of [0, 3]) {
      const leg = Math.floor(t / 9)
      const age = t % 9
      const f = Math.min(1, age / 3)
      const mix = f * f * (3 - 2 * f)
      const [x, z] = stops[(leg + offset) % stops.length]
      const [tx, tz] = stops[(leg + 1 + offset) % stops.length]
      beams.push({ x: x + (tx - x) * mix, z: z + (tz - z) * mix, radius: 2.5, age })
    }
  }
  let stomp
  if (s.dinosaurs && time >= s.dinoAt) {
    const age = (time - s.dinoAt) % 10
    const radius = (age - 1.5) * 11
    stomp = { x: 0, z: -24, age, radius: radius > 0 && radius <= 52 ? radius : 0 }
  }
  return { beams, stomp }
}

export function hazard(p, events, time) {
  const { beams, stomp } = events
  if (stomp?.radius && p.grounded && p.y < 0.3 && !(p.lastStomp > time - stomp.age)) {
    if (Math.abs(Math.hypot(p.x - stomp.x, p.z - stomp.z) - stomp.radius) < 0.8) {
      p.lastStomp = time
      p.vy = 7.6
      p.grounded = false
      p.lock = 0.18
    }
  }
  p.beamed = false
  for (const beam of beams) {
    if (beam.age < 5 || beam.age >= 8 || Math.hypot(beam.x - p.x, beam.z - p.z) > beam.radius) continue
    if (p.y > 7.5 || cast(p, 0, 0, 9 - p.y, 1, p.y + 0.2) < 9 - p.y) continue
    p.beamed = true
    p.vy = Math.min(7, (6.8 - p.y) * 3) + 0.45
    p.grounded = false
    p.lock = 0.14
    break
  }
}

export function eventModels(T, scene) {
  let ships, rex
  return (s, time) => {
    if (!s.aliens && !s.dinosaurs && !ships && !rex) return
    const { beams, stomp } = schedule(s, time)
    if (s.aliens && !ships) ships = aliens(T, scene)
    if (s.dinosaurs && !rex) rex = dinosaurs(T, scene)
    ships?.(time, s.aliens, beams)
    rex?.(time, !!stomp, stomp ? [stomp] : [])
  }
}
