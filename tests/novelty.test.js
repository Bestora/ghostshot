import { test, expect } from '@playwright/test'
import * as T from 'three'
import {
  ammoTypes,
  arsenal,
  enableGunGame,
  shuffledStages,
  stages,
  updateStages,
} from '../src/arsenal.js'
import { fly, shoot, flightMeshes } from '../src/flight.js'
import { wildModel, animateWild } from '../src/wildModels.js'
import { configure } from '../src/world.js'

const silent = () => {}
const runway = { x: -9, z: -17, yaw: Math.PI / 2 }
function launch(weapon, settings = {}) {
  configure(0)
  const p = { id: 0, x: 0, y: 0, z: 0, pitch: 0, yaw: 0, weapon, ...settings }
  const s = { time: 0, players: [p], speed: 1, shots: [], traces: [] }
  shoot(s, p)
  return s
}
function run(s, frames, score = silent) {
  for (let i = 0; i < frames; i++) {
    s.time += 0.02
    fly(s, 0.02, score, silent)
  }
}

test('shuffle draws one shared 15-stage ladder, preserving the opening and the melee finish', () => {
  expect(shuffledStages(() => 0)).toEqual(stages)
  const shuffled = shuffledStages(() => 0.999)
  expect(shuffled).not.toEqual(stages)
  expect(shuffled[0]).toBe(4)
  expect(shuffled.slice(-2)).toEqual([0, 5])
  expect(new Set(shuffled).size).toBe(15)
  expect(shuffled).toEqual(expect.arrayContaining([15, 16, 17, 18, 19]))
  const s = { players: [{ score: 3 }, { score: 3 }, { score: 14 }], shuffle: true }
  enableGunGame(s)
  expect(s.goal).toBe(15)
  expect(s.players.map((p) => p.weapon)).toEqual([s.stages[3], s.stages[3], 5])
  const copy = s.stages
  s.shuffle = false
  updateStages(s)
  expect(s.stages).toBe(copy)
  enableGunGame(s)
  expect(s.stages).toEqual(stages)
})

test('the puffer inflates with distance and the frog hops along the ground', () => {
  const fish = launch(15, runway)
  fish.players.push({ id: 1, x: -6, z: -15.6, y: 0 }, { id: 2, x: 6, z: -15.6, y: 0 })
  const hits = []
  run(fish, 60, (_, p, o) => hits.push(o.id))
  expect(hits).toEqual([2])
  const frog = launch(17, runway)
  run(frog, 19)
  expect(frog.shots[0].hops).toBe(2)
  expect(frog.shots[0].vy).toBeGreaterThan(0)
  run(frog, 60)
  expect(frog.shots[0].hops).toBe(0)
  run(frog, 32)
  expect(frog.shots).toEqual([])
})

test('popcorn scatters once in eight directions in the open and never cuts through walls', () => {
  const popcorn = launch(16, runway)
  run(popcorn, 14)
  expect(popcorn.shots).toHaveLength(1)
  run(popcorn, 1)
  expect(popcorn.shots).toHaveLength(8)
  const bearings = popcorn.shots.map((r) => Math.atan2(r.vx, -r.vz))
  expect(new Set(bearings).size).toEqual(8)
  run(popcorn, 40)
  expect(popcorn.shots).toHaveLength(0)
  const wall = launch(16, { z: -3 })
  wall.players.push({ id: 1, x: 0, z: -8, y: 0 })
  run(wall, 60, () => {
    throw new Error('through cover')
  })
})

test('ice cream burst follows the muzzle between scoops and cancels outstanding scoops on death', () => {
  const s = launch(18)
  const [p] = s.players
  run(s, 4)
  expect(s.shots[1].z).toBe(0)
  p.yaw = Math.PI / 2
  run(s, 3)
  expect(s.shots[0].x).toBeCloseTo(0)
  expect(s.shots[1].x).toBeCloseTo(0.045 * 24)
  p.dead = 1
  run(s, 1)
  expect(s.shots).toHaveLength(2)
})

