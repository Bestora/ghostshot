import { test, expect } from '@playwright/test'
const errors = []
test.beforeEach(async ({ page }) => {
  errors.length = 0
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.route('http://127.0.0.1:3100/', async (route) => {
    const response = await route.fetch()
    await route.fulfill({
      response,
      body: (await response.text()).replace(
        '</script>',
        'window.state=session;window.refresh=refresh;</script>',
      ),
    })
  })
  await page.addInitScript(() => {
    window.pads = []
    window.connect = (index) => {
      window.pads[index] = {
        id: 'Xbox Wireless Controller',
        connected: true,
        index,
        mapping: 'standard',
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
        axes: [0, 0, 0, 0],
      }
    }
    navigator.getGamepads = () => window.pads
    window.press = async (id, btn) => {
      const wait = () => new Promise(requestAnimationFrame)
      const b = window.pads[id].buttons[btn]
      b.pressed = true
      b.value = 1
      await wait()
      b.pressed = false
      b.value = 0
      await wait()
    }
  })
  await page.goto('/')
  await expect(page.locator('.slot')).toHaveCount(4)
})
test.afterEach(() => expect(errors).toEqual([]))

test('independent Xbox sticks, scoring, live update and reconnect', async ({ page }) => {
  await page.evaluate(async () => {
    connect(0)
    connect(1)
    await press(0, 0)
    await press(1, 0)
    await press(1, 9)
  })
  await expect(page.locator('.view')).toHaveCount(2)
  await page.waitForFunction(() => state.time > 1.05)
  await page.evaluate(() => {
    Object.assign(state.players[0], { x: 0, z: 0, yaw: 0 })
    Object.assign(state.players[1], { x: 0, z: -4 })
  })
  await page.evaluate(() => press(0, 7))
  await expect(page.locator('.view').first()).toContainText('1/15')
  const before = await page.evaluate(async () => {
    pads[0].axes[1] = -1
    pads[1].axes[2] = 1
    await new Promise(requestAnimationFrame)
    pads[0].axes[1] = 0
    pads[1].axes[2] = 0
    return state.players
  })
  expect(before[0].x).toBe(0)
  expect(before[0].z).toBeLessThan(0)
  expect(before[0].source).toBe(0)
  expect(before[1].source).toBe(1)
  await page.route('**/release.json', async (route) => {
    const meta = await (await route.fetch()).json()
    meta['src/main.js'].file += '?next'
    await route.fulfill({ json: meta })
  })
  await page.evaluate(() => refresh())
  await expect(page.locator('html')).toHaveAttribute('data-release', /next$/)
  const after = await page.evaluate(() => state.players)
  expect(after[0].x).toBe(before[0].x)
  expect(after[0].score).toBe(1)
  expect(after.map((p) => p.source)).toEqual([0, 1])
  await page.evaluate(() => {
    pads[0] = null
  })
  await expect(page.locator('#shade')).toBeVisible()
  await page.evaluate(async () => {
    connect(3)
    await press(3, 0)
    await press(3, 9)
  })
  await expect(page.locator('#shade')).toBeHidden()
  expect(await page.evaluate(() => state.players.map((p) => p.source))).toEqual([3, 1])
})

test('four controllers, distinct viewports, menu and return', async ({ page }) => {
  await page.evaluate(async () => {
    for (let i = 0; i < 4; i++) {
      connect(i)
      await press(i, 0)
    }
    await press(0, 9)
  })
  await expect(page.locator('.view')).toHaveCount(4)
  expect(await page.evaluate(() => new Set(state.players.map((p) => p.source)).size)).toBe(4)
  expect(
    await page
      .locator('.view')
      .evaluateAll((nodes) => new Set(nodes.map((el) => el.offsetLeft + ' ' + el.offsetTop)).size),
  ).toBe(4)
  await page.evaluate(() => press(3, 9))
  await page.click('#home')
  await expect(page.locator('#lobby')).toBeVisible()
})

