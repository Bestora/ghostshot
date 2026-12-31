import { test, expect } from '@playwright/test'
import { start, step, visibleTo } from '../src/sim.js'
import { beginHistory, recordPaths, recordFilm, playback } from '../src/history.js'
import { stages, updateStages } from '../src/arsenal.js'
import { plates } from '../src/routes.js'
import { free, halfSize } from '../src/world.js'
import { available } from '../src/pickups.js'

const empty = () => {}
function game(arena = 0) {
  const s = { arena, slots: [0, null, 2, 3], sensitivity: 1, visibility: 1 }
  start(s)
  beginHistory(s)
  return s
}
const tick = (s, buttons = {}, dt = 0.05) => {
  step(s, dt, (p) => (p.id === 0 ? buttons : {}), empty)
  recordFilm(s)
  recordPaths(s)
}

test('holding LB cannot waste a scan, reveal is private and a single charge expires after 1.4 seconds', () => {
  for (const arena of [0, 1]) {
    const s = game(arena)
    const [p, q, r] = s.players
    const eyes = s.pickups.filter((o) => o.kind === 3)
    expect(eyes).toHaveLength(3)
    s.visibility = 0
    expect(s.pickups.filter((o) => available(s, o))).toHaveLength(18)
    s.visibility = 1
    tick(s, { echo: true })
    expect(p.pulse).toBe(0)
    Object.assign(p, { x: eyes[0].x, z: eyes[0].z })
    tick(s, { echo: true })
    expect(p.echoCharge).toBe(true)
    expect(p.pulse).toBe(0)
    expect(available(s, eyes[0])).toBe(false)
    Object.assign(p, { x: eyes[1].x, z: eyes[1].z })
    tick(s)
    expect(available(s, eyes[1])).toBe(true)
    tick(s, { echo: true })
    expect(visibleTo(s, p, q)).toBe(true)
    expect(visibleTo(s, p, r)).toBe(true)
    expect(visibleTo(s, q, p)).toBe(false)
    expect(p.echoCharge).toBe(false)
    expect(p.pulse).toBe(1.4)
    Object.assign(p, { x: 0, z: 0 })
    for (let i = 0; i < 29; i++) tick(s, { echo: true })
    expect(visibleTo(s, p, q)).toBe(false)
  }
})

test('old nine-stage game can finish on the blade while the next match uses all fifteen', () => {
  const s = game()
  const [a, b] = s.players
  s.goal = 9
  delete s.stages
  Object.assign(a, { weapon: 0, score: 7, x: 0, z: 0, yaw: 0, immune: 0 })
  Object.assign(b, { x: 0, z: -2, immune: 0 })
  updateStages(s)
  expect([a.weapon, a.score, s.goal]).toEqual([0, 7, 9])
  tick(s, { fire: true })
  tick(s)
  expect(a.weapon).toBe(5)
  expect(s.goal).toBe(9)
  start(s)
  expect(s.goal).toBe(15)
  expect(new Set(stages).size).toBe(15)
  expect(stages.at(-1)).toBe(5)
})

test('catapults reach the rooftops, portal endpoints stay in bounds and travel leaves a cut in the path', () => {
  expect(halfSize).toBe(26)
  for (const [x, z] of plates(0)) {
    const s = game(),
      a = s.players[0]
    Object.assign(a, { x, z })
    tick(s, { jump: true })
    for (let i = 0; i < 14; i++) tick(s)
    expect(a.y).toBeGreaterThan(5)
  }
  for (const [i, [x, z]] of plates(1).entries()) {
    const s = game(1),
      a = s.players[0]
    expect(free(x, z)).toBe(true)
    Object.assign(a, { x, z })
    tick(s)
    tick(s, { warp: true })
    expect([a.x, a.z]).toEqual(plates(1)[i ^ 1])
    expect(s.history.paths[0].at(-1).cut).toBe(true)
    for (let j = 0; j < 65; j++) tick(s, { warp: true })
    expect([a.x, a.z]).toEqual(plates(1)[i ^ 1])
    tick(s)
    tick(s, { warp: true })
    expect([a.x, a.z]).toEqual([x, z])
  }
})

test('film preserves shooter, weapon and victim for a noncontiguous roster without changing live visibility', () => {
  const s = game(),
    [a, b] = s.players
  Object.assign(a, { weapon: 5, x: 0, z: 0, yaw: 0, immune: 0 })
  Object.assign(b, { x: 0, z: -1.6, immune: 0 })
  for (let n = 0; n < 40; n++) tick(s)
  tick(s, { fire: true })
  const clip = s.film.kills[2]
  expect(clip.samples.length).toBeLessThan(42)
  expect(clip.hitAt - clip.samples[0].time).toBeLessThanOrEqual(1.32)
  expect(s.history.paths[1].at(-1).dead).toBe(true)
  expect(a.weapon).toBe(stages[1])
  expect(playback(clip, 1).players[0].weapon).toBe(5)
  a.x = 8
  const replay = playback(clip, 0.5)
  expect(replay.players[0].x).toBe(0)
  expect(replay.players[1].dead).toBe(0)
  expect(b.dead).toBeGreaterThan(0)
  expect(visibleTo(s, b, a)).toBe(false)
  for (let n = 0; n < 33; n++) tick(s)
  expect(s.film.kills[2]).toBeUndefined()
  expect(s.history.paths[1].findLast((p) => !p.dead).cut).toBeTruthy()
  start(s)
  beginHistory(s)
  expect(s.history.paths[0]).toHaveLength(1)
  expect(s.film.recent).toHaveLength(1)
})
