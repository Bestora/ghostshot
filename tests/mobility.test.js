import { test, expect } from '@playwright/test'
import * as T from 'three'
import { start, step, respawn } from '../src/sim.js'
import { fit, free, cast } from '../src/world.js'
import { eye } from '../src/mobility.js'
import { lanes } from '../src/lanes.js'
import { plates, routeLights, usePlate } from '../src/routes.js'
import { maps } from '../src/themes/index.js'
import { recordFilm } from '../src/history.js'
import { shoot, fly } from '../src/flight.js'
const silent = () => {}
function run(arena = 0) {
  const s = { mode: 'lobby', arena, slots: [0, 1], sensitivity: 1, nextMode: 'classic' }
  start(s)
  const [p, q] = s.players
  return { s, p, q, tick: (a = {}, dt = 1 / 60) => step(s, dt, (o) => (o === p ? a : {}), silent) }
}

test('all maps have four clear boosts plus auto jump pads, including portal maps', () => {
  expect(lanes).toHaveLength(maps.length)
  for (const [arena, { boosts, jumps }] of lanes.entries()) {
    const { s, p } = run(arena)
    expect(boosts).toHaveLength(4)
    const scene = new T.Scene()
    routeLights(T, scene, arena)(0.2)
    for (const mesh of scene.children) expect(mesh.count).toBeLessThanOrEqual(mesh.instanceMatrix.count)
    for (const [x, z, dx, dz] of boosts) {
      for (let i = 0; i < 10; i++) expect(free(x + i * dx, z + i * dz)).toBe(true)
      Object.assign(p, { x, z, pad: null, grounded: true })
      usePlate(s, p, { forward: 1 }, silent)
      expect([p.carryX, p.carryZ]).toEqual([dx * 17, dz * 17])
    }
    const rings = plates(arena).length === 4 ? jumps : plates(arena)
    expect(rings.length).toBeGreaterThanOrEqual(3)
    for (const [x, z] of rings) {
      Object.assign(p, { x, z, pad: null, vy: 0, grounded: true })
      expect(cast(p, 0, 0, 6, 1)).toBe(6)
      usePlate(s, p, { forward: 1 }, silent)
      expect(p.vy).toBe(15)
      Object.assign(p, { grounded: true, vy: 0 })
      usePlate(s, p, { forward: 1 }, silent)
      expect(p.vy).toBe(0)
    }
  }
})
test('slide lowers aim and hitbox, retains jump speed and resets on respawn', () => {
  const { s, p, q, tick } = run()
  Object.assign(p, { x: -9, z: 20, yaw: Math.PI / 2, immune: 0 })
  Object.assign(q, { x: 2, z: 20, yaw: -Math.PI / 2, immune: 0 })
  for (let i = 0; i < 10; i++) tick({ forward: 1, slide: true })
  expect(eye(p)).toBeCloseTo(0.78)
  expect(p.x).toBeGreaterThan(-7)
  shoot(s, p)
  expect(s.shots[0].y).toBeCloseTo(0.71)
  s.shots = []
  shoot(s, q)
  let hits = 0
  fly(s, 0.44, () => hits++, silent)
  expect(hits).toBe(0)
  tick({ jump: true, forward: 1 })
  expect(p.vy).toBeGreaterThan(8)
  expect(p.carryX).toBeGreaterThan(6)
  respawn(p, s.players)
  expect([p.crouch, p.carryX, p.hook]).toEqual([0, 0, null])
})
test('grapple moves to a real surface, records the tether and detaches without tunnelling', () => {
  const { s, p, tick } = run()
  Object.assign(p, { x: 0, z: 0, yaw: 0, pitch: 0 })
  tick({ hook: true })
  expect(p.hook.z).toBeCloseTo(-6)
  recordFilm(s)
  expect(s.film.recent[0].players[0].hook).toEqual(p.hook)
  for (let i = 0; i < 38; i++) {
    tick({ hook: true })
    expect(fit(p.x, p.z, p.y)).toBe(true)
    expect(p.z).toBeGreaterThan(-6)
  }
  expect(p.hook).toBeNull()
  expect(p.z).toBeLessThan(-4)
  expect(p.hookReady).toBeGreaterThan(s.time)
  tick()
  tick({ hook: true })
  expect(p.hook).toBeNull()
})
test('a miss costs no cooldown, the grapple lifts and jump releases it', () => {
  const { p, tick } = run()
  Object.assign(p, { x: -15, z: -15.5, yaw: Math.PI / 2, pitch: 0.85 })
  tick({ hook: true })
  expect(p.hook).toBeNull()
  expect(p.hookReady).toBe(0)
  tick()
  p.pitch = 0.3
  tick({ hook: true })
  expect(p.hook).toBeTruthy()
  tick()
  expect(p.y).toBeGreaterThan(0.1)
  tick({ jump: true })
  expect(p.hook).toBeNull()
  expect(p.vy).toBeGreaterThan(6)
})
