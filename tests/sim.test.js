import { test, expect } from '@playwright/test'
import { step, start, free, moveToStreet } from '../src/sim.js'
test('weapon progression and new streets', () => {
  const s = { slots: [0, 1, null, null], sensitivity: 1 }
  start(s)
  for (let i = 0; i < 9; i++) {
    const [a, b] = s.players
    Object.assign(a, { x: 0, z: 0, pitch: 0, yaw: 0, immune: 0, cool: 0 })
    Object.assign(b, { x: 0, z: i === 8 ? -2 : -4, dead: 0, immune: 0 })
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
  expect(s.unlock).toBeGreaterThan(performance.now() + 2900)
  let failures = 0
  for (let x = -19; x <= 19; x += 0.5)
    for (let z = -19; z <= 19; z += 0.5) {
      const t = { x, z }
      moveToStreet(t)
      if (!free(t.x, t.z)) failures++
    }
  expect(failures).toBe(0)
})

import { parkour, cast, configure, refuges } from '../src/world.js'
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
    expect(s.pickups).toHaveLength(9)
    for (const item of s.pickups) {
      expect(free(item.x, item.z)).toBeTruthy()
      const p = { x: item.x, z: item.z, y: 0 }
      collect(s, p, silent)
      expect(p[bonuses[item.kind].id]).toBeGreaterThan(0)
      expect(item.available).toBe(17)
    }
  }
})
