import { test, expect } from '@playwright/test'
import { step, start, free, moveToStreet, visibleTo } from '../src/sim.js'
import { stages } from '../src/arsenal.js'
test('weapon progression and new streets', () => {
  const s = { slots: [0, 1, null, null], sensitivity: 1 }
  start(s)
  for (let i = 0; i < stages.length; i++) {
    const [a, b] = s.players
    Object.assign(a, { x: 0, z: 0, pitch: 0, yaw: 0, immune: 0, cool: 0 })
    Object.assign(b, { x: 0, z: i === stages.length - 1 ? -2 : -4, dead: 0, immune: 0 })
    step(
      s,
      0.01,
      (p) => ({ fire: p === a }),
      () => {},
    )
    for (let n = 0; n < 26 && s.mode === 'play'; n++)
      step(
        s,
        0.02,
        () => ({}),
        () => {},
      )
    expect(a.score).toBe(i + 1)
  }
  expect(s.mode).toBe('end')
  expect(s.winner).toBe(0)
  let failures = 0
  for (let x = -19; x <= 19; x += 0.5)
    for (let z = -19; z <= 19; z += 0.5) {
      const t = { x, z }
      moveToStreet(t)
      if (!free(t.x, t.z)) failures++
    }
  expect(failures).toBe(0)
})

import { parkour, cast, configure, refuges, fit } from '../src/world.js'
import { spawn, respawn } from '../src/sim.js'
import { shoot, fly } from '../src/flight.js'
import { stock, collect, bonuses } from '../src/pickups.js'
const silent = () => {}

test('walk upstairs, shoot under the Skybridge, run and jump off the wall', () => {
  configure(0)
  const p = { ...spawn(0), x: 8.35, z: 2, yaw: 0 }
  for (let i = 0; i < 72; i++) parkour(p, { forward: 1 }, 1 / 60, i / 60, silent)
  expect(p.y).toBe(3.2)
  expect(cast({ x: -6, z: 0 }, 0, 1, 7)).toBe(7)
  const t = { ...spawn(0), x: 3, z: 2.5, yaw: 0 }
  for (let i = 0; i < 13; i++) parkour(t, { forward: 1, jump: i === 0 }, 1 / 60, i / 60, silent)
  expect(t.wall).not.toBe(0)
  parkour(t, { forward: 1, jump: true }, 1 / 60, 13 / 60, silent)
  expect(t.boostX).toBeLessThan(0)
  expect(t.vy).toBeGreaterThan(9)
})
test('speed, charged bow, strict visibility and projectiles stopped by cover', () => {
  const s = { slots: [0, 1, null, null], sensitivity: 1, speed: 0.5, visibility: 1 }
  start(s)
  const [p, o] = s.players
  Object.assign(p, { x: 0, z: 0, yaw: 0, immune: 0 })
  Object.assign(o, { x: 0, z: -9, yaw: 0, immune: 0 })
  step(s, 0.01, (t) => ({ echo: true, fire: p === t }), silent)
  expect(p.pulse).toBe(0)
  expect(s.shots[0].z).toBe(0)
  step(s, 0.05, () => ({}), silent)
  expect(s.shots[0].z).toBeCloseTo(-0.4)
  s.speed = 1
  step(s, 0.05, () => ({}), silent)
  expect(s.shots[0].z).toBeCloseTo(-1.2)
  for (let i = 0; i < 15; i++) step(s, 0.05, () => ({}), silent)
  expect(p.score).toBe(0)
  expect(s.shots).toHaveLength(0)
  p.weapon = 6
  shoot(s, p, 1)
  expect(s.shots[0].vz).toBe(-43)
  fly(s, 0.03, silent, silent)
  expect(s.shots[0].vy).toBeLessThan(0)
})
test('spawn safety, placement and timed bonuses in both districts', () => {
  for (const id of [0, 1]) {
    const s = { arena: id, slots: [0, 1, 2, 3], time: 0 }
    start(s)
    expect(refuges.length).toBeGreaterThan(25)
    let min = Infinity
    for (let i = 0; i < 200; i++) {
      const p = s.players[i % 4]
      respawn(p, s.players)
      for (const o of s.players) if (o !== p) min = Math.min(min, Math.hypot(o.x - p.x, o.z - p.z))
    }
    expect(min).toBeGreaterThan(9)
    stock(s, free)
    expect(s.pickups).toHaveLength(21)
    s.visibility = 1
    for (const item of s.pickups) {
      expect(fit(item.x, item.z, item.y)).toBeTruthy()
      if (item.y > 0) expect(fit(item.x, item.z, item.y - 0.05)).toBe(false)
      const p = { x: item.x, z: item.z, y: item.y }
      collect(s, p, silent)
      if (bonuses[item.kind].charge) expect(p.echoCharge).toBe(true)
      else expect(p[bonuses[item.kind].id]).toBeGreaterThan(0)
      expect(item.available).toBe(17)
    }
  }
})

