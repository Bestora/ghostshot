import { test, expect } from '@playwright/test'
import * as T from 'three'
import { trails } from '../src/recap.js'
import { palette } from '../src/art.js'

test('the most recent crossing wins, independent of player order, including replay rewinds', () => {
  const point = (t, x, z, cut = false) => ({ t, x, y: 0, z, cut })
  const red = [point(0, -3, 0), point(1, 3, 0), point(3, -3, 0), point(4, 8, 7, true)]
  const green = [point(0, 0, -3), point(2, 0, 3), point(5, 0, -3)]
  for (const firstRed of [false, true]) {
    const scene = new T.Scene()
    const ids = firstRed ? [1, 3] : [3, 1]
    const draw = trails(
      scene,
      firstRed ? [red, green] : [green, red],
      ids.map((id) => ({ id })),
    )
    const [rim, line] = scene.children
    const latest = (t) => {
      draw(t)
      expect(rim.count).toBe(line.count)
      const color = new T.Color()
      line.getColorAt(line.count - 1, color)
      return '#' + color.getHexString()
    }
    expect(latest(1)).toBe(palette[1][0])
    expect(latest(2)).toBe(palette[3][0])
    expect(latest(3)).toBe(palette[1][0])
    expect(latest(4)).toBe(palette[1][0])
    expect(line.count).toBe(3)
    expect(latest(5)).toBe(palette[3][0])
    draw(0)
    expect(line.count).toBe(0)
    expect(latest(3.2)).toBe(palette[1][0])
  }
})
