import { test, expect } from '@playwright/test'
import { resolveLanguage } from '../src/language.js'

test('manual choices override the browser, German regions work and other locales use English', () => {
  for (const locale of ['de', 'de-DE', 'de-AT', 'de-CH']) {
    expect(resolveLanguage('auto', locale)).toBe('de')
    expect(resolveLanguage('en', locale)).toBe('en')
  }
  for (const locale of ['en-US', 'fr-FR', 'es', undefined]) {
    expect(resolveLanguage('auto', locale)).toBe('en')
    expect(resolveLanguage('de', locale)).toBe('de')
  }
})

test.describe('English fallback', () => {
  test.use({ locale: 'fr-FR' })
  test('English menus, manual preference and return to automatic detection', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('#start')).toHaveText('START GAME')
    await expect(page.locator('#impactHint')).toContainText('Epilepsy warning')
    await page.click('#district')
    await page.click('#district')
    await expect(page.locator('#district')).toContainText('Dust Valley')
    await page.click('#rules')
    await expect(page.locator('#heading')).toHaveText('How to play')
    await expect(page.locator('#panel')).toContainText('Always-on Echo')
    await page.click('#back')
    await page.click('#settings')
    await expect(page.locator('#language')).toContainText('Auto (English)')
    await page.click('#language')
    await expect(page.locator('#language')).toContainText('Language · English')
    await page.click('#language')
    await expect(page.locator('#heading')).toHaveText('Einstellungen')
    await expect(page.locator('#language')).toBeFocused()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect(page.locator('#start')).toHaveText('SPIEL STARTEN')
    await page.click('#settings')
    await page.click('#language')
    await expect(page.locator('#language')).toContainText('Auto (English)')
    await page.click('#back')
    await page.click('#start')
    await expect(page.locator('.view').first()).toContainText('ROCKET')
  })
})
