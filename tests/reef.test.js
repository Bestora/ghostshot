import { test, expect } from '@playwright/test'
import * as T from 'three'
import { start, step, respawn } from '../src/sim.js'
import { cast, configure, fit, solids } from '../src/world.js'
import { layouts, underwater } from '../src/layouts/index.js'
import { maps } from '../src/themes/index.js'
import { initParty } from '../src/scenarios.js'
import { ceiling, swim, clear } from '../src/swim.js'
import { eye } from '../src/mobility.js'
import { usePlate } from '../src/routes.js'
import { stepHorde } from '../src/horde.js'
import { rollCrate } from '../src/crates.js'
import { audioTheme } from '../src/audio.js'
import { deckModels, moveDecks } from '../src/movers.js'
import { reefScene, landmark, surfaceHeight } from '../src/reef.js'

const silent = () => {}
const reef = maps.findIndex((m) => m.key === 'reef')

function game(options = {}) {
  const s = { mode: 'lobby', arena: reef, slots: [0, 1], sensitivity: 1, nextMode: 'classic', ...options }
  initParty(s)
  start(s)
  const [p, q] = s.players
  const tick = (a = {}, dt = 1 / 60) => step(s, dt, (o) => (o === p ? a : {}), silent)
  return { s, p, q, tick }
}
const diver = (values = {}) => ({
  x: 0,
  y: 4,
  z: -5,
  yaw: Math.PI / 2,
  pitch: 0,
  vy: 0,
  mods: [],
  ...values,
})
function drive(p, input, seconds, fps = 60) {
  for (let i = 0; i < Math.round(seconds * fps); i++) swim(p, input, i / fps, 1 / fps, silent)
}

test('the reef is the 17th map and the only underwater one', () => {
  expect(reef).toBe(16)
  expect(maps).toHaveLength(17)
  expect([...maps.keys()].filter(underwater)).toEqual([16])
})

test('divers move along all three axes and look direction, without sinking', () => {
  configure(reef)
  const still = diver()
  drive(still, {}, 5)
  expect([still.x, still.y, still.z]).toEqual([0, 4, -5])

  const climbing = diver({ pitch: 0.6 })
  drive(climbing, { forward: 1 }, 0.5)
  expect(climbing.x).toBeGreaterThan(1)
  expect(climbing.y).toBeGreaterThan(4.5)

  for (const [input, sign] of [
    [{ jump: true }, 1],
    [{ slide: true }, -1],
  ]) {
    const p = diver()
    drive(p, input, 0.5)
    expect(Math.sign(p.y - 4)).toBe(sign)
    expect(p.x).toBe(0)
  }
  const strafing = diver()
  drive(strafing, { side: 1 }, 0.5)
  expect(strafing.z).toBeGreaterThan(-4)
})

test('inertia glides out in about 0.8 s and matches at 30 and 60 frames per second', () => {
  configure(reef)
  const runs = [30, 60].map((fps) => {
    const p = diver({ x: -4, swimX: 6.2 })
    drive(p, {}, 0.8, fps)
    expect(p.swimX).toBeGreaterThan(0.5)
    expect(p.swimX).toBeLessThan(0.7)
    drive(p, {}, 2, fps)
    return p.x + 4
  })
  expect(Math.abs(runs[0] - runs[1]) / runs[1]).toBeLessThan(0.05)
})

test('a diagonal swim and release follow the same 3D path at 30 and 60 Hz', () => {
  configure(reef)
  function trajectory(fps) {
    const p = diver({ x: -2, z: -6, pitch: 0.4 })
    const frames = []
    for (let i = 0; i < 20; i++) {
      drive(p, i < 6 ? { forward: 1, side: 0.25 } : {}, 0.1, fps)
      frames.push([p.x, p.y, p.z, p.swimX, p.vy, p.swimZ])
    }
    return frames
  }
  const a = trajectory(30),
    b = trajectory(60)
  expect(trajectory(60)).toEqual(b)
  for (const [i, sample] of a.entries()) {
    for (const [axis, value] of sample.entries()) expect(value).toBeCloseTo(b[i][axis], 9)
  }
  expect(b.at(-1)[1]).toBeGreaterThan(b[5][1])
})

