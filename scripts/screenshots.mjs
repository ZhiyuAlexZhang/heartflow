// Visual check of every route. Run: npx vite preview --port 4173 & node scripts/screenshots.mjs <outdir>
// Needs chromium; set executablePath for your machine or remove it to use Playwright's own download.
import { chromium } from 'playwright-core'
const out = process.argv[2] || 'screenshots'
const base = 'http://localhost:4173/'
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push('pageerror: ' + e.message))
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
const shot = async (name, vp) => { if (vp) await page.setViewportSize(vp); await page.waitForTimeout(400); await page.screenshot({ path: `${out}/${name}.png`, fullPage: false }) }

await page.goto(base + '#/'); await page.waitForTimeout(800); await shot('01-home-empty')
await page.getByRole('button', { name: '用这个模板' }).first().click(); await page.waitForTimeout(600); await shot('02-editor')
const planUrl = page.url()
await page.getByRole('button', { name: '添加内容' }).first().click(); await page.waitForTimeout(400); await shot('03-add-sheet')
await page.keyboard.press('Escape'); await page.waitForTimeout(200)
await page.goto(base + '#/'); await page.waitForTimeout(500); await shot('04-home')
await page.goto(base + '#/library'); await page.waitForTimeout(500); await shot('05-library')
await page.goto(base + '#/library/yutu'); await page.waitForTimeout(800); await shot('06-activity')
await page.goto(base + '#/library/movement'); await page.waitForTimeout(500); await shot('07-movement')
await page.goto(base + '#/design'); await page.waitForTimeout(800); await shot('08-design')
await page.evaluate(() => window.scrollTo(0, 1400)); await shot('09-design-2')
await page.goto(planUrl.replace('/plans/', '/class/')); await page.waitForTimeout(1200); await shot('10-stage-ipad', { width: 1180, height: 820 })
await page.getByRole('button', { name: '下一步' }).click(); await page.waitForTimeout(300); await page.getByRole('button', { name: '下一步' }).click(); await page.waitForTimeout(300); await page.getByRole('button', { name: '下一步' }).click(); await page.waitForTimeout(600); await shot('11-stage-activity')
// play a segment tile (first big tile)
await page.locator('main button[aria-pressed]').first().click(); await page.waitForTimeout(900); await shot('12-stage-playing')
await page.getByRole('button', { name: /故事/ }).click(); await page.waitForTimeout(500); await shot('13-stage-story')
await page.keyboard.press('Escape'); await page.getByRole('button', { name: '更多' }).click(); await page.waitForTimeout(400); await shot('14-stage-more'); await page.getByRole('button', { name: '律动音乐' }).click(); await page.waitForTimeout(500); await shot('14b-stage-library')
await page.keyboard.press('Escape'); await page.getByRole('button', { name: '更多' }).click(); await page.waitForTimeout(300); await page.getByRole('button', { name: '白板' }).click(); await page.waitForTimeout(500); await shot('15-stage-board')
await page.keyboard.press('Escape')
await page.goto(base + '#/'); await shot('16-home-phone', { width: 390, height: 844 })
await page.goto(planUrl); await page.waitForTimeout(500); await shot('17-editor-phone')
console.log(errors.join('\n') || 'no errors')
await browser.close()
