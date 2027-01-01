import { test, expect } from '@playwright/test'

const send = (page, ...inputs) => page.evaluate((inputs) => window.send(...inputs), inputs)
const focus = (page, key) => expect(page.locator('#' + key)).toBeFocused()
test.beforeEach(async ({ page }) => {
  await page.route('/', async (route) => {
    const response = await route.fetch()
    await route.fulfill({
      response,
      body: (await response.text()).replace('</script>', 'window.state=session;</script>'),
    })
  })
  await page.addInitScript(() => {
    const pads = []
    navigator.getGamepads = () => pads
    const buttons = {
      A: 0,
      B: 1,
      X: 2,
      Y: 3,
      RB: 5,
      RT: 7,
      menu: 9,
      up: 12,
      down: 13,
      left: 14,
      right: 15,
    }
    const frame = () => new Promise(requestAnimationFrame)
    window.pad = (index, connected = true) => {
      pads[index] = connected
        ? {
            index,
            connected,
            id: 'Xbox Wireless Controller',
            mapping: 'standard',
            buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
            axes: [0, 0, 0, 0],
          }
        : null
    }
    window.send = async (...inputs) => {
      for (const token of inputs) {
        const [key, id = 0] = token.split(':')
        const pad = pads[id]
        if (key in buttons) pad.buttons[buttons[key]].pressed = true
        else
          pad.axes = {
            stickUp: [0, -1],
            stickDown: [0, 1],
            stickLeft: [-1, 0],
            stickRight: [1, 0],
            scroll: [0, 0, 0, 1],
          }[key]
        await frame()
        pad.axes = [0, 0, 0, 0]
        if (key in buttons) pad.buttons[buttons[key]].pressed = false
        await frame()
      }
    }
    window.pad(0)
  })
  await page.goto('/')
  await expect(page.locator('.slot')).toHaveCount(4)
  await send(page, 'A')
})

test('Xbox lobby, bots, joining while focused, shortcuts and help pages', async ({ page }) => {
  await focus(page, 'start')
  await send(page, 'left', 'X', 'Y', 'up', 'stickRight', 'A')
  await focus(page, 'seat1')
  expect(await page.evaluate(() => [state.skins[0], state.nextMode, state.arena, state.slots])).toEqual([
    3,
    'classic',
    1,
    [0, 'bot', null, null],
  ])
  await send(page, 'A')
  await expect(page.locator('#seat1')).toContainText('Bot hinzufügen')
  await page.evaluate(() => pad(1))
  await send(page, 'A:1')
  await focus(page, 'seat1')
  expect(await page.evaluate(() => state.slots)).toEqual([0, 1, null, null])
  await send(page, 'B:1', 'stickDown', 'down', 'A', 'right', 'A')
  await focus(page, 'district')
  expect(await page.evaluate(() => [state.nextMode, state.arena, state.slots])).toEqual([
    'rogue',
    2,
    [0, null, null, null],
  ])
  await send(page, 'down', 'A')
  await expect(page.locator('#heading')).toHaveText('Steuerung')
  expect(await page.locator('#panel').evaluate((el) => el.scrollTop)).toBe(0)
  await send(page, 'down', 'scroll')
  expect(await page.locator('#panel').evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await send(page, 'B')
  await focus(page, 'controls')
  await send(page, 'left', 'A')
  await expect(page.locator('#heading')).toHaveText('Spielregeln')
  await send(page, 'A')
  await focus(page, 'rules')
})

test('Xbox settings number, sliders, shortcuts, audio and fullscreen fallback', async ({ page }) => {
  await send(page, 'stickUp', 'up', 'A')
  await focus(page, 'visibility')
  await send(page, 'left', 'Y', 'down', 'down', 'A')
  await focus(page, 'impact')
  await expect(page.locator('#impact')).toContainText('Aus')
  await send(page, 'RB', 'down', 'stickRight')
  await focus(page, 'goal')
  await expect(page.locator('#goal')).toHaveValue('6')
  await send(page, 'A', 'down', 'left')
  await focus(page, 'master')
  await expect(page.locator('#master')).toHaveAttribute('aria-valuetext', '95%')
  await send(page, 'down', 'right', 'down', 'left', 'down', 'right')
  await focus(page, 'sensitivity')
  await send(page, 'B')
  await focus(page, 'settings')
  expect(
    await page.evaluate(() => [
      state.visibility,
      state.speed,
      state.impact,
      state.scoreLimit,
      state.volume,
      state.effects,
      state.sensitivity,
    ]),
  ).toEqual([3, 0.75, true, 6, 0.33, 0.5, 1.05])
  await send(page, 'left', 'A')
  expect(await page.evaluate(() => state.muted)).toBe(true)
  await send(page, 'left', 'A')
  await expect(page.locator('#heading')).toHaveText('Online')
  await focus(page, 'hostRoom')
  await send(page, 'B', 'left', 'A')
  await expect(page.locator('#heading')).toHaveText('Steuerung')
  await page.evaluate(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }))
  await send(page, 'B', 'left', 'A')
  await expect(page.locator('#heading')).toHaveText('Vollbild')
  await send(page, 'B')
  await focus(page, 'screen')
})