test('plunger waits one second on a wall, uses the original weapon and respects cover and stage changes', () => {
  for (const gunGame of [true, false]) {
    const s = launch(19, { rapid: 1, rounds: 1, ammo: 'nitro' })
    s.gunGame = gunGame
    run(s, 7)
    expect(s.shots[0].fuse).toBeCloseTo(1 + 6 / (18 * 3.2) - 0.14)
    s.players.push({ id: 1, x: 1, z: -5, y: 0 }, { id: 2, x: 0, z: -8, y: 0 })
    run(s, 48)
    expect(s.blast).toBeUndefined()
    const hits = []
    s.players[0].weapon = 5
    run(s, 2, (_, p, o, weapon) => hits.push([o.id, weapon]))
    expect(hits).toEqual(gunGame ? [] : [[1, 19]])
    expect(s.shots).toHaveLength(0)
  }
})

test('special rounds apply once per trigger, including paired pellets and rapid fire', () => {
  expect(ammoTypes.map((t) => t.id)).toEqual(['nitro', 'rubber', 'twins', 'blast'])
  const twins = launch(1, { ammo: 'twins', rounds: 1 })
  expect(twins.shots).toHaveLength(14)
  expect(twins.players[0].rounds).toBe(0)
  expect(twins.players[0].ammo).toBeNull()
  shoot(twins, twins.players[0])
  expect(twins.shots).toHaveLength(21)
  const blade = launch(5, { ammo: 'blast', rounds: 2 })
  expect(blade.players[0].rounds).toBe(2)
  expect(blade.shots).toHaveLength(0)
  const fast = launch(0, { rapid: 10, ammo: 'nitro', rounds: 1 })
  fast.flightScale = 0.5
  run(fast, 4)
  expect(fast.shots[0].z).toBeCloseTo(-27 * 0.08 * 1.6)
  const gum = launch(0, { ammo: 'rubber', rounds: 2 })
  run(gum, 12)
  expect(gum.shots[0].vz).toBeGreaterThan(0)
  expect(gum.shots[0].bounces).toBe(1)
  for (const [weapon, size] of [
    [0, 2.2],
    [4, 4.15],
  ]) {
    const blast = launch(weapon, { ammo: 'blast', rounds: 1 })
    blast.players.push({ id: 1, x: 1.55, y: 0, z: -5 }, { id: 2, x: 0, y: 0, z: -8 })
    const hits = []
    run(blast, 20, (_, p, o) => hits.push(o.id))
    expect(blast.blast.size).toBeCloseTo(size)
    expect(hits).toEqual([1])
  }
})

test('a volley, its delayed charges and extra projectiles cannot advance multiple stages', () => {
  for (let weapon = 15; weapon <= 19; weapon++) {
    const s = launch(weapon, { ammo: 'twins', rounds: 1 })
    s.gunGame = true
    s.players.push({ id: 1, x: 0.4, z: -4, y: 0 }, { id: 2, x: -0.4, z: -4, y: 0 })
    const hits = []
    run(s, 65, (_, p, o) => {
      hits.push(o.id)
      o.dead = 1
      p.weapon = 5
    })
    expect(hits, arsenal[weapon].name).toHaveLength(1)
    expect(s.shots).toHaveLength(0)
  }
})

test('five animated weapons have valid view models and share the tracer pool for all special rounds', () => {
  const scene = new T.Scene()
  const draw = flightMeshes(T, scene)
  const make = (group) => {
    const mesh = new T.Mesh()
    group.add(mesh)
    return mesh
  }
  for (let i = 15; i <= 19; i++) {
    const gun = wildModel(T, make, i, '#00ffcc', '#ff00ff')
    expect(typeof gun.userData.move).toBe('function')
    animateWild(gun, i, 2, 0.75)
    gun.updateMatrixWorld()
    gun.traverse((node) => expect(node.matrixWorld.elements.every(Number.isFinite)).toBe(true))
    for (const { id } of ammoTypes) {
      const s = launch(i, { ammo: id, rounds: 1 })
      run(s, 6)
      draw(s)
      expect(scene.children).toHaveLength(1)
      const [mesh] = scene.children
      expect(mesh.count).toBeGreaterThan(s.traces.length)
      expect(mesh.instanceMatrix.array.every(Number.isFinite)).toBe(true)
      expect(mesh.instanceColor.array.every(Number.isFinite)).toBe(true)
    }
  }
})

test('the ceiling protects a player directly over a plunger stuck underneath the bridge', () => {
  const s = launch(19)
  Object.assign(s.shots[0], { x: -8, z: 5, y: 2.08, fuse: 0.01 })
  s.players.push({ id: 1, x: -8, z: 5, y: 2.4 })
  run(s, 1, () => {
    throw new Error('through deck')
  })
  expect(s.blast.size).toBe(3.2)
})