test('solo against bot, audio, settings, end and replay', async ({ page }) => {
  await page.click('#mode')
  await page.click('#settings')
  await page.fill('#goal', '1')
  await page.waitForFunction(() => state.goal === 1)
  await page.click('#back')
  await page.click('#start')
  await expect(page.locator('#views')).toContainText('BOT')
  await page.waitForFunction(() => state.time > 1)
  await page.evaluate(() => {
    Object.assign(state.players[0], { x: 0, z: 0, yaw: 0 })
    Object.assign(state.players[1], { x: 0, z: -4 })
  })
  await page.keyboard.down('f')
  await expect(page.locator('#again')).toBeVisible({ timeout: 26000 })
  await expect(page.locator('#again')).toBeDisabled()
  await expect(page.locator('#shade')).toBeVisible()
  await expect(page.locator('.view canvas:not([hidden])')).toHaveCount(2)
  expect(
    await page.evaluate(() => ({
      musicStopped: state.music.paused,
      shotsStopped: state.clips.shot.every((c) => c.paused && !c.loop),
      fanfare: state.clips.win.length,
      repeating: state.clips.win[0].loop,
    })),
  ).toEqual({ musicStopped: true, shotsStopped: true, fanfare: 1, repeating: false })
  await page.waitForFunction(() => performance.now() > state.unlock)
  await expect(page.locator('#replayTitle')).toContainText('RUNDENWEGE')
  expect(await page.evaluate(() => state.film.final.victim)).toBe(1)
  await page.evaluate(() => {
    state.recap.start = performance.now() - 11600
  })
  await expect(page.locator('.timeline b')).toHaveCSS(
    'width',
    await page.locator('.timeline i').evaluate((el) => getComputedStyle(el).width),
  )
  await page.click('#review')
  await expect(page.locator('.timeline b')).not.toHaveAttribute('style', /100%/)
  expect(
    await page.evaluate(
      () =>
        state.music.paused &&
        Object.values(state.clips)
          .flat()
          .every((c) => c.paused || c.ended),
    ),
  ).toBe(true)
  await page.keyboard.up('f')
  await page.click('#again')
  await expect(page.locator('#roundView')).toHaveCount(0)
  await expect(page.locator('#shade')).toBeHidden()
  expect(await page.evaluate(() => state.players[0].score)).toBe(0)
})

test('pause options, strict invisibility and slower rocket', async ({ page }) => {
  await page.evaluate(async () => {
    connect(0)
    connect(1)
    await press(0, 0)
    await press(1, 0)
    await press(1, 9)
    await press(1, 9)
    await press(0, 2)
    await press(0, 3)
  })
  await expect(page.locator('#visibility')).toContainText('Unsichtbar')
  await expect(page.locator('#speed')).toContainText('75 %')
  await page.evaluate(async () => {
    await press(0, 9)
    await press(0, 4)
    state.players[0].yaw = 0
    await press(0, 7)
  })
  expect(await page.evaluate(() => state.players[0].pulse)).toBe(0)
  await expect(page.locator('.view').first()).toContainText('UNSICHTBAR')
  // The last viewport looks through the closed wall at z = -7.
  const views = await page.evaluate(async () => {
    const [target, viewer] = state.players
    Object.assign(target, { x: 0, z: -10, lastFire: -1 })
    Object.assign(viewer, { x: 0, z: 0, yaw: 0, echoCharge: true })
    const { spirit, outline } = state.gfx.actors[0]
    const [other, scan] = document.querySelectorAll('.scan')
    const result = []
    for (const mode of [1, 0]) {
      state.visibility = mode
      await press(1, 4)
      // A solid wall lies between the players. Only the scanning player's
      // independent 2D layer should contain a hollow outline.
      const ctx = scan.getContext('2d')
      const pixels = ctx.getImageData(scan.width / 2 - 35, scan.height / 2 - 20, 70, 60).data
      const lit = pixels.filter((n, i) => i % 4 === 3 && n > 200).length
      const edge = outline.edge
      const center = edge.getContext('2d').getImageData(edge.width / 2, edge.height / 2, 1, 1).data
      result.push([viewer.echoCharge, spirit.visible, other.hidden, scan.hidden, lit > 100, center[3]])
      viewer.pulse = 0
      await new Promise(requestAnimationFrame)
      result.push([spirit.visible, scan.hidden])
    }
    state.visibility = 3
    await new Promise(requestAnimationFrame)
    result.push([other.hidden, scan.hidden, spirit.visible])
    return result
  })
  expect(views).toEqual([
    [false, false, true, false, true, 0],
    [false, true],
    [false, false, true, false, true, 0],
    [false, true],
    [false, false, false],
  ])
})
