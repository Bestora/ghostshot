import { test, expect } from '@playwright/test'
import * as T from 'three'
import { start, step } from '../src/sim.js'
import { initParty } from '../src/scenarios.js'
import { free } from '../src/world.js'
import { plates } from '../src/routes.js'
import { maps } from '../src/themes/index.js'
import { nearbyCrate, rollCrate, tickCrates, crateModels } from '../src/crates.js'
import { recordFilm } from '../src/history.js'
const silent = () => {}
function run(nextMode = 'horde', arena = 0) {
  const s = { mode: 'lobby', arena, slots: [0, 1, 2, 3], sensitivity: 1, nextMode }
  initParty(s)
  start(s)
  const [p, q] = s.players
  const tick = (a = {}, dt = 1 / 60) => step(s, dt, (o) => (o === p ? a : {}), silent)
  return { s, p, q, tick }
}
test('all arenas have timed, reachable drops separated from spawns, pickups and portal inputs', () => {
  for (const arena of maps.keys()) {
    const { s } = run('horde', arena)
    expect(s.crates).toHaveLength(2)
    for (let i = 0; i < 2; i++) {
      s.time = s.nextCrate
      tickCrates(s)
    }
    const old = s.crates.slice()
    expect(old).toHaveLength(4)
    expect(new Set(old.map((c) => c.weapon)).size).toBe(4)
    for (const c of old) {
      expect(free(c.x, c.z)).toBe(true)
      expect(s.props.objects.every((o) => Math.hypot(o.x - c.x, o.z - c.z) >= o.r + 1.12)).toBe(true)
      expect(s.pickups.every((o) => o.y || Math.hypot(c.x - o.x, c.z - o.z) > 2.1)).toBe(true)
      expect(plates(arena).every(([x, z]) => Math.hypot(c.x - x, c.z - z) > 3.45)).toBe(true)
      expect(nearbyCrate(s, { x: c.x, z: c.z, y: 0 })).toBe(c)
      expect(nearbyCrate(s, { x: c.x, z: c.z, y: 3 })).toBeUndefined()
    }
    const scene = new T.Scene()
    crateModels(T, scene)(s)
    const mesh = scene.children[0]
    expect(mesh.count).toBeGreaterThan(50)
    expect(mesh.count).toBeLessThanOrEqual(mesh.instanceMatrix.count)
    s.time = Math.max(...old.map((crate) => crate.until))
    tickCrates(s)
    expect(s.crates.some((c) => old.includes(c))).toBe(false)
  }
})
for (const mode of ['horde', 'classic', 'rogue'])
  test(
    mode +
      ' trades the equipped weapon and perks once, keeping the previous loadout available to a teammate',
    () => {
      const { s, p, q, tick } = run(mode)
      const c = s.crates[0]
      Object.assign(p, { x: c.x, z: c.z, weapon: 10, mods: ['light'], ammo: 'nitro', rounds: 4 })
      recordFilm(s)
      tick({ warp: true })
      expect([p.weapon, p.mods, p.ammo, p.rounds]).toEqual([c.weapon, c.mods, 'nitro', 4])
      expect(s.crates[0].weapon).toBe(10)
      expect(s.crates[0].mods).toEqual(['light'])
      expect(s.film.recent[0].crates[0]).toBe(c)
      for (let i = 0; i < 19; i++) tick({ warp: true })
      expect(p.weapon).toBe(c.weapon)
      Object.assign(q, { x: c.x, z: c.z })
      step(s, 1 / 60, (o) => ({ warp: o === q }), silent)
      expect([q.weapon, q.mods]).toEqual([10, ['light']])
      expect(s.crates[0].until - s.time).toBeCloseTo(15)
    },
  )
test('Gun Game gives only applicable perks and preserves the knife finish', () => {
  const { s, p, tick } = run('gun')
  const c = s.crates[0]
  Object.assign(p, { x: c.x, z: c.z, score: 14, weapon: 5 })
  tick({ warp: true })
  expect([p.score, p.weapon, p.mods]).toEqual([14, 5, c.mods])
  expect(s.crates.includes(c)).toBe(false)
  for (let i = 0; i < 100; i++)
    expect(rollCrate(s).mods.every((k) => k !== 'bank' && k !== 'jet')).toBe(true)
})
test('rarity and traits affect shots, movement and hook, with no transfer to a grenade or cycled weapon', () => {
  const { s, p, tick } = run('classic')
  for (const [x, count] of [
    [0.1, 3],
    [0.3, 2],
    [0.6, 1],
  ])
    expect(new Set(rollCrate(s, () => x).mods).size).toBe(count)
  Object.assign(p, { x: 0, z: 0, yaw: 0, weapon: 0, item: 'frag', mods: ['fast', 'jet', 'bank'] })
  tick({ fire: true, secondary: true })
  expect(p.cool).toBeCloseTo(0.71 * 0.8)
  expect(s.shots.map((o) => [!!o.jet, o.bounces])).toEqual([
    [false, 0],
    [true, 1],
  ])
  tick()
  expect(s.shots[1].z).toBeCloseTo((-27 * 1.4) / 60)
  tick({ switch: true })
  expect(p.mods).toEqual([])
  Object.assign(p, { x: -15, z: -15.5, yaw: Math.PI / 2, mods: ['leap', 'light', 'coil'] })
  tick({ jump: true, forward: 1 })
  expect(p.vy).toBeGreaterThan(10)
  expect(p.x).toBeCloseTo(-15 + (6.25 * 1.2) / 60)
  p.pitch = 0.3
  tick({ hook: true })
  expect(p.hookReady - s.time).toBeCloseTo(1.92)
})
