// Visual check of the v0.6 screens. Run: npx vite preview --port 4173 & node scripts/shots-map.mjs <outdir>
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
let pw; try { pw = require('playwright') } catch { pw = require('playwright-core') }
const { chromium } = pw
const out = process.argv[2] || 'shots'
const base = 'http://localhost:4173/'
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push('pageerror: ' + e.message))
page.on('console', m => { if (m.type() === 'error' && !m.text().includes('404') && !m.text().includes('Failed to load resource')) errors.push('console: ' + m.text()) })
const shot = async (name, vp) => { if (vp) await page.setViewportSize(vp); await page.waitForTimeout(500); await page.screenshot({ path: `${out}/${name}.png` }) }
const only = process.argv.slice(3)
const want = n => !only.length || only.some(o => n.includes(o))

if (want('path')) {
  await page.goto(base + '#/?level=L2'); await page.waitForTimeout(900); await shot('01-path-l2', { width: 1440, height: 900 })
  await page.evaluate(() => document.querySelector('main')?.scrollTo?.(0, 900) || window.scrollTo(0, 900)); await shot('02-path-l2-scroll')
  await page.goto(base + '#/?level=L3'); await page.waitForTimeout(700); await shot('03-path-l3')
  await page.goto(base + '#/?level=L2'); await shot('04-path-ipad', { width: 1180, height: 820 })
}
if (want('stage')) {
  await page.setViewportSize({ width: 1180, height: 820 })
  for (const [n, h] of [['10-autumn-leaf', '#/t/autumn-story'], ['11-autumn-squirrel', '#/t/autumn-story?hub=1'], ['12-halloween', '#/t/halloween-3'], ['13-magic-witch', '#/t/magic-house'], ['14-magic-pumpkin', '#/t/magic-house?hub=1'], ['15-colorful-1', '#/t/colorful-autumn'], ['16-colorful-2', '#/t/colorful-autumn?page=1'], ['17-colorful-3', '#/t/colorful-autumn?page=2'], ['18-midautumn-l2', '#/t/midautumn-l2'], ['19-midautumn-l3', '#/t/midautumn-l3']]) {
    await page.goto(base + h); await page.waitForTimeout(900); await shot(n)
  }
  await page.goto(base + '#/t/autumn-story?tray=full'); await page.waitForTimeout(700); await shot('20-tray-full')
  await page.goto(base + '#/t/halloween-3'); await page.waitForTimeout(700)
  await page.getByRole('button', { name: '放大图片' }).click(); await page.waitForTimeout(400); await shot('21-visual')
  await page.goto(base + '#/t/magic-house?hub=2'); await page.waitForTimeout(700); await shot('22-laptop', { width: 1440, height: 900 })
  await page.goto(base + '#/t/autumn-story'); await page.waitForTimeout(700); await shot('23-ipad-old', { width: 1024, height: 768 })
  await page.goto(base + '#/t/autumn-story'); await page.waitForTimeout(700); await shot('24-phone', { width: 390, height: 844 })
}
console.log(errors.join('\n') || 'no errors')
await browser.close()