test('each last-stage blade pulses every 3–7 game seconds, even with Echo disabled', () => {
  const s = { slots: [0, 1, 2, null], sensitivity: 1, visibility: 1 }
  start(s)
  const [p, q, viewer] = s.players
  const next = (dt) => step(s, dt, () => ({}), silent)
  for (const target of [p, q]) Object.assign(target, { score: stages.length - 1, weapon: stages.at(-1) })
  next(0.02)
  for (const target of [p, q]) {
    expect(target.bladeAt - s.time).toBeGreaterThanOrEqual(3)
    expect(target.bladeAt - s.time).toBeLessThanOrEqual(7)
    expect(visibleTo(s, viewer, target)).toBe(false)
  }
  q.bladeAt = p.bladeAt + 1
  s.time = p.bladeAt - 0.051
  next(0.05)
  expect(visibleTo(s, viewer, p)).toBe(false)
  next(0.002)
  expect(visibleTo(s, viewer, p)).toBe(true)
  expect(visibleTo(s, viewer, q)).toBe(false)
  expect(visibleTo(s, p, p)).toBe(false)
  expect(p.revealedUntil - s.time).toBeCloseTo(0.5)
  expect(p.bladeAt - s.time).toBeGreaterThanOrEqual(3)
  expect(p.bladeAt - s.time).toBeLessThanOrEqual(7)
  s.time = p.revealedUntil - 0.001
  expect(visibleTo(s, viewer, p)).toBe(true)
  next(0.002)
  expect(visibleTo(s, viewer, p)).toBe(false)
  p.dead = 0.01
  next(0.02)
  expect(p.bladeAt).toBeNull()
  next(0.02)
  expect(p.bladeAt - s.time).toBeGreaterThanOrEqual(3)
  start(Object.assign(s, { nextMode: 'classic' }))
  s.players[0].weapon = stages.at(-1)
  next(0.02)
  expect(s.players[0].bladeAt).toBeNull()
})

test('hit frames apply only to the attacker and victim, respect the switch and do not change scoring', () => {
  for (const impact of [true, false]) {
    const s = { slots: [0, 1, 2, null], sensitivity: 1, impact }
    start(s)
    const [a, b, c] = s.players
    Object.assign(a, { weapon: 5, x: 0, z: 0, yaw: 0, immune: 0 })
    Object.assign(b, { x: 0, z: -2, immune: 0 })
    step(s, 0.01, (p) => ({ fire: p === a }), silent)
    expect(a.score).toBe(1)
    expect(a.impactAt).toBe(impact ? s.time : null)
    expect(b.impactAt).toBe(a.impactAt)
    expect(c.impactAt).toBeNull()
  }
})

test('live map expansion keeps cooldowns and cannot grant a roof power-up through its floor', () => {
  const s = { slots: [0, 1, null, null] }
  start(s)
  const previous = s.pickups.slice(0, 9)
  previous[3].available = 15
  stock(s, free, previous)
  expect(s.pickups[3].available).toBe(15)
  const elevated = s.pickups.find((item) => item.y > 0)
  collect(s, { x: elevated.x, z: elevated.z, y: 0 }, silent)
  expect(elevated.available).toBe(0)
})
