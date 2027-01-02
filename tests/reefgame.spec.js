import { test, expect } from '@playwright/test'
import { maps } from '../src/themes/index.js'

const reef = maps.findIndex(({ key }) => key === 'reef')
const errors = []
test.beforeEach(async ({ page }) => {
  errors.length = 0
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-700))
  })
  await page.route('/', async (route) => {
    const response = await route.fetch()
    await route.fulfill({
      response,
      body: (await response.text()).replace('</script>', 'window.state=session;</script>'),
    })
  })
  await page.goto('/')
  await expect(page.locator('.slot')).toHaveCount(4)
})
test.afterEach(() => expect(errors).toEqual([]))

async function shot(page, name) {
  if (!process.env.GHOSTSHOT_SHOTS) return
  await page.screenshot({ path: test.info().outputPath(name + '.png') })
}

test('reef lobby, swimming at two depths, visual effects and return to land', async ({ page }) => {
  expect(reef).toBe(16)
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.evaluate((id) => {
    state.arena = id - 1
    state.nextMode = 'horde'
  }, reef)
  await page.click('#district')
  await expect(page.locator('#district')).toContainText('Versunkenes Riff')
  await shot(page, 'reef-lobby')
  await page.click('#settings')
  await expect(page.locator('#panel')).toContainText('Festes Szenario')
  await expect(page.locator('#eventList')).toHaveCount(0)
  await page.click('#back')
  await page.click('#start')
  await expect(page.locator('.view')).toHaveCount(1)
  await page.waitForFunction(() => state.time > 0.1)
  expect(await page.evaluate(() => [state.theme, state.director.current, state.director.next])).toEqual([
    'reef',
    null,
    null,
  ])
  await shot(page, 'reef-spawn')
  expect(await page.evaluate(() => new URL(state.music.src).pathname)).toBe('/ghostshot.mp3')
  await page.mouse.down()
  await page.waitForFunction(() => state.clips?.shot?.length > 0)
  await page.mouse.up()
  expect(await page.evaluate(() => new URL(state.clips.shot[0].src).pathname)).toBe('/sfx/shot.mp3')
  await page.keyboard.down('Space')
  await page.waitForFunction(() => state.players[0].y > 2.5)
  await page.keyboard.up('Space')
  await shot(page, 'reef-swim')
  await page.keyboard.down('c')
  await page.waitForFunction(() => state.players[0].y < 0.05)
  await page.keyboard.up('c')
  expect(await page.evaluate(() => state.players[0].slideUntil)).toBe(0)
  await page.keyboard.press('p')
  await expect(page.locator('#home')).toBeVisible()
  await expect(page.locator('#eventList')).toHaveCount(0)
  await page.click('#home')
  await page.click('#district')
  await expect(page.locator('#district')).toContainText('Neon City')
  await page.click('#settings')
  await expect(page.locator('#eventList')).toBeVisible()
  await page.click('#back')
  await page.click('#start')
  await page.waitForFunction(() => state.time > 0.1)
  expect(await page.evaluate(() => !!state.director.next)).toBe(true)
})
test('reef controller split screen, four distinct views, independent depth and a winning shot', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1080, height: 640 })
  await page.evaluate(async () => {
    const pads = Array.from({ length: 4 }, (_, index) => ({
      index,
      id: 'Xbox Wireless Controller',
      mapping: 'standard',
      connected: true,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    }))
    navigator.getGamepads = () => pads
    const tap = async (i, b) => {
      pads[i].buttons[b].pressed = true
      await new Promise(requestAnimationFrame)
      pads[i].buttons[b].pressed = false
      await new Promise(requestAnimationFrame)
    }
    for (let i = 0; i < 4; i++) await tap(i, 0)
    // LB cycles maps backwards directly from Neon City to the reef.
    await tap(0, 4)
    await tap(0, 2)
    state.scoreLimit = 1
    await tap(0, 9)
  })
  await expect(page.locator('.view')).toHaveCount(4)
  await page.waitForFunction(() => state.time > 0.1)
  expect(await page.evaluate(() => state.theme)).toBe('reef')
  await shot(page, 'reef-split')
  await page.evaluate(() => {
    navigator.getGamepads()[1].buttons[0].pressed = true
  })
  await page.waitForFunction(() => state.players[1].y > 1)
  await page.evaluate(() => {
    navigator.getGamepads()[1].buttons[0].pressed = false
    navigator.getGamepads()[1].buttons[1].pressed = true
  })
  await page.waitForFunction(() => state.players[1].y < 0.05)
  expect(await page.evaluate(() => state.players.map((p) => p.crouch))).toEqual([0, 0, 0, 0])
  expect(await page.evaluate(() => state.players[0].y)).toBe(0)
  expect(await page.evaluate(() => state.renderer.getContext().getError())).toBe(0)
  // LT and RT should not change hidden random events for the next arena.
  const choices = await page.evaluate(() => [state.aliens, state.dinosaurs])
  await page.evaluate(async () => {
    const buttons = navigator.getGamepads()[0].buttons
    for (const id of [9, 6, 7]) {
      buttons[id].pressed = true
      await new Promise(requestAnimationFrame)
      buttons[id].pressed = false
      await new Promise(requestAnimationFrame)
    }
  })
  await expect(page.locator('#heading')).toHaveText('Pause')
  expect(await page.evaluate(() => [state.aliens, state.dinosaurs])).toEqual(choices)
  await page.click('#back')
  // Put the first player in front of P4. Shoot with the fourth pad at depth.
  await page.evaluate(() => {
    const pads = navigator.getGamepads()
    pads[1].buttons[1].pressed = false
    Object.assign(state.players[0], { x: 0, y: 4, z: -6, immune: 0 })
    Object.assign(state.players[3], { x: 0, y: 4, z: -3, yaw: 0, pitch: 0 })
    pads[3].buttons[7].pressed = true
  })
  await expect(page.locator('#heading')).toHaveText('P4 gewinnt!')
  expect(await page.evaluate(() => [state.winner, ...state.players.map((p) => p.score)])).toEqual([
    3, 0, 0, 0, 1,
  ])
  await expect(page.locator('#back')).toBeEnabled()
  await shot(page, 'reef-couch-win')
  await page.click('#back')
  await expect(page.locator('#district')).toContainText('Versunkenes Riff')
})

test('the reef lobby keeps both map controls and the swim hint inside a short screen', async ({
  page,
}) => {
  await page.evaluate((id) => {
    state.arena = id - 1
  }, reef)
  await page.click('#district')
  for (const [width, height] of [
    [844, 390],
    [480, 270],
    [390, 844],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    for (const id of ['#district', '#mode', '#mapHint', '#start']) {
      const field = page.locator(id)
      await expect(field).toBeInViewport({ ratio: 0.99 })
      if (id !== '#mapHint') await field.click({ trial: true })
    }
  }
})
