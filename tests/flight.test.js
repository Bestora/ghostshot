import { test, expect } from '@playwright/test'
import * as T from 'three'
import { arsenal } from '../src/arsenal.js'
import { shoot, fly, flightMeshes } from '../src/flight.js'
import { configure } from '../src/world.js'
import { start, step } from '../src/sim.js'

const silent = () => {}
const weapons = [9, 10, 11, 12, 13, 14]
function launch(weapon, speed = 1, position = {}) {
  configure(0)
  const p = { id: 0, x: 0, y: 0, z: 0, pitch: 0, yaw: 0, weapon, ...position }
  const s = { players: [p], shots: [], traces: [], speed, time: 0 }
  shoot(s, p, 0)
  return s
}

function run(s, frames = 1, dt = 0.02) {
  for (let i = 0; i < frames; i++) {
    s.time += dt
    fly(s, dt, silent, silent)
  }
}

test('the six new weapons hit at four metres, respect shields and advance Gun Game once', () => {
  for (const weapon of weapons)
    for (const speed of [0.5, 1.5])
      for (const shield of [0, 10]) {
        const s = { slots: [0, 1, null, null], sensitivity: 1, speed }
        start(s)
        const [p, o] = s.players
        const stage = s.stages.indexOf(weapon)
        Object.assign(p, { x: 0, z: 0, yaw: 0, immune: 0, weapon, score: stage })
        Object.assign(o, { x: 0, z: -4, immune: 0, shield })
        shoot(s, p, 0)
        for (let i = 0; i < 15; i++) step(s, 0.055, () => ({}), silent)
        expect(p.score, arsenal[weapon].name).toBe(stage + (shield ? 0 : 1))
        expect(p.weapon).toBe(s.stages[p.score])
        expect(o.shield).toBe(0)
      }
})

test('the swarm steers around the aim line but never locks through cover', () => {
  const s = launch(9)
  expect(s.shots).toHaveLength(3)
  s.players.push({ id: 1, x: 1, y: 0, z: -9 })
  run(s, 4)
  expect(s.shots[1].vx).toBe(0)
  s.players[1].z = -5
  run(s, 4)
  expect(s.shots[1].vx).toBeGreaterThan(0)
  const { vx, vy, vz } = s.shots[1]
  expect(Math.hypot(vx, vy, vz)).toBeCloseTo(arsenal[9].speed)
})

test('the prism splits exactly once into five shards independent of frame time and game speed', () => {
  const a = launch(10, 0.5),
    b = launch(10, 1.5)
  run(a, 12)
  expect(a.shots).toHaveLength(1)
  run(a, 6)
  run(b, 2, 0.06)
  for (const s of [a, b]) {
    expect(s.shots.map((r) => r.shard)).toEqual([0, 1, 2, 3, 4])
    expect(s.shots[2].z).toBeCloseTo(-4.68)
    expect(s.shots[0].x).toBeCloseTo(-s.shots[4].x)
  }
  expect(a.shots[0].x).toBeCloseTo(b.shots[0].x)
})

test('the saw returns after twelve metres or the first wall, then follows a moving owner', () => {
  const open = launch(11, 1, { x: -9, z: 20, yaw: Math.PI / 2 })
  run(open, 32)
  expect(open.shots[0].returning).toBe(true)
  expect(open.shots[0].vx).toBeLessThan(0)
  const wall = launch(11)
  run(wall, 17)
  expect(wall.shots[0].returning).toBe(true)
  expect(wall.shots[0].vz).toBeGreaterThan(0)
  wall.players[0].x = 0.5
  run(wall)
  expect(wall.shots[0].vx).toBeGreaterThan(0)
  run(wall, 25)
  expect(wall.shots).toHaveLength(0)
})

test('dual helix trajectories orbit the aiming ray and stop at solid cover', () => {
  const s = launch(12)
  run(s, 6)
  const [a, b] = s.shots
  expect(a.x).toBeCloseTo(-b.x)
  expect(a.y + b.y).toBeCloseTo(2.7)
  expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(0.96)
  run(s, 10)
  expect(s.shots).toHaveLength(0)
})

test('the pinball accelerates through six bounces and dissipates at the seventh', () => {
  const s = launch(13, 1.5, { x: -9, z: 20 })
  run(s, 2, 0.05)
  expect(s.shots[0].bounces).toBe(5)
  expect(s.shots[0].vz).toBeCloseTo(17 * 1.18)
  run(s, 30, 0.05)
  expect(s.shots).toHaveLength(0)
})

test('a comet drops, explodes, and cannot damage someone through the wall', () => {
  const s = launch(14)
  const victim = { id: 1, x: 0, y: 0, z: -9 }
  const nearby = { id: 2, x: 1.75, y: 0, z: -5 }
  s.players.push(victim, nearby)
  const hit = []
  for (let i = 0; i < 24; i++) fly(s, 0.02, (_, owner, p) => hit.push(p.id), silent)
  expect(s.blast.size).toBe(3.75)
  expect(s.blast.z).toBeCloseTo(-5.978)
  expect(hit).toEqual([nearby.id])
})

test('all six effects have finite geometry in one shared instance pool', () => {
  const scene = new T.Scene()
  const draw = flightMeshes(T, scene)
  for (const weapon of weapons) {
    const s = launch(weapon)
    run(s, 7)
    draw(s)
    expect(scene.children).toHaveLength(1)
    const mesh = scene.children[0]
    expect(mesh.count).toBeGreaterThan(s.traces.length)
    expect(mesh.instanceMatrix.array.every(Number.isFinite)).toBe(true)
    expect(mesh.instanceColor.array.every(Number.isFinite)).toBe(true)
  }
})
