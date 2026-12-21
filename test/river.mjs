import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'

export async function checkRiver(browser, url) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'en' })
  const errors = []
  const chapters = []
  const sky = await page.request.get(url)
  const css = (await sky.text()).match(/<style>([\s\S]*?)<\/style>/)?.[1]
  assert.ok(css?.includes('.sky'))
  const size = gzipSync(css).byteLength
  assert.ok(size <= 2048)
  console.log('Star field CSS', size, 'bytes gzip')
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => {
    const chapter = request
      .url()
      .match(/\/(cabin|house|estate|lettering|exchange|showers)-[\w-]+\.js$/)
    if (chapter) chapters.push(chapter[1])
    if (/islands|\.(jpg|webp|png)$/i.test(request.url())) errors.push(request.url())
    if (!request.url().startsWith(url) && !request.url().startsWith('data:'))
      errors.push(request.url())
  })
  await page.addInitScript(() => {
    window.draws = 0
    for (const gl of [WebGLRenderingContext, WebGL2RenderingContext]) {
      const draw = gl.prototype.drawElements
      gl.prototype.drawElements = function (...args) {
        window.draws++
        return draw.apply(this, args)
      }
    }
  })
  const draws = () => page.evaluate(() => window.draws)
  const chunk = '**/river-*.js'
  const gate = Promise.withResolvers()
  await page.route(chunk, async (route) => {
    await gate.promise
    await route.continue()
  })
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  const demo = page.locator('.demo')
  const canvas = page.locator('.river')
  await canvas.waitFor({ state: 'attached' })
  const main = page.locator('main')
  assert.equal(await main.getAttribute('data-stage'), 'waiting')
  assert.ok(await main.evaluate((el) => el.inert))
  assert.equal(await page.locator('.line').isVisible(), false)
  await page.locator('select').selectOption('ja')
  await page.locator('select').selectOption('en')
  const boardTop = await main.evaluate((el) => el.getBoundingClientRect().top)
  await page.waitForSelector('main[data-stage="visible"]', { timeout: 5000 })
  assert.equal(await main.evaluate((el) => el.getBoundingClientRect().top), boardTop)
  for (const link of ['.game', '.council']) await page.locator(link).click({ trial: true })
  assert.equal(await demo.count(), 0)
  assert.deepEqual(chapters, [])
  const cabin = page.waitForRequest('**/cabin-*.js')
  gate.resolve()
  await cabin
  assert.equal(await canvas.evaluate((el) => el.style.opacity), '1')
  assert.deepEqual(chapters, ['cabin'])
  await demo.waitFor()
  assert.equal(await main.getAttribute('data-stage'), 'visible')
  await page.waitForTimeout(800)
  await demo.press('Space')
  assert.equal(await demo.getAttribute('aria-label'), 'Resume demo')
  const frozen = await draws()
  assert.ok(frozen > 0)
  await page.waitForTimeout(250)
  assert.equal(await draws(), frozen)
  await page.locator('select').selectOption('zh-Hans')
  assert.equal(await demo.getAttribute('aria-label'), '继续演示')
  // Localized tips can resize the board and repaint the paused pose once.
  await page.waitForTimeout(150)
  const reframed = await draws()
  await page.waitForTimeout(300)
  assert.equal(await draws(), reframed)
  await demo.press('Enter')
  assert.equal(await demo.getAttribute('aria-label'), '暂停演示')
  await page.waitForTimeout(500)
  assert.ok((await draws()) > reframed)
  const hide = (hidden) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await hide(true)
  const hiddenFrames = await draws()
  await page.waitForTimeout(250)
  assert.equal(await draws(), hiddenFrames)
  await hide(false)
  await page.waitForFunction((count) => window.draws > count, hiddenFrames)
  for (let i = 0; i < 2; i++) {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await canvas.waitFor({ state: 'detached' })
    const afterDispose = await draws()
    await page.waitForTimeout(180)
    assert.equal(await draws(), afterDispose)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await demo.waitFor()
    assert.equal(await canvas.count(), 1)
  }
  await canvas.evaluate((el) => el.dispatchEvent(new Event('webglcontextlost')))
  await canvas.waitFor({ state: 'detached' })
  await page.unroute(chunk)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const requested = []
  page.on('request', (req) => requested.push(req.url()))
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await main.getAttribute('data-stage'), 'visible')
  assert.ok(!requested.some((src) => src.includes('/river-')))
  assert.equal(await canvas.count(), 0)
  await page.route(chunk, (route) => route.abort())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload({ waitUntil: 'networkidle' })
  await canvas.waitFor({ state: 'detached' })
  await page.locator('.game').click({ trial: true })
  await page.unroute(chunk)
  // Force a later import to fail. Keep the completed valley usable and
  // ensure the director cannot continue to a sale on a missing plot.
  const failed = page.waitForRequest('**/cabin-*.js')
  await page.route('**/cabin-*.js', (route) => route.abort())
  await page.addInitScript(() => {
    const now = performance.now.bind(performance)
    performance.now = () => now() * 12
    window.riverClock = 0
    for (const gl of [WebGLRenderingContext, WebGL2RenderingContext]) {
      const clocks = new WeakSet()
      const location = gl.prototype.getUniformLocation
      const set = gl.prototype.uniform1f
      gl.prototype.getUniformLocation = function (program, name) {
        const uniform = location.call(this, program, name)
        if (name === 'clock' && uniform) clocks.add(uniform)
        return uniform
      }
      gl.prototype.uniform1f = function (uniform, value) {
        if (clocks.has(uniform)) window.riverClock = value
        return set.call(this, uniform, value)
      }
    }
  })
  await page.setViewportSize({ width: 844, height: 390 })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await failed
  await demo.waitFor()
  await page.waitForFunction(() => window.riverClock >= 15)
  await page.waitForFunction(() => window.riverClock < 3)
  assert.ok(!chapters.includes('estate'))
  assert.ok(!chapters.includes('exchange'))
  await page.locator('.game').click({ trial: true })
  await page.locator('.council').click({ trial: true })
  await page.unroute('**/cabin-*.js')
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name.includes('webgl') ? null : get.call(this, name, ...args)
    }
  })
  await page.reload({ waitUntil: 'networkidle' })
  await canvas.waitFor({ state: 'detached' })
  await page.locator('.council').click({ trial: true })
  assert.deepEqual(errors, [])
  await page.close()
  console.log('River loading, pause, locale, remount, context loss and fallback passed')
}
