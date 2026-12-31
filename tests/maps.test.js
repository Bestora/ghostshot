import { test, expect } from '@playwright/test'
import { cast, configure, fit, free, halfSize, parkour, refuges, tunnels } from '../src/world.js'
import { spawn } from '../src/sim.js'

const silent = () => {}
const walker = (x, z, dx, dz) => ({ ...spawn(0), x, z, yaw: Math.atan2(dx, -dz) })

test('both entrances of each tunnel allow passage under a solid, walkable roof', () => {
  for (const id of [0, 1]) {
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
          parkour(p, { forward: 1, jump: i === 62 }, 1 / 60, i / 60, silent)
          highest = Math.max(highest, p.y)
        }
        expect(highest).toBeCloseTo(clearance - 1.68)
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
  for (const id of [0, 1]) {
    configure(id)
    for (let i = 0; i < 4; i++) expect(free(spawn(i).x, spawn(i).z)).toBe(true)
    for (const [x, z] of refuges) expect(free(x, z)).toBe(true)
    const open = new Set()
    const stride = halfSize * 4 + 1
    for (let x = -halfSize; x <= halfSize; x += 0.5)
      for (let z = -halfSize; z <= halfSize; z += 0.5) if (free(x, z)) open.add(2 * (stride * x + z))
    expect(open.size / 4).toBeGreaterThan(1600)
    const stack = [0]
    while (stack.length) {
      const xy = stack.pop()
      if (open.delete(xy)) stack.push(xy - 1, xy + 1, xy - stride, xy + stride)
    }
    expect(open.size).toBe(0)
  }
})
