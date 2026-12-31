import { test, expect } from '@playwright/test'
import * as T from 'three'
import { start, step } from '../src/sim.js'
import { schedule, eventModels } from '../src/events.js'
import { eventIds, initParty, tickDirector, replan, gaps } from '../src/scenarios.js'
import { maps } from '../src/themes/index.js'
import { bonuses, available, collect, stock } from '../src/pickups.js'
import { fit, free } from '../src/world.js'
const silent = () => {}
function game(arena = 0) {
  const s = { mode: 'lobby', arena, slots: [0, 1, 2, 3], sensitivity: 1 }
  initParty(s)
  start(s)
  return s
}

test('random draws exhaust the whole bag without overlap or back-to-back repeats', () => {
  for (const [pace, [min, max]] of gaps.entries()) {
    const s = game()
    s.pace = pace
    const d = s.director
    expect(d.next.id).toBe('moon')
    expect(d.next.start).toBeGreaterThanOrEqual(6)
    expect(d.next.start).toBeLessThan(10)
    const seen = new Set()
    for (let i = 0; i < eventIds.length * 3; i++) {
      const before = d.next,
        cues = []
      s.time = before.start - 2.95
      tickDirector(s, (k) => cues.push(k))
      tickDirector(s, (k) => cues.push(k))
      expect(d.current).toBeNull()
      expect(cues).toEqual(['click'])
      s.time = before.start
      tickDirector(s, silent)
      expect(d.current).toBe(before)
      expect(d.next.start - before.end).toBeGreaterThanOrEqual(min)
      expect(d.next.start - before.end).toBeLessThanOrEqual(max)
      expect(d.next.id).not.toBe(d.current.id)
      seen.add(before.id)
      if ((i + 1) % eventIds.length === 0) {
        expect(seen.size).toBe(eventIds.length)
        seen.clear()
      }
    }
  }
})

test('pause can queue, disable or limit the next scenario to one choice', () => {
  const s = game()
  s.time = s.director.next.start
  tickDirector(s, silent)
  s.mode = 'pause'
  s.requested = 'ducks'
  replan(s)
  expect(s.director.current.id).toBe('moon')
  expect(s.director.next.id).toBe('ducks')
  expect(s.director.next.start).toBeGreaterThan(s.director.current.end)
  for (const key of eventIds) s[key] = false
  replan(s)
  expect(s.director.current).toBeNull()
  expect(s.director.next).toBeNull()
  s.gust = true
  replan(s)
  for (let i = 0; i < 4; i++) {
    s.time = s.director.next.start
    tickDirector(s, silent)
    expect(s.director.current.id).toBe('gust')
    expect(s.director.next.start - s.director.current.end).toBeGreaterThanOrEqual(7)
  }
})

test('moon lifts everyone, slows loose balls and lets a player steer a higher jump, then resets', () => {
  const s = game()
  s.director.next = { id: 'moon', start: 0, end: 14, seed: 1 }
  const p = s.players[0]
  Object.assign(p, { x: 2, z: 5, yaw: 0 })
  const draw = () => step(s, 1 / 60, (q) => (q === p ? { forward: 1 } : {}), silent)
  draw()
  expect(s.players.every((o) => !o.grounded && o.vy > 0)).toBe(true)
  expect(s.props.objects.some((o) => o.kind === 'ball' && o.vy > 0)).toBe(true)
  for (let i = 0; i < 50; i++) draw()
  expect(p.z).toBeLessThan(3)
  expect(s.gravityScale).toBeCloseTo(0.3)
  // Jump under open sky. The bridge at the origin caps a jump at 16 cm.
  Object.assign(p, { x: 18, z: 16, y: 0, vy: 0, grounded: true })
  let maxY = 0
  for (let i = 0; i < 240; i++) {
    step(s, 1 / 60, (q) => ({ jump: q === p && i === 0 }), silent)
    maxY = Math.max(maxY, p.y)
  }
  expect(maxY).toBeGreaterThan(7)
  expect(p.grounded).toBe(true)
  s.time = 14
  draw()
  expect(s.gravityScale).toBe(1)
})

test('all maps have 8 usable ammo boxes that retain cooldowns after hot mounting', () => {
  for (const arena of maps.keys()) {
    const s = game(arena)
    const ammo = s.pickups.filter((o) => bonuses[o.kind].rounds)
    expect(ammo).toHaveLength(8)
    expect(new Set(ammo.map((o) => o.kind)).size).toBe(4)
    for (const o of ammo) {
      expect(fit(o.x, o.z, o.y)).toBe(true)
      const p = { x: o.x, z: o.z, y: o.y }
      collect(s, p, silent)
      expect(p.ammo).toBe(bonuses[o.kind].id)
      expect(p.rounds).toBe(bonuses[o.kind].rounds)
      expect(available(s, o)).toBe(false)
    }
    stock(s, free, s.pickups)
    expect(s.pickups.filter((o) => bonuses[o.kind].rounds)).toEqual(ammo)
    s.time = 18
    expect(ammo.every((o) => available(s, o))).toBe(true)
    s.specialAmmo = false
    expect(ammo.some((o) => available(s, o))).toBe(false)
  }
})

test('every event can be replayed and hidden without stale models or invalid transforms', () => {
  const s = game(14)
  const scene = new T.Scene()
  const draw = eventModels(T, scene)
  for (const id of eventIds) {
    const cue = { id, start: 1, end: 10, seed: 1234 }
    for (const t of [1, 2.1, 5, 7]) {
      expect(schedule(s, t, cue).id).toBe(id)
      draw(s, t, cue)
      let count = 0
      scene.traverseVisible((node) => {
        if (!node.isInstancedMesh) return
        count += node.count
        expect(node.count).toBeLessThanOrEqual(node.instanceMatrix.count)
        expect(node.instanceMatrix.array.every(Number.isFinite)).toBeTruthy()
      })
      if (t === 5) expect(count, id).toBeGreaterThan(0)
    }
    draw(s, 11, null)
    scene.traverseVisible((node) => expect(node.isInstancedMesh).toBeFalsy())
  }
})