test('surface, sand, roofs and rock stop a diver in every direction', () => {
  configure(reef)
  const p = diver()
  drive(p, { jump: true }, 8)
  expect(p.y).toBeLessThanOrEqual(ceiling)
  expect(eye(p)).toBeLessThan(surfaceHeight)
  drive(p, { slide: true }, 8)
  expect(p.y).toBeCloseTo(0)
  expect(p.grounded).toBe(true)

  for (const { x, z, level } of layouts[reef].tunnels.map(([, x, z, , , , level]) => ({ x, z, level }))) {
    const inside = diver({ x, z, y: 0 })
    drive(inside, { jump: true }, 2)
    expect(inside.y).toBeLessThanOrEqual(level - 0.5 - 1.68 + 1e-6)
    const above = diver({ x, z, y: 7 })
    drive(above, { slide: true }, 4)
    expect(above.y).toBeCloseTo(level)
  }

  let seed = 5
  const rand = () => (seed = (16807 * seed) % 2147483647) / 2147483647
  const wanderer = diver()
  for (let i = 0; i < 400; i++) {
    const input = {
      forward: 1,
      side: rand() - 0.5,
      jump: rand() < 0.3,
      slide: rand() < 0.3,
    }
    wanderer.yaw += rand() - 0.5
    wanderer.pitch = rand() * 2 - 1
    for (let j = 0; j < 12; j++) {
      swim(wanderer, input, i, 1 / 30, silent)
      expect(fit(wanderer.x, wanderer.z, wanderer.y)).toBe(true)
    }
  }
})

test('grapple, slide and wall run are off; normal maps get them back afterwards', () => {
  const { s, p, tick } = game()
  Object.assign(p, { x: 0, z: -5, yaw: 0 })
  tick({ hook: true, slide: true, forward: 1, jump: true })
  expect(p.hook).toBeNull()
  expect([p.wall, p.crouch]).toEqual([0, 0])
  s.arena = 0
  start(s)
  const [a] = s.players
  Object.assign(a, { x: 0, z: 0, yaw: 0, pitch: 0 })
  step(s, 1 / 60, (o) => (o === a ? { hook: true } : {}), silent)
  expect(a.hook).toBeTruthy()
  expect(s.director.next).toBeTruthy()
})

test('every original arena restores gravity, normal jumping and requested events after the reef', () => {
  for (let arena = 0; arena < reef; arena++) {
    const { s, p, tick } = game()
    for (let i = 0; i < 40; i++) tick({ jump: true, forward: 1 })
    expect(p.y).toBeGreaterThan(1)
    s.arena = arena
    start(s)
    const [player] = s.players
    const name = maps[arena].name
    expect(s.activeArena, name).toBe(arena)
    expect([player.y, player.vy, player.swimX, player.swimZ], name).toEqual([0, 0, 0, 0])
    expect(s.director.next.id, name).toBe('moon')
    step(s, 1 / 60, (o) => ({ jump: o === player }), silent)
    expect(player.vy, name).toBeGreaterThan(0)
    for (let i = 0; i < 90; i++) step(s, 1 / 60, () => ({}), silent)
    expect(player.grounded, name).toBe(true)
    const { start: begin, end } = s.director.next
    s.time = begin + 1
    step(s, 1 / 60, () => ({}), silent)
    expect(s.gravityScale, name).toBeCloseTo(0.3)
    s.time = end
    step(s, 1 / 60, () => ({}), silent)
    expect(s.gravityScale, name).toBe(1)
    expect(s.director.current, name).toBeNull()
  }
})

test('the scenario is fixed: no random event starts during a whole round', () => {
  const { s, tick } = game()
  for (let i = 0; i < 400; i++) {
    tick({}, 0.5)
    expect(s.director.current).toBeNull()
    expect(s.director.next).toBeNull()
  }
  expect(s.gravityScale).toBe(1)
})