test('Xbox pause, disconnected gamepad and exit to lobby', async ({ page }) => {
  await page.evaluate(() => pad(2))
  await send(page, 'A:2', 'A', 'menu')
  await focus(page, 'back')
  await send(page, 'up', 'up', 'left')
  await focus(page, 'effects')
  expect(await page.evaluate(() => state.effects)).toBe(0.5)
  await send(page, 'X', 'Y', 'RB')
  await expect(page.locator('#impact')).toContainText('Aus')
  await page.evaluate(() => pad(2, false))
  await expect(page.locator('#panel')).toContainText('P2')
  await send(page, 'B')
  await expect(page.locator('#panel')).toBeVisible()
  await page.evaluate(() => pad(3))
  await send(page, 'A:3', 'B:3')
  await expect(page.locator('#panel')).toBeHidden()
  expect(await page.evaluate(() => state.players.map((p) => p.source))).toEqual([0, 3])
  await send(page, 'menu', 'stickLeft', 'A')
  await focus(page, 'start')
})

test('Xbox results ignore held inputs during the lock, navigate and replay', async ({ page }) => {
  await page.evaluate(() => {
    pad(1)
    state.scoreLimit = 1
  })
  await send(page, 'A:1', 'X', 'menu')
  // Observe the actual winning frame. Slow software WebGL can delay a round trip past the lock.
  const locked = await page.evaluate(async () => {
    Object.assign(state.players[0], { x: 0, z: 0, yaw: 0, pitch: 0, weapon: 5 })
    Object.assign(state.players[1], { x: 0, z: -1.5, immune: 0 })
    const [first, second] = navigator.getGamepads()
    first.buttons[7].pressed = true
    await new Promise(requestAnimationFrame)
    first.buttons[7].pressed = false
    first.buttons[0].pressed = true
    second.buttons[1].pressed = true
    return {
      disabled: document.getElementById('again')?.disabled,
      remaining: state.unlock - performance.now(),
    }
  })
  expect(locked.disabled).toBe(true)
  expect(locked.remaining).toBeGreaterThan(2900)
  expect(locked.remaining).toBeLessThanOrEqual(3000)
  await expect(page.locator('#again')).toBeEnabled({ timeout: 15000 })
  await focus(page, 'again')
  await page.evaluate(() => (navigator.getGamepads()[0].buttons[0].pressed = false))
  await send(page, 'right')
  await focus(page, 'back')
  await send(page, 'stickLeft', 'A')
  await expect(page.locator('#panel')).toBeHidden()
  expect(await page.evaluate(() => state.players[0].score)).toBe(0)
})

test('Xbox changes language without losing focus or altering the selected seat', async ({ page }) => {
  await send(page, 'up', 'up', 'A', 'up')
  await focus(page, 'language')
  await expect(page.locator('#language')).toContainText('Auto (Deutsch)')
  await send(page, 'right')
  await focus(page, 'language')
  await expect(page.locator('#heading')).toHaveText('Settings')
  await send(page, 'left')
  await expect(page.locator('#heading')).toHaveText('Einstellungen')
  await send(page, 'A', 'B')
  await focus(page, 'settings')
  await expect(page.locator('#start')).toHaveText('START GAME')
  expect(await page.evaluate(() => state.slots)).toEqual([0, null, null, null])
})

