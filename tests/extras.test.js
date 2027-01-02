import { test, expect } from '@playwright/test'
import { start, step, scanActive } from '../src/sim.js'
import { kick } from '../src/impact.js'
import { moveDecks } from '../src/movers.js'
import { hazard, schedule } from '../src/events.js'
import { eliminate, pick } from '../src/rogue.js'
import { audioTheme } from '../src/audio.js'
import { maps } from '../src/themes/index.js'
import { themeName } from '../src/themeWeapons.js'
import { arsenal } from '../src/arsenal.js'
import { halfSize } from '../src/world.js'
import { statSync } from 'node:fs'

function game(options) {
  const s = { sensitivity: 1, slots: [0, 1, 2, null], ...options }
  start(s)
  return s
}

test('weapon kick starts with firing, settles during sustained fire and does not change aim', () => {
  for (const impact of [true, false]) {
    const s = game({ impact })
    const [p, other] = s.players
    Object.assign(p, { x: 0, z: 0, pitch: 0, yaw: 0, weapon: 2 })
    const fire = () =>
      step(
        s,
        0.05,
        (who) => ({ fire: who === p }),
        () => {},
      )
    fire()
    expect(kick(p, s.time) > 0).toBe(impact)
    expect(kick(other, s.time)).toBe(0)
    const burst = p.burstAt
    for (let i = 0; i < 10; i++) fire()
    expect(p.lastFire).toBeGreaterThan(0.35)
    expect(p.burstAt).toBe(burst)
    expect(kick(p, s.time)).toBe(0)
    expect([p.pitch, p.yaw]).toEqual([0, 0])
  }
})

test('all themes keep the arena size, named weapons, music, shots and working moving decks', () => {
  expect(halfSize).toBe(26)
  expect(maps).toHaveLength(17)
  for (const [arena, map] of maps.entries()) {
    const s = game({ arena })
    expect(s.activeArena).toBe(arena)
    expect(s.theme).toBe(map.key)
    expect(s.movers).toHaveLength(4)
    const deck = s.movers[0],
      p = s.players[0]
    const before = deck[1]
    Object.assign(p, { x: deck[0], z: deck[1], y: deck[4], grounded: true })
    s.time = 0.25
    moveDecks(s)
    expect(p.z).toBeGreaterThan(before)
    expect(p.z).toBeCloseTo(deck[1])
    if (!map.key) continue
    for (const id of arsenal.keys()) expect(themeName(map.key, id)).toBeTruthy()
    const theme = audioTheme(map.key)
    expect(theme).toBe(map.key === 'reef' ? '' : map.key)
    const tracks = theme
      ? ['themes/' + theme + '.mp3', 'themes/' + theme + '-shot.mp3']
      : ['ghostshot.mp3', 'sfx/shot.mp3']
    for (const track of tracks) expect(statSync('public/' + track).size).toBeGreaterThan(0)
  }
})

test('alien and dinosaur hazards take separate turns, including in playback', () => {
  const s = game({ aliens: true, dinosaurs: true })
  const [p] = s.players
  const alien = { id: 'aliens', start: 10, end: 19, seed: 0 }
  const dino = { id: 'dinosaurs', start: 28, end: 35, seed: 0 }
  const saucers = schedule(s, 16, alien)
  expect(saucers.beams).toHaveLength(2)
  expect(saucers.stomp).toBeUndefined()
  Object.assign(p, { x: saucers.beams[0].x, z: saucers.beams[0].z })
  hazard(p, saucers, 16)
  expect(p.beamed).toBe(true)
  expect(p.vy).toBeGreaterThan(0)
  expect(schedule(s, 19, alien).beams).toEqual([])
  Object.assign(p, { x: 0, z: 0, grounded: true, vy: 0 })
  const time = dino.start + 1.5 + 24 / 11
  const rex = schedule(s, time, dino)
  expect(rex.beams).toEqual([])
  expect(rex.stomp.radius).toBeCloseTo(24)
  hazard(p, rex, time)
  expect(p.grounded).toBe(false)
  expect(p.beamed).toBe(false)
  expect(p.vy).toBeGreaterThan(0)
})

test('roguelike drafts, changes weapons, eliminates after three lives and awards last survivor', () => {
  const s = game({ nextMode: 'rogue' })
  const [a, b, c] = s.players
  expect(a.lives).toBe(3)
  expect(new Set(a.options).size).toBe(3)
  pick(s, a, { choice: 1 })
  expect(a.options).toBeNull()
  const weapon = a.weapon
  eliminate(s, a, b)
  expect(a.weapon).not.toBe(weapon)
  expect(a.options).toHaveLength(3)
  s.time += 6
  pick(s, a, {})
  expect(a.options).toBeNull()
  for (let i = 0; i < 2; i++) eliminate(s, a, b)
  expect(b.out).toBe(true)
  expect(s.mode).toBe('play')
  for (let i = 0; i < 3; i++) eliminate(s, c, a)
  expect(s.mode).toBe('end')
  expect(s.winner).toBe(c.id)
})

test('continuous Echo is independent of charges and disabled for dead players and co-op', () => {
  const s = game({ visibility: 3 })
  const [p] = s.players
  expect(scanActive(s, p)).toBe(true)
  p.dead = 1
  expect(scanActive(s, p)).toBe(false)
  const horde = game({ visibility: 3, nextMode: 'horde' })
  expect(scanActive(horde, horde.players[0])).toBe(false)
})