test('the pearl is visible from every start and no two starts see each other', () => {
  const { s } = game({ slots: [0, 1, 2, 3] })
  const [x, y, z] = landmark
  for (const p of s.players) {
    expect(cast(p, x - p.x, z - p.z, 1, y - eye(p), eye(p))).toBeGreaterThanOrEqual(0.999)
    expect(Math.sin(p.yaw) * -p.x - Math.cos(p.yaw) * -p.z).toBeGreaterThan(0)
    expect(p.pitch).toBeGreaterThan(0.1)
    for (const q of s.players) if (p !== q) expect(cast(p, q.x - p.x, q.z - p.z, 1)).toBeLessThan(1)
  }
  const [p] = s.players
  respawn(p, s.players, true)
  expect(p.pitch).toBeGreaterThan(0)
  expect(fit(p.x, p.z, p.y)).toBe(true)
})

test('bubble vents lift a diver and currents carry them', () => {
  const { s, p, tick } = game()
  const [x, z] = layouts[reef].pads[0]
  Object.assign(p, { x, z, y: 0, grounded: true, pad: null })
  usePlate(s, p, { jump: true }, silent)
  expect(p.vy).toBe(15)
  for (let i = 0; i < 90; i++) tick()
  expect(p.y).toBeGreaterThan(4)
  Object.assign(p, { x: -4, z: -23, y: 0, vy: 0, grounded: true, pad: null })
  tick({ forward: 0.2 })
  for (let i = 0; i < 90; i++) tick()
  expect(p.x).toBeGreaterThan(3)
})

test('a bot finds its way to a floating player behind the reef', () => {
  const { s, p, q } = game({ slots: ['keys', null, null, null], difficulty: 0 })
  expect(q.source).toBe('bot')
  Object.assign(p, { x: -20, z: -18, y: 7, immune: 1e9 })
  Object.assign(q, { x: 20, z: 18, y: 0 })
  const distance = () => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)
  let closest = distance()
  for (let i = 0; i < 1500; i++) {
    step(s, 1 / 30, () => ({}), silent)
    closest = Math.min(closest, distance())
    expect(fit(q.x, q.z, q.y)).toBe(true)
  }
  expect(closest).toBeLessThan(9)
})

test('zombies swim up to a player instead of waiting on the sand', () => {
  const { s, p, q } = game({ nextMode: 'horde' })
  Object.assign(p, { x: 0, z: -5, y: 8, immune: 1e9 })
  Object.assign(q, { down: true, x: 24, z: 24 })
  s.horde.enemies.splice(1)
  const [zombie] = s.horde.enemies
  let arrived = false
  for (let i = 0; i < 1800 && !arrived; i++) {
    s.time += 0.05
    stepHorde(s, 0.05, silent)
    expect(fit(zombie.x, zombie.z, zombie.y)).toBe(true)
    arrived = Math.hypot(zombie.x - p.x, zombie.y - p.y, zombie.z - p.z) < 1.4
  }
  expect(arrived).toBe(true)
})

test('a diver must face a target overhead and cannot strike through a turtle', () => {
  function strike(pitch, cover) {
    const { s, p, q, tick } = game()
    const [x, z] = cover ? s.movers[0] : [0, -5]
    Object.assign(p, { x, z, y: 0, pitch, weapon: 5, immune: 0 })
    Object.assign(q, { x, z, y: 2.1, immune: 0 })
    expect(fit(x, z, p.y) && fit(x, z, q.y)).toBe(true)
    tick({ fire: true })
    return p.score
  }
  expect(strike(1.2, false)).toBe(1)
  expect(strike(-1.2, false)).toBe(0)
  expect(strike(1.2, true)).toBe(0)
})

// Guests send the existing slide and jump buttons, so the wire format is unchanged.
test('a remote player dives with the slide button and rises with jump', () => {
  const { p, tick } = game()
  p.source = 'remote'
  Object.assign(p, { x: 0, z: -5, y: 5 })
  for (let i = 0; i < 30; i++) tick({ slide: true })
  expect(p.y).toBeLessThan(4)
  const low = p.y
  for (let i = 0; i < 60; i++) tick({ jump: true })
  expect(p.y).toBeGreaterThan(low + 1)
})