test('Xbox settings select the pace, queue a scenario and change the allowed events', async ({
  page,
}) => {
  await send(page, 'stickUp', 'up', 'A', 'up', 'up', 'up')
  await focus(page, 'eventList')
  await send(page, 'A', 'down', 'down', 'right', 'down', 'right')
  await focus(page, 'requested')
  expect(await page.evaluate(() => [state.pace, state.requested])).toEqual([1, 'ducks'])
  await send(page, 'up', 'up', 'A', 'down', 'A')
  await focus(page, 'moon')
  expect(await page.evaluate(() => [state.moon, state.ducks, state.requested])).toEqual([
    true,
    false,
    null,
  ])
  await send(page, 'B')
  await focus(page, 'settings')
})

test('two gamepads choose independent looks, including all eight guests', async ({ page }) => {
  await page.evaluate(() => pad(1))
  await send(page, 'A:1', 'left:1', ...Array(5).fill('right'))
  await expect(page.locator('.lookName')).toHaveText(['Yuzu', 'Imp'])
  await send(page, ...Array(7).fill('right'))
  await expect(page.locator('.lookName')).toHaveText(['Ember', 'Imp'])
  await send(page, 'right', 'right', 'right', 'right')
  await expect(page.locator('.lookName')).toHaveText(['Ghost', 'Imp'])
})

test('Xbox player trades at a crate, deploys the secondary slot and can grapple or slide', async ({
  page,
}) => {
  await page.evaluate(() => {
    state.nextMode = 'horde'
    state.muted = true
  })
  await send(page, 'menu')
  const result = await page.evaluate(async () => {
    const s = state,
      p = s.players[0],
      controller = navigator.getGamepads()[0]
    const press = async (id) => {
      controller.buttons[id].pressed = true
      await new Promise(requestAnimationFrame)
      controller.buttons[id].pressed = false
      await new Promise(requestAnimationFrame)
    }
    const c = s.crates[0]
    Object.assign(p, { x: c.x, z: c.z, item: 'decoy' })
    await new Promise(requestAnimationFrame)
    const preview = document.querySelector('.trade').textContent
    await press(2)
    const trade = p.weapon === c.weapon && p.mods === c.mods
    await press(11)
    const decoy = p.item === null && s.decoys.length === 1
    Object.assign(p, { x: 0, z: 0, pitch: 0, yaw: 0, y: 0, grounded: true })
    controller.axes = [0, -1, 0, 0]
    await press(1)
    const slide = p.crouch > 0
    controller.axes = [0, 0, 0, 0]
    await press(5)
    return [preview, trade, decoy, slide, !!p.hook]
  })
  expect(result).toEqual([expect.stringContaining('[X] Tauschen'), true, true, true, true])
})

test('Local master volume scales music and effects, restores mute and survives a reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await expect(page.locator('#quickVolume')).toBeVisible()
  await page.fill('#quickVolume', '0.4')
  await page.click('#settings')
  await expect(page.locator('#master')).toHaveValue('0.4')
  await page.fill('#volume', '0.25')
  await page.fill('#effects', '0.75')
  const levels = () => page.evaluate(() => [state.music.volume, state.clips.click[0].volume])
  expect((await levels())[0]).toBeCloseTo(0.1)
  expect((await levels())[1]).toBeCloseTo(0.3)
  await page.click('#mixMute')
  expect(await levels()).toEqual([0, 0])
  await expect(page.locator('#master')).toHaveValue('0')
  await page.reload()
  await expect(page.locator('#quickVolume')).toHaveValue('0')
  await page.click('#audio')
  await expect(page.locator('#quickVolume')).toHaveValue('0.4')
  await page.click('#rules')
  expect((await levels())[0]).toBeCloseTo(0.1)
  expect((await levels())[1]).toBeCloseTo(0.3)
  await page.click('#back')
  await page.fill('#quickVolume', '0')
  expect(await levels()).toEqual([0, 0])
  await page.click('#audio')
  await expect(page.locator('#quickVolume')).toHaveValue('0.4')
})
