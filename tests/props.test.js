import { test, expect } from '@playwright/test'
import * as T from 'three'
import { configure, free } from '../src/world.js'
import { maps } from '../src/themes/index.js'
import { plates } from '../src/routes.js'
import { initProps, stepProps, propModels } from '../src/props.js'

function setup(activeArena) {
  configure(activeArena)
  const s = { activeArena, players: [], traces: [], time: 0 }
  initProps(s)
  return s
}

test('All arenas keep street props outside buildings and travel pads in one draw', () => {
  for (const map of maps.keys()) {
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

function settle(s) {
  s.players = []
  s.traces = []
  for (let i = 0; i < 300; i++) stepProps(s, 1 / 60)
}

test('A nudge tips a chair, transfers momentum and leaves the furniture displaced', () => {
  const s = setup(0)
  const chair = s.props.objects.find((o) => o.kind === 'chair')
  const table = s.props.objects.find((o) => o.kind === 'table')
  const leaf = s.props.leaves[0]
  const x = chair.x
  const tableX = table.x
  s.players = [
    { x: x - 0.24, y: 0, z: chair.z },
    { x: leaf.x, y: 0, z: leaf.z },
  ]
  const before = structuredClone(s.players)
  stepProps(s, 1 / 60)
  expect(s.players).toEqual(before)
  expect(chair.vx).toBeGreaterThan(0)
  expect(leaf.lift).toBe(1)
  settle(s)
  expect(leaf.lift).toBe(0)
  expect(chair.tilt).toBeCloseTo(Math.PI / 2)
  expect(chair.x).toBeGreaterThan(x + 0.2)
  expect(table.x).toBeGreaterThan(tableX + 0.2)
  const resting = chair.x
  settle(s)
  expect(chair.x).toBeCloseTo(resting)
})

test('Tables skid, rotate and unseat their own independent parasols in both districts', () => {
  for (const arena of [0, 1]) {
    const s = setup(arena)
    const table = s.props.objects.find((o) => o.kind === 'table')
    const parasol = s.props.objects.find((o) => o.kind === 'umbrella')
    const x = table.x
    s.players = [{ x: x - 0.24, y: 0, z: table.z }]
    stepProps(s, 1 / 60)
    expect(parasol.mounted).toBe(false)
    expect(parasol.vx).toBeLessThan(0)
    settle(s)
    expect(table.x).toBeGreaterThan(x + 0.5)
    expect(table.yaw).not.toBe(0)
    expect(table.tilt).toBeGreaterThan(1)
    expect(parasol.tilt).toBeGreaterThan(1)
    expect(parasol.x).toBeLessThan(x - 0.5)
    for (const o of s.props.objects) expect(free(o.x, o.z)).toBe(true)
  }
})

test('A hit to the canopy dislodges it, a shot into the seat tips a chair', () => {
  for (const kind of ['umbrella', 'chair', 'table']) {
    const s = setup(0)
    const o = s.props.objects.find((o) => o.kind === kind)
    const { x, y, z } = o
    s.traces = [{ x, y, z: z - 3, tx: x, ty: y, tz: z + 3, life: 1, max: 1 }]
    stepProps(s, 1 / 60)
    expect(o.vz).toBeGreaterThan(0)
    settle(s)
    expect(o.tilt).toBeGreaterThan(1)
    expect(o.mounted).toBe(false)
  }
})

test('Props bounce off solid walls and migrate old saves from simulation or rendering', () => {
  const s = setup(1)
  s.props = { objects: [], leaves: [] }
  stepProps(s, 1 / 60)
  expect(s.props.version).toBeTruthy()
  const chair = s.props.objects.find((o) => o.kind === 'chair')
  Object.assign(chair, { x: 25.5, z: 0, vx: 12 })
  stepProps(s, 0.04)
  expect(chair.vx).toBeLessThan(0)
  expect(chair.x).toBeLessThan(26)
  s.props = { objects: [], leaves: [] }
  const draw = propModels(T, new T.Scene())
  draw(s)
  expect(s.props.objects.filter((o) => o.kind === 'umbrella')).toHaveLength(4)
})
