import { test, expect } from '@playwright/test'
import * as T from 'three'
import { configure, fit } from '../src/world.js'
import { startHorde, stepHorde, hordeModels } from '../src/horde.js'
import { start, step } from '../src/sim.js'

function game(map = 0, count = 2) {
  configure(map)
  const players = Array.from({ length: count }, (_, id) => ({
    id,
    x: id,
    y: 0,
    z: 0,
    immune: 0,
    dead: 0,
  }))
  const s = { players, mode: 'play', time: 0, activeArena: map }
  startHorde(s)
  return s
}

function run(s, frames = 1) {
  for (let i = 0; i < frames; i++) {
    s.time += 0.05
    stepHorde(s, 0.05, () => {})
  }
}

test('five escalating waves with safe spawns and a final boss end in one shared victory', () => {
  for (const arena of [0, 1]) {
    const s = game(arena, 4)
    const h = s.horde
    const seen = new Set()
    let lastCount = 0
    for (let i = 1; i <= 5; i++) {
      expect(h.wave).toBe(i)
      expect(h.remaining).toBeGreaterThan(lastCount)
      lastCount = h.remaining
      expect(h.enemies).toHaveLength(h.remaining)
      expect(h.enemies.filter((e) => e.boss)).toHaveLength(i === 5 ? 1 : 0)
      for (const e of h.enemies) {
        expect(e.hp).toBe(e.boss ? 18 : 1)
        expect(e.id >= 10 && !seen.has(e.id)).toBe(true)
        seen.add(e.id)
        expect(fit(e.x, e.z, e.y)).toBe(true)
        expect(s.players.every((p) => Math.hypot(e.x - p.x, e.z - p.z) >= 8)).toBe(true)
        e.dead = true
      }
      s.players[0].hp = 2
      run(s)
      expect(h.remaining).toBe(0)
      if (i < 5) {
        expect(s.mode).toBe('play')
        expect(s.players[0].hp).toBe(3)
        expect(h.breakTime).toBe(3)
        run(s, 62)
      }
    }
    expect(s.mode).toBe('end')
    expect(h.won).toBe(true)
  }
})

test('shields absorb a bite, downed players do not die, and a nearby partner can revive them', () => {
  const s = game()
  const [a, b] = s.players
  s.horde.enemies.splice(1)
  Object.assign(s.horde.enemies[0], { x: 0, z: -0.8, nextAttack: 0 })
  b.x = 3
  a.shield = 4
  run(s)
  expect(a.shield).toBe(0)
  expect(a.hp).toBe(3)
  a.hp = 1
  run(s, 24)
  expect(a.down).toBe(true)
  expect(a.dead).toBe(0)
  expect(s.mode).toBe('play')
  b.x = 1
  run(s, 12)
  expect(a.revive).toBeCloseTo(0.48)
  b.x = 3
  run(s, 1)
  expect(a.revive).toBe(0)
  b.x = 1
  run(s, 27)
  expect(a.down).toBe(false)
  expect(a.hp).toBe(2)
  expect(a.hurtUntil).toBeGreaterThan(s.time)
})

test('the last survivor going down ends the round without a death replay', () => {
  const s = game(0, 1)
  run(s, 1000)
  expect(s.mode).toBe('end')
  expect(s.horde.won).toBe(false)
  expect(s.players[0]).toMatchObject({ dead: 0, down: true, hp: 0 })
})

test('the horde can reach both tunnel roofs and isolated elevated positions without crossing walls', () => {
  for (const [arena, x, z, y] of [
    [0, -9, 20, 3.6],
    [1, -20, 2, 3.6],
    [0, -8, -2, 4],
    [1, -14, 3, 8],
    [5, 0, 0, 3.4],
    [5, 0, 0, 5.55],
    [7, 8, -5.7, 8.7],
    [12, -10.5, 1.5, 3.4],
    [12, -10.5, 1.5, 6.5],
  ]) {
    const s = game(arena, 1)
    Object.assign(s.players[0], { x, y, z, immune: 1 })
    let stuck = false
    let arrived = false
    for (let i = 0; i < 1300; i++) {
      run(s)
      for (const e of s.horde.enemies) {
        if (!fit(e.x, e.z, e.y)) stuck = true
      }
      if (s.horde.enemies.every((e) => Math.hypot(e.x - x, e.z - z, e.y - y) < 1.3)) {
        arrived = true
        break
      }
    }
    expect(stuck, 'inside geometry').toBe(false)
    expect(arrived, 'all reach target ' + [arena, x, z, y]).toBe(true)
  }
})

test('all sixteen costumes, revival beacons and the boss share one bounded draw batch', () => {
  const scene = new T.Scene()
  const draw = hordeModels(T, scene)
  const s = game(0, 4)
  for (let i = 1; i < 5; i++) {
    s.horde.enemies.forEach((e) => (e.dead = true))
    run(s, 63)
  }
  s.players[0].down = true
  const colors = new Set()
  for (const name of [
    '',
    'docks',
    'west',
    'fort',
    'toys',
    'cow',
    'ring',
    'galaxy',
    'heroes',
    'rainbow',
    'space',
    'samurai',
    'fantasy',
    'bath',
    'bakery',
    'arcade',
    'reef',
  ]) {
    s.theme = name === 'docks' ? '' : name
    s.activeArena = name === 'docks' ? 1 : 0
    draw(s)
    const [mesh] = scene.children
    expect(scene.children).toHaveLength(1)
    expect(mesh.count).toBeGreaterThan(300)
    expect(mesh.count).toBeLessThan(mesh.instanceMatrix.count)
    expect(mesh.instanceMatrix.array.every(Number.isFinite)).toBe(true)
    colors.add(mesh.instanceColor.array.slice(0, mesh.count * 3).join())
  }
  expect(colors.size).toBe(17)
  draw({ horde: null })
  expect(scene.children[0].visible).toBe(false)
})

test('friendly players neither absorb nor take damage from projectiles, splash or blades', () => {
  const s = { slots: [0, 1, null, null], nextMode: 'horde', sensitivity: 1 }
  start(s)
  const [shooter, friend] = s.players
  Object.assign(shooter, { x: 0, z: 0, yaw: 0, immune: 0 })
  Object.assign(friend, { x: 0, z: -1.1, immune: 0 })
  for (const [index, weapon] of [2, 4, 5, 9, 10, 14].entries()) {
    const enemy = s.horde.enemies[index]
    Object.assign(enemy, { x: 0, z: -2.36, y: 0, speed: 0, nextAttack: Infinity })
    Object.assign(shooter, { weapon, cool: 0 })
    s.shots = []
    for (let i = 0; i < 14 && !enemy.dead; i++) {
      step(
        s,
        0.02,
        (p) => ({ fire: p === shooter && i === 0 }),
        () => {},
      )
    }
    expect(enemy.dead, 'weapon ' + weapon).toBe(true)
    expect(friend.hp).toBe(3)
    expect(friend.down).toBe(false)
    expect(shooter.score).toBe(index + 1)
  }
})
