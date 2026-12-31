import { test, expect } from '@playwright/test'
import { cast, configure, fit, free, halfSize, parkour, refuges, tunnels } from '../src/world.js'
import { layouts } from '../src/layouts/index.js'
import { maps } from '../src/themes/index.js'
import { usePlate } from '../src/routes.js'
import { spawn, start } from '../src/sim.js'

const silent = () => {}
const walker = (x, z, dx, dz) => ({ ...spawn(0), x, z, yaw: Math.atan2(dx, -dz) })

test('both entrances of each tunnel allow passage under a solid, walkable roof', () => {
  for (const id of maps.keys()) {
    configure(id)
    expect(tunnels.length).toBeGreaterThanOrEqual(2)
    for (const { x, z, alongX, width, length, level, clearance } of tunnels) {
      expect(free(x, z)).toBe(true)
      expect(fit(x, z, level)).toBe(true)
      expect(fit(x, z, level - 0.1)).toBe(false)
      expect(cast({ x, z }, 0, 0, 10, 1)).toBeCloseTo(clearance - 1.42)
      for (const dir of [-1, 1]) {
        const dx = alongX ? dir : 0
        const dz = alongX ? 0 : dir
        expect(cast({ x, z }, dz, dx, 10)).toBeCloseTo(width / 2)
        const distance = length + 4
        const p = walker(x - (dx * distance) / 2, z - (dz * distance) / 2, dx, dz)
        expect(cast(p, dx, dz, distance)).toBe(distance)
        let highest = 0
        for (let i = 0; i < Math.ceil((distance * 60) / 6.25); i++) {
          parkour(p, { forward: 1, jump: i === 35 }, 1 / 60, i / 60, silent)
          highest = Math.max(highest, p.y)
        }
        // The tallest arches can accommodate the entire normal jump.
        if (clearance - 1.68 < 2.34) expect(highest).toBeCloseTo(clearance - 1.68)
        else expect(highest).toBeGreaterThan(2.33)
        expect(p.y).toBe(0)
        expect((p.x - x) * dx + (p.z - z) * dz).toBeGreaterThan(length / 2 + 1.9)
      }
    }
  }
})

test('outer stairs connect to every rooftop route on foot', () => {
  const routes = [
    [
      [-19.5, 3, 0, 1, 135],
      [7, 20, -1, 0, 145],
      [20, 6, 0, -1, 155],
      [3, -19.3, 1, 0, 125],
    ],
    [
      [-20, 19, 0, -1, 125],
      [-20, -18, 0, 1, 111],
      [-1, -19.5, -1, 0, 82],
      [-2.8, 20, 1, 0, 135],
      [20.5, 2, 0, 1, 175],
    ],
  ]
  for (const [id, paths] of routes.entries()) {
    configure(id)
    for (const [x, z, dx, dz, frames] of paths) {
      expect(free(x, z)).toBe(true)
      const p = walker(x, z, dx, dz)
      for (let i = 0; i < frames; i++) parkour(p, { forward: 1 }, 1 / 60, i / 60, silent)
      expect(p.y).toBeCloseTo(3.6)
      expect(p.grounded).toBeTruthy()
      expect(Math.hypot(p.x - x, p.z - z)).toBeCloseTo((6.25 * frames) / 60)
    }
  }
})

test('the street network in each arena is connected on a half-unit grid', () => {
  const grids = []
  expect(halfSize).toBe(26)
  for (const id of maps.keys()) {
    configure(id)
    for (let i = 0; i < 4; i++) expect(free(spawn(i, id).x, spawn(i, id).z)).toBe(true)
    for (const [x, z] of refuges) expect(free(x, z)).toBe(true)
    const open = new Set()
    const stride = halfSize * 4 + 1
    for (let x = -halfSize; x <= halfSize; x += 0.5)
      for (let z = -halfSize; z <= halfSize; z += 0.5) if (free(x, z)) open.add(2 * (stride * x + z))
    expect(open.size / 4).toBeGreaterThan(1600)
    // Changing only signs, colour or a handful of crates should fail this check.
    for (const other of grids) {
      let difference = 0
      for (const key of open) if (!other.has(key)) difference++
      for (const key of other) if (!open.has(key)) difference++
      expect(difference / 4, maps[id].name).toBeGreaterThan(300)
    }
    grids.push(new Set(open))
    const stack = [0]
    while (stack.length) {
      const xy = stack.pop()
      if (open.delete(xy)) stack.push(xy - 1, xy + 1, xy - stride, xy + stride)
    }
    expect(open.size).toBe(0)
  }
})

test('each themed staircase can be climbed onto its landing without jumping', () => {
  for (const [arena, plan] of layouts.entries()) {
    if (!plan) continue
    configure(arena)
    for (const [x, z, dx, dz, , height] of plan.stairs) {
      const length = Math.hypot(dx, dz)
      const p = walker(x - (dx * 0.65) / length, z - (dz * 0.65) / length, dx, dz)
      for (let i = 0; i < Math.ceil(((length + 1.1) * 60) / 6.25); i++)
        parkour(p, { forward: 1 }, 1 / 60, i / 60, silent)
      const label = [maps[arena].name, x, z].join(' ')
      expect(p.y, label).toBeGreaterThanOrEqual(height - 0.02)
      expect(Math.hypot(p.x - x, p.z - z), label).toBeGreaterThan(length + 0.29)
    }
  }
})

test('all shuttle routes have enough headroom above and below the moving deck', () => {
  for (const [arena, plan] of layouts.entries()) {
    if (!plan) continue
    const s = { arena, slots: [0, 1, null, null] }
    start(s)
    for (const [i, [x, z, endX, endZ]] of plan.rides.entries()) {
      const height = s.movers[i][4]
      for (let j = 0; j <= 32; j++) {
        const a = x + ((endX - x) * j) / 32
        const b = z + ((endZ - z) * j) / 32
        expect(free(a, b) && fit(a, b, height), maps[arena].name + ' shuttle ' + i).toBe(true)
      }
    }
  }
})

test('themed starts have cover, power-ups have floors and every plate has a usable exit', () => {
  for (const [arena, plan] of layouts.entries()) {
    if (!plan) continue
    const s = { arena, slots: [0, 1, 2, 3], nextMode: 'gun' }
    start(s)
    const label = maps[arena].name
    expect(s.activeArena).toBe(arena)
    expect(
      s.players.map((p) => [p.x, p.z]),
      label,
    ).toEqual(plan.starts)
    for (const a of s.players) {
      expect(cast(a, Math.sin(a.yaw), -Math.cos(a.yaw), 5), label).toBeGreaterThan(4)
      for (const b of s.players.slice(a.id + 1)) {
        expect(cast(a, b.x - a.x, b.z - a.z, 1), label).toBeLessThan(1)
      }
    }
    expect(s.pickups, label).toHaveLength(21)
    expect(
      s.pickups.filter((p) => p.y > 0),
      label,
    ).toHaveLength(3)
    for (const { x, z, y } of s.pickups) {
      expect(fit(x, z, y), label).toBe(true)
      if (y) expect(fit(x, z, y - 0.05), label).toBe(false)
    }
    for (const [i, [x, z]] of plan.pads.entries()) {
      const p = walker(x, z, 0, 1)
      expect(free(x, z), label).toBe(true)
      usePlate(s, p, { jump: true, warp: true }, silent)
      if (plan.pads.length === 4) expect([p.x, p.z], label).toEqual(plan.pads[i ^ 1])
      else {
        expect(p.vy, label).toBe(15)
        expect(cast(p, 0, 0, 7, 1), label).toBe(7)
      }
    }
  }
})
