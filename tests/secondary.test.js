import { test, expect } from '@playwright/test'
import { start, step } from '../src/sim.js'
import { initParty } from '../src/scenarios.js'
import { stock, collect, available, bonuses } from '../src/pickups.js'
import { useGadget, tickGadgets } from '../src/secondary.js'
import { maps } from '../src/themes/index.js'
import { free } from '../src/world.js'
const silent = () => {}
function run(nextMode = 'classic', arena = 0) {
  const s = { mode: 'lobby', arena, slots: [0, 1], sensitivity: 1, nextMode }
  initParty(s)
  start(s)
  const [p, q] = s.players
  return { s, p, q, tick: (a = {}, dt = 1 / 60) => step(s, dt, (o) => (o === p ? a : {}), silent) }
}
test('six single-use items per map stay separate from the primary and ammo on an update', () => {
  for (const arena of maps.keys()) {
    const { s, p } = run('classic', arena)
    const items = s.pickups.filter((o) => bonuses[o.kind].secondary)
    expect(items).toHaveLength(6)
    const a = items[0]
    Object.assign(p, { x: a.x, z: a.z, rounds: 4, ammo: 'nitro' })
    collect(s, p, silent)
    expect([p.item, p.weapon, p.rounds]).toEqual(['frag', 0, 4])
    const before = s.pickups.slice()
    stock(s, free, s.pickups)
    expect(s.pickups).toEqual(before)
    expect(available(s, a)).toBe(false)
    s.gadgets = false
    expect(available(s, items[1])).toBe(false)
  }
})
for (const mode of ['classic', 'gun'])
  test(mode + ' grenade works with a cooling main and cannot skip a Gun Game stage', () => {
    const { s, p, q, tick } = run(mode)
    Object.assign(p, { x: 0, z: 0, yaw: 0, weapon: 5, item: 'frag', cool: 1, ammo: 'nitro', rounds: 3 })
    Object.assign(q, { x: 0, z: -4, y: 0, immune: 0 })
    if (s.gunGame) p.score = s.goal - 1
    tick({ secondary: true })
    expect([s.shots[0].weapon, p.item, p.weapon, p.rounds]).toEqual([8, null, 5, 3])
    p.item = 'decoy'
    for (let i = 0; i < 30; i++) tick({ secondary: true })
    expect(q.dead).toBeGreaterThan(0)
    expect(s.mode).toBe('play')
    expect(p.score).toBe(mode === 'gun' ? s.goal - 1 : 1)
    expect(p.item).toBe('decoy')
  })
test('shock respects cover, decoy expires on match time, zombies are stunned', () => {
  const { s, p, q } = run()
  Object.assign(p, { x: 0, z: -4, item: 'shock' })
  Object.assign(q, { x: 0, z: -10, immune: 0 })
  const trigger = () => {
    useGadget(s, p, { secondary: true }, silent)
    useGadget(s, p, {}, silent)
  }
  trigger()
  expect(q.vy).toBe(0)
  Object.assign(q, { z: -1 })
  p.item = 'shock'
  trigger()
  expect(q.vy).toBe(8)
  expect(q.carryZ).toBeGreaterThan(10)
  p.item = 'decoy'
  trigger()
  expect(s.decoys).toHaveLength(1)
  s.time = 5
  tickGadgets(s)
  expect(s.decoys).toEqual([])
  const h = run('horde')
  Object.assign(h.p, { item: 'shock', x: 0, z: 0 })
  const enemy = h.s.horde.enemies[0]
  Object.assign(enemy, { x: 0, z: -3 })
  useGadget(h.s, h.p, { secondary: true }, silent)
  expect(enemy.stunnedUntil).toBe(2)
  expect(h.q.vy).toBe(0)
})
