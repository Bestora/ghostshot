import { test, expect } from '@playwright/test'
import { Aedes } from 'aedes'
import { WebSocketServer, createWebSocketStream } from 'ws'
import { once } from 'node:events'

// CI uses a local MQTT broker. Only opt-in tests contact a public broker.
let broker, server, relay
test.beforeAll(async () => {
  if (process.env.GHOSTSHOT_TEST_PUBLIC) return
  broker = new Aedes()
  await broker.listen()
  server = new WebSocketServer({ host: '127.0.0.1', port: 0 })
  server.on('connection', (ws) => broker.handle(createWebSocketStream(ws)))
  await once(server, 'listening')
  relay = 'ws://127.0.0.1:' + server.address().port + '/mqtt'
})
test.afterAll(async () => {
  for (const socket of server?.clients || []) socket.terminate()
  server?.close()
  await broker?.close()
})
async function setup(page, errors) {
  if (relay) await page.context().grantPermissions(['local-network-access'])
  page.on('pageerror', (err) => {
    errors.push(err.message)
    console.log(err.message.slice(0, 200))
  })
  page.on('console', (msg) => {
    if (msg.text().includes('Ghostshot online') || msg.type() === 'error')
      console.log(msg.text().slice(0, 250))
  })
  await page.route('**/', async (route) => {
    const response = await route.fetch()
    await route.fulfill({
      response,
      body: (await response.text()).replace('</script>', 'window.state=session;</script>'),
    })
  })
  await page.addInitScript((url) => {
    if (url) {
      window.WebSocket = class extends WebSocket {
        constructor(_, protocols) {
          super(url, protocols)
        }
      }
      window.RTCPeerConnection = class extends RTCPeerConnection {
        constructor(options) {
          super({ ...options, iceServers: [] })
        }
      }
    }
    const pad = (window.pad = {
      index: 0,
      connected: true,
      mapping: 'standard',
      id: 'Xbox Wireless Controller',
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
      axes: [0, 0, 0, 0],
    })
    navigator.getGamepads = () => [pad]
    window.press = async (i) => {
      pad.buttons[i].pressed = true
      await new Promise(requestAnimationFrame)
      pad.buttons[i].pressed = false
      await new Promise(requestAnimationFrame)
    }
  }, relay)
}
test('An invited Xbox joins a separate seat, plays, pauses, and leaves', async ({
  page: host,
  browser,
}) => {
  test.setTimeout(155000)
  const errors = []
  await host.setViewportSize({ width: 416, height: 234 })
  const guest = await browser.newPage({ locale: 'de-DE', viewport: { width: 416, height: 234 } })
  try {
    await setup(host, errors)
    await setup(guest, errors)
    await host.goto('/')
    await host.evaluate(() => press(0))
    await host.click('#online')
    await host.click('#hostRoom')
    await expect(host.locator('#inviteLink')).toHaveValue(/#join=.+/)
    const link = await host.inputValue('#inviteLink')
    await host.click('#back')
    await guest.goto(link)
    await expect(guest.locator('#joinRoom')).toBeFocused()
    await guest.evaluate(() => press(0))
    await expect(guest.locator('#guests')).toBeVisible({ timeout: 40000 })
    expect(await host.evaluate(() => state.slots)).toEqual([0, 'remote', null, null])
    await guest.evaluate(() => press(15))
    await expect.poll(() => host.evaluate(() => state.skins[1])).toBe(4)
    await guest.evaluate(async () => {
      await press(13)
      await press(13)
      await press(14)
    })
    await expect(guest.locator('#master')).toHaveValue('0.95')
    expect(await guest.evaluate(() => state.skins[1])).toBe(4)
    await host.evaluate(() => press(3))
    await host.evaluate(() => press(9))
    await expect(guest.locator('.view')).toHaveCount(2, { timeout: 50000 })
    await expect(guest.locator('.view').nth(1).locator('strong')).toContainText('P2 DU')
    const yaw = await host.evaluate(() => state.players.map((p) => p.yaw))
    await guest.evaluate(() => {
      pad.axes[2] = 1
      pad.buttons[7].pressed = true
    })
    await expect
      .poll(() => host.evaluate(() => state.players[1].yaw), { timeout: 40000 })
      .toBeGreaterThan(yaw[1] + 0.05)
    await expect.poll(() => guest.evaluate(() => state.players[1].lastFire)).toBeGreaterThanOrEqual(0)
    expect(await host.evaluate(() => state.players[0].yaw)).toBe(yaw[0])
    await guest.evaluate(() => {
      pad.axes[2] = 0
      pad.buttons[7].pressed = false
      return press(9)
    })
    await expect(host.locator('#heading')).toHaveText('Pause')
    await expect(guest.locator('#heading')).toHaveText('Pause')
    await expect(guest.locator('#master')).toHaveValue('0.95')
    await guest.fill('#volume', '0.15')
    await host.fill('#effects', '0.1')
    expect(await guest.evaluate(() => [state.volume, state.effects])).toEqual([0.15, 0.55])
    expect(await host.evaluate(() => [state.master, state.volume, state.effects])).toEqual([1, 0.28, 0.1])
    await host.click('#back')
    await expect(guest.locator('#shade')).toBeHidden()
    await guest.close()
    await expect(host.locator('#shade')).toBeVisible()
    await expect(host.locator('#heading')).toHaveText('Pause')
    expect(await host.evaluate(() => state.players[1].source)).toBe('bot')
    await host.click('#home')
    expect(await host.evaluate(() => state.slots)).toEqual([0, null, null, null])
    await host.click('#online')
    await host.click('#closeRoom')
    expect(await host.evaluate(() => state.net)).toBeNull()
    expect(errors).toEqual([])
  } finally {
    await guest.close()
  }
})

test('Two couch controllers and two guests share four seats and keep their own looks', async ({
  page: host,
  browser,
}) => {
  test.skip(!!process.env.GHOSTSHOT_TEST_PUBLIC, 'Keep the public broker smoke test to one match')
  const errors = []
  const guests = []
  try {
    await setup(host, errors)
    await host.goto('/')
    await host.evaluate(async () => {
      await press(0)
      const second = structuredClone(pad)
      second.index = 1
      navigator.getGamepads = () => [pad, second]
      second.buttons[0].pressed = true
      await new Promise(requestAnimationFrame)
      second.buttons[0].pressed = false
    })
    await host.click('#online')
    await host.click('#hostRoom')
    await expect(host.locator('#inviteLink')).toHaveValue(/#join=.+/)
    const link = await host.inputValue('#inviteLink')
    for (let i = 0; i < 3; i++) {
      const guest = await browser.newPage({ locale: 'en', viewport: { width: 520, height: 320 } })
      guests.push(guest)
      await setup(guest, errors)
      await guest.goto(link)
      await guest.click('#joinRoom')
      if (i < 2) await expect(guest.locator('#heading')).toHaveText('Online · P' + (i + 3))
      else await expect(guest.getByRole('alert')).toContainText('Room full')
    }
    expect(await host.evaluate(() => state.slots)).toEqual([0, 1, 'remote', 'remote'])
    await guests[1].evaluate(() => press(14))
    await expect.poll(() => guests[0].evaluate(() => state.skins)).toEqual([0, 0, 0, 3])
    await guests[0].click('#leaveGame')
    await expect.poll(() => host.evaluate(() => state.slots)).toEqual([0, 1, null, 'remote'])
    await guests[2].click('#joinRoom')
    await expect(guests[2].locator('#heading')).toHaveText('Online · P3')
    await host.click('#closeRoom')
    for (const g of guests.slice(1)) await expect(g.getByRole('alert')).toContainText('Lost connection')
    expect(await host.evaluate(() => state.slots)).toEqual([0, 1, null, null])
    expect(errors).toEqual([])
  } finally {
    for (const g of guests) await g.close()
  }
})

test('Sunken Reef shares the permanent scenario and diver controls with a WebRTC guest', async ({
  page: host,
  browser,
}) => {
  test.skip(!!process.env.GHOSTSHOT_TEST_PUBLIC, 'Keep the public broker smoke test to one match')
  test.setTimeout(155000)
  const errors = []
  await host.setViewportSize({ width: 480, height: 270 })
  const guest = await browser.newPage({ locale: 'en-GB', viewport: { width: 480, height: 270 } })
  try {
    await setup(host, errors)
    await setup(guest, errors)
    await host.goto('/')
    await host.evaluate(async () => {
      await press(0)
      await press(4)
    })
    await expect(host.locator('#district')).toContainText('Versunkenes Riff')
    await host.click('#online')
    await host.click('#hostRoom')
    await expect(host.locator('#inviteLink')).toHaveValue(/#join=.+/)
    const link = await host.inputValue('#inviteLink')
    await host.click('#back')
    await guest.goto(link)
    await expect(guest.locator('#joinRoom')).toBeFocused()
    await guest.evaluate(() => press(0))
    await expect(guest.locator('#guests')).toBeVisible({ timeout: 40000 })
    await expect(guest.locator('#panel')).toContainText('Sunken Reef')
    await expect
      .poll(() => guest.evaluate(() => state.net.direct(state.net.server)), { timeout: 30000 })
      .toBe(true)
    await host.evaluate(() => press(9))
    await expect(guest.locator('.view')).toHaveCount(2, { timeout: 50000 })
    await guest.evaluate(() => {
      pad.buttons[0].pressed = true
    })
    await expect
      .poll(() => host.evaluate(() => state.players[1].y), { timeout: 40000 })
      .toBeGreaterThan(1)
    await expect
      .poll(() => guest.evaluate(() => state.players[1].y), { timeout: 40000 })
      .toBeGreaterThan(1)
    await guest.evaluate(() => {
      pad.buttons[0].pressed = false
      pad.buttons[1].pressed = true
    })
    await expect.poll(() => host.evaluate(() => state.players[1].y), { timeout: 40000 }).toBeLessThan(0.1)
    await expect
      .poll(() => guest.evaluate(() => state.players[1].y), { timeout: 40000 })
      .toBeLessThan(0.1)
    for (const screen of [host, guest]) {
      expect(
        await screen.evaluate(() => [
          state.theme,
          state.players[0].y,
          state.director.current,
          state.director.next,
        ]),
      ).toEqual(['reef', 0, null, null])
    }
    expect(errors).toEqual([])
  } finally {
    await guest.close()
  }
})

test('four reef players over three direct WebRTC links agree on a guest win and handle a disconnect', async ({
  page: host,
  browser,
}) => {
  test.skip(!!process.env.GHOSTSHOT_TEST_PUBLIC, 'Keep the public broker smoke test to one match')
  test.setTimeout(180000)
  const guests = []
  const errors = []
  const viewport = { width: 480, height: 270 }
  await host.setViewportSize(viewport)
  try {
    await setup(host, errors)
    await host.goto('/')
    await host.evaluate(async () => {
      await press(0)
      await press(4)
      await press(2)
      state.scoreLimit = 1
    })
    await host.click('#online')
    await host.click('#hostRoom')
    await expect(host.locator('#inviteLink')).toHaveValue(/#join=.+/)
    const link = await host.inputValue('#inviteLink')
    await host.click('#back')
    for (let seat = 1; seat <= 3; seat++) {
      const guest = await browser.newPage({ locale: 'en', viewport })
      guests.push(guest)
      await setup(guest, errors)
      await guest.goto(link)
      await expect(guest.locator('#joinRoom')).toBeFocused()
      await guest.evaluate(() => press(0))
      await expect(guest.locator('#heading')).toHaveText('Online · P' + (seat + 1))
      await expect.poll(() => guest.evaluate(() => state.net.direct(state.net.server))).toBe(true)
    }
    expect(await host.evaluate(() => state.slots)).toEqual([0, 'remote', 'remote', 'remote'])
    const clients = [host, ...guests]
    await host.evaluate(() => press(9))
    await Promise.all(
      clients.map((screen) => expect(screen.locator('.view')).toHaveCount(4, { timeout: 50000 })),
    )
    await expect(host.locator('#readyWait')).toHaveCount(0, { timeout: 50000 })
    const shooter = guests[2]
    await shooter.evaluate(() => {
      pad.buttons[0].pressed = true
    })
    await Promise.all(
      clients.map((screen) =>
        expect.poll(() => screen.evaluate(() => state.players[3].y)).toBeGreaterThan(1),
      ),
    )
    await shooter.evaluate(() => {
      pad.buttons[0].pressed = false
      pad.buttons[1].pressed = true
    })
    await Promise.all(
      clients.map((screen) =>
        expect.poll(() => screen.evaluate(() => state.players[3].y)).toBeLessThan(0.1),
      ),
    )
    await shooter.evaluate(() => {
      pad.buttons[1].pressed = false
    })
    // Fix the sight line in open water. The guest still has to land a real shot.
    await host.evaluate(() => {
      Object.assign(state.players[0], { x: 0, y: 4, z: -6, immune: 0 })
      Object.assign(state.players[3], { x: 0, y: 4, z: -3, yaw: 0, pitch: 0, vy: 0 })
    })
    await expect.poll(() => shooter.evaluate(() => state.players[3].y)).toBeCloseTo(4)
    await shooter.evaluate(() => {
      pad.buttons[7].pressed = true
    })
    await expect(host.locator('#heading')).toHaveText('P4 gewinnt!')
    await shooter.evaluate(() => {
      pad.buttons[7].pressed = false
    })
    await Promise.all(guests.map((g) => expect(g.locator('#heading')).toHaveText('P4 wins!')))
    for (const screen of clients) {
      expect(
        await screen.evaluate(() => [state.theme, state.winner, ...state.players.map((p) => p.score)]),
      ).toEqual(['reef', 3, 0, 0, 0, 1])
    }
    expect(
      await host.evaluate(() => [...state.net.peers.keys()].filter((id) => state.net.direct(id)).length),
    ).toBe(3)
    await expect(host.locator('#again')).toBeEnabled()
    if (process.env.GHOSTSHOT_SHOTS)
      await shooter.screenshot({ path: test.info().outputPath('reef-webrtc-win.png') })
    await host.click('#again')
    await expect(host.locator('#readyWait')).toHaveCount(0, { timeout: 50000 })
    await expect.poll(() => shooter.evaluate(() => state.mode)).toBe('play')
    await shooter.close()
    await expect(host.locator('#heading')).toHaveText('Pause')
    expect(await host.evaluate(() => state.players[3].source)).toBe('bot')
    await host.click('#home')
    await expect(guests[0].locator('#guests')).toBeVisible()
    expect(await host.evaluate(() => state.slots)).toEqual([0, 'remote', 'remote', null])
    expect(errors).toEqual([])
  } finally {
    await Promise.all(guests.map((g) => g.close()))
  }
})
