import { test, expect } from '@playwright/test'

test('Pages serves the lobby, audio and live updates entirely under the project path', async ({
  page,
}) => {
  const paths = new Set()
  const errors = []
  page.on('pageerror', (err) => errors.push(String(err)))
  // Mount the same static build under a project prefix, like GitHub Pages.
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    paths.add(url.pathname)
    if (!url.pathname.startsWith('/ghostshot/')) return route.abort()
    url.pathname = url.pathname.slice('/ghostshot'.length)
    const response = await route.fetch({ url: url.href })
    if (!response.ok()) errors.push(url.pathname + ' ' + response.status())
    if (url.pathname === '/') {
      const body = (await response.text()).replace(
        'setInterval(refresh, 4500)',
        'window.updateGame = refresh',
      )
      return route.fulfill({ response, body })
    }
    if (url.pathname === '/release.json') {
      const meta = await response.json()
      meta['src/main.js'].file += '?test-update'
      return route.fulfill({ response, json: meta })
    }
    await route.fulfill({ response })
  })
  await page.goto('/ghostshot/')
  await expect(page.locator('.slot')).toHaveCount(4)
  expect(await page.locator('link[rel="icon"]').evaluate((el) => new URL(el.href).pathname)).toBe(
    '/ghostshot/ghost.svg',
  )
  expect(await page.locator('#initialStyle').textContent()).toContain('data:font/woff2;base64')
  await page.locator('#district').click()
  await page.locator('#district').click()
  await expect(page.locator('#district')).toContainText('Staubtal')
  await page.evaluate(() => window.updateGame())
  await expect(page.locator('html')).toHaveAttribute('data-release', /test-update$/)
  await expect(page.locator('#district')).toContainText('Staubtal')
  await page.evaluate(() => document.fonts.ready.then(() => true))
  await page.locator('#start').click()
  await expect(page.locator('.view')).toHaveCount(2)
  await expect.poll(() => paths.has('/ghostshot/themes/west.mp3')).toBe(true)
  expect([...paths]).toEqual(
    expect.arrayContaining([
      '/ghostshot/ghostshot.mp3',
      '/ghostshot/sfx/click.mp3',
      '/ghostshot/release.json',
      expect.stringMatching(/^\/ghostshot\/assets\/.+\.js$/),
      expect.stringMatching(/^\/ghostshot\/assets\/.+\.css$/),
      expect.stringMatching(/^\/ghostshot\/assets\/.+\.woff2$/),
    ]),
  )
  // The new scenario must also run from the project prefix after a live update.
  await page.keyboard.press('p')
  await page.click('#home')
  for (let i = 2; i < 16; i++) await page.click('#district')
  await expect(page.locator('#district')).toContainText('Versunkenes Riff')
  await page.click('#start')
  await expect(page.locator('.view').first()).toContainText('[LEER] AUF')
  await page.keyboard.down('f')
  await expect.poll(() => paths.has('/ghostshot/sfx/shot.mp3')).toBe(true)
  await page.keyboard.up('f')
  expect([...paths].filter((path) => path.includes('/themes/reef'))).toEqual([])
  expect([...paths].filter((path) => !path.startsWith('/ghostshot/'))).toEqual([])
  expect(errors).toEqual([])
})