test('no grapple perk drops underwater and the reef reuses the existing audio', () => {
  const { s } = game()
  for (let i = 0; i < 200; i++) expect(rollCrate(s).mods).not.toContain('coil')
  expect(audioTheme('reef')).toBe('')
  expect(audioTheme('west')).toBe('west')
})

test('the routes through canyon, grotto and open water are passable', () => {
  configure(reef)
  expect(clear({ x: 14.5, y: 0, z: -10 }, { x: 14.5, y: 0, z: 10 })).toBe(true)
  expect(clear({ x: -15, y: 0, z: -10 }, { x: -15, y: 0, z: 10 })).toBe(true)
  expect(clear({ x: -9, y: 0, z: 15 }, { x: 8, y: 0, z: 15 })).toBe(true)
  expect(clear({ x: -20, y: 8, z: -4 }, { x: 20, y: 8, z: -4 })).toBe(true)
})

test('the scene is deterministic, finite and needs few draw calls', () => {
  const build = () => {
    configure(reef)
    const scene = new T.Scene()
    const model = reefScene(T, scene, reef)
    return { scene, model }
  }
  const a = build(),
    b = build()
  expect(a.scene.children.length).toBeLessThanOrEqual(13)
  let triangles = 0
  for (const [i, node] of a.scene.children.entries()) {
    const { position } = node.geometry.attributes
    expect(position.array.every(Number.isFinite), node.name).toBe(true)
    expect(position.array, node.name).toEqual(b.scene.children[i].geometry.attributes.position.array)
    if (node.isInstancedMesh) {
      expect(node.instanceMatrix.array.every(Number.isFinite)).toBe(true)
      expect(node.instanceMatrix.array, node.name).toEqual(b.scene.children[i].instanceMatrix.array)
    }
    if (node.isMesh) {
      const vertices = node.geometry.index?.count ?? position.count
      triangles += (vertices / 3) * (node.isInstancedMesh ? node.count : 1)
    }
  }
  expect(triangles).toBeLessThan(700000)
  const sand = a.scene.getObjectByName('sand').material
  const shade = sand.uniforms.uShade.value
  expect(shade.image.data.some((value) => value > 0)).toBe(true)
  expect(shade.image.data).toEqual(
    b.scene.getObjectByName('sand').material.uniforms.uShade.value.image.data,
  )
  let disposed = false
  shade.addEventListener('dispose', () => {
    disposed = true
  })
  sand.dispose()
  expect(disposed).toBe(true)
  a.model.update(12.5)
  expect(a.scene.getObjectByName('rock').material.uniforms.uTime.value).toBe(12.5)
  expect(solids.length).toBeGreaterThan(20)
})

test('passing turtles keep divers and stunned enemies clear of the shell', () => {
  const { s, p } = game({ nextMode: 'horde' })
  const [enemy] = s.horde.enemies
  const [[x, z, , , top, base]] = s.movers
  Object.assign(p, { x, y: 1.75, z: z + 1.6 })
  Object.assign(enemy, { x, y: 0.6, z: z + 1.6, stunnedUntil: 10 })
  expect(fit(p.x, p.z, p.y)).toBe(true)
  expect(fit(enemy.x, enemy.z, enemy.y)).toBe(true)
  s.time = 0.3
  moveDecks(s)
  expect(p.y).toBeCloseTo(top)
  expect(enemy.y + 1.68).toBeCloseTo(base)
  expect(fit(p.x, p.z, p.y)).toBe(true)
  expect(fit(enemy.x, enemy.z, enemy.y)).toBe(true)
})

test('turtles replace the moving decks and their shells sit at deck height', () => {
  configure(reef)
  const scene = new T.Scene()
  const model = reefScene(T, scene, reef)
  const before = scene.children.length
  const move = deckModels(T, scene, reef, model.turtle)
  move(1)
  const turtles = scene.children.slice(before)
  expect(turtles).toHaveLength(4)
  for (const turtle of turtles) {
    expect(turtle.position.y).toBeCloseTo(2.06)
    turtle.geometry.computeBoundingBox()
    expect(turtle.geometry.boundingBox.max.y).toBeLessThan(0.05)
  }
})
