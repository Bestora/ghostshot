import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
export default defineConfig({
  testDir: 'tests',
  timeout: 100000,
  expect: { timeout: 25000 },
  workers: 1,
  use: {
    locale: 'de-DE',
    baseURL: 'http://127.0.0.1:3100',
    viewport: { width: 720, height: 450 },
    launchOptions: {
      executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
      args: ['--enable-unsafe-swiftshader'],
    },
  },
  webServer: { command: 'node server.js', env: { PORT: '3100', ROOT: 'staging' }, port: 3100 },
})
