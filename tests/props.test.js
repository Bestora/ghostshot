import { test, expect } from '@playwright/test'
import * as T from 'three'
import { configure, free } from '../src/world.js'
import { plates } from '../src/routes.js'
import { initProps, stepProps, propModels } from '../src/props.js'

function setup(activeArena) {
  configure(activeArena)
  const s = { activeArena, players: [], traces: [], time: 0 }
  initProps(s)
  return s
}

test('Both districts keep all street props outside buildings and travel pads in one draw', () => {
  for (const map of [0, 1]) {
    const s = setup(map)
    const scene = new T.Scene()
    const draw = propModels(T, scene)
    for (const o of s.props.objects) {
      expect(free(o.x, o.z)).toBe(true)
      for (const [x, z] of plates(map)) expect(Math.hypot(x - o.x, z - o.z)).toBeGreaterThan(1.7)
    }
    draw(s)
    expect(scene.children).toHaveLength(1)
    const [mesh] = scene.children
    expect(mesh.count).toBeGreaterThan(0)
    expect(mesh.count).toBeLessThanOrEqual(mesh.instanceMatrix.count)
    expect(mesh.instanceMatrix.array.every(Number.isFinite)).toBe(true)
  }
})

test('Balls take a swept shot without consuming it, bounce, and settle', () => {
  const s = setup(0)
  const ball = s.props.objects[0]
  const { x, y, z } = ball
  s.traces.push({ x: x - 3, y, z, tx: x + 3, ty: y, tz: z, life: 0.42, max: 0.42 })
  const trace = structuredClone(s.traces)
  stepProps(s, 1 / 60)
  expect(s.traces).toEqual(trace)
  expect(ball.y).toBeGreaterThan(y)
  expect(ball.x).toBeGreaterThan(x)
  expect(ball.rz).toBeLessThan(0)
  s.traces[0].life = 0.4
  let bounced = false
  for (let i = 0; i < 420; i++) {
    const vy = ball.vy
    stepProps(s, 1 / 60)
    if (vy < 0 && ball.vy > 0) bounced = true
  }
  expect(bounced).toBe(true)
  expect(ball.y).toBe(y)
  expect(ball.vy).toBe(0)
  expect(ball.vx).toBe(0)
  expect(free(ball.x, ball.z)).toBe(true)
})

test('A player kicks a ball, jostles furniture and scatters leaves without player collision', () => {
  const s = setup(1)
  const targets = ['ball', 'chair', 'table'].map((kind) => s.props.objects.find((o) => o.kind === kind))
  const leaf = s.props.leaves[0]
  s.players = [...targets, leaf].map((o) => ({ x: o.x - 0.16, z: o.z, y: 0 }))
  const before = structuredClone(s.players)
  stepProps(s, 1 / 60)
  expect(s.players).toEqual(before)
  for (const o of targets) expect(o.x).toBeGreaterThan(o.homeX)
  expect(leaf.lift).toBe(1)
  s.players = []
  for (let i = 0; i < 240; i++) stepProps(s, 1 / 60)
  expect(leaf.lift).toBe(0)
  for (const item of targets.slice(1)) expect(item.x).toBeCloseTo(item.homeX, 3)
})
