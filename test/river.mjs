import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'

// The bridge is the origin in both the globe and valley projections. Check the
// actual camera matrix sent to WebGL, including the mobile layout's offset.
async function checkDescent(browser, url) {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    locale: 'zh-CN',
  })
  await page.addInitScript(() => {
    window.bridge = []
    // A cleared frame uploads no camera matrix. Sample the actual scene just
    // after rendering, before the browser discards the WebGL drawing buffer.
    const frames = { sampled: 0, blank: 0, maxDelta: 0, landed: false }
    window.descent = frames
    const sample = document.createElement('canvas')
    const size = 48
    sample.width = sample.height = size
    const ctx = sample.getContext('2d', { willReadFrequently: true })
    ctx.globalCompositeOperation = 'copy'
    const clear = CanvasRenderingContext2D.prototype.clearRect
    let sampling = false
    let previous
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (sampling && !frames.landed && this.canvas.classList.contains('effects')) {
        ctx.drawImage(document.querySelector('.river'), 0, 0, size, size)
        const pixels = ctx.getImageData(0, 0, size, size).data
        let low = 255,
          high = 0,
          delta = 0
        for (let i = 0; i < pixels.length; i += 4) {
          low = Math.min(low, pixels[i])
          high = Math.max(high, pixels[i])
          if (previous) {
            for (let j = i; j < i + 3; j++) delta += Math.abs(pixels[j] - previous[j])
          }
        }
        if (high - low < 20) frames.blank++
        frames.maxDelta = Math.max(frames.maxDelta, delta / (size * size * 3))
        frames.sampled++
        previous = pixels
      }
      return clear.apply(this, args)
    }
    for (const gl of [WebGLRenderingContext, WebGL2RenderingContext]) {
      const locations = new WeakMap()
      const lookup = gl.prototype.getUniformLocation
      const upload = gl.prototype.uniformMatrix4fv
      const set = gl.prototype.uniform1f
      gl.prototype.getUniformLocation = function (program, name) {
        const value = lookup.call(this, program, name)
        if (value) locations.set(value, name)
        return value
      }
      gl.prototype.uniform1f = function (location, value) {
        const name = locations.get(location)
        if (name === 'curve' && value < 0.05) sampling = true
        if (sampling && name === 'clock' && value >= 1.7) frames.landed = true
        return set.call(this, location, value)
      }
      gl.prototype.uniformMatrix4fv = function (location, transpose, m, ...rest) {
        if (locations.get(location) === 'viewProjection') {
          const y = (1 - m[13] / m[15]) * innerHeight * 0.5
          if (window.bridge.at(-1) !== y) window.bridge.push(y)
        }
        return upload.call(this, location, transpose, m, ...rest)
      }
    }
  })
  for (let visit = 0; visit < 2; visit++) {
    if (visit) await page.reload()
    else await page.goto(url)
    await page.locator('.demo').waitFor()
    await page.waitForFunction(() => window.descent.landed)
    const { points, top, bottom, frames } = await page.evaluate(() => ({
      points: window.bridge,
      top: document.querySelector('header').getBoundingClientRect().bottom,
      bottom: document.querySelector('main').getBoundingClientRect().top,
      frames: window.descent,
    }))
    assert.ok(frames.sampled >= 5, 'sampled the globe-to-valley handoff')
    assert.equal(frames.blank, 0, 'empty scene during descent')
    assert.ok(frames.maxDelta < 35, 'scene flashed during descent')
    assert.ok(points.length > 20)
    assert.ok(
      points.every((y) => y > top && y < bottom),
      'bridge left the visible scene',
    )
    for (let i = 1; i < points.length; i++)
      assert.ok(Math.abs(points[i] - points[i - 1]) < 25, 'bridge jumped during descent')
  }
  await page.close()
}

async function checkLaunch(browser, url) {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    locale: 'zh-CN',
    isMobile: true,
    hasTouch: true,
  })
  const entry = '**/index-*.js'
  await page.route(entry, (route) => route.abort(), { times: 1 })
  await page.goto(url)
  await page.locator('.crest img').waitFor()
  assert.equal(await page.locator('header').count(), 0)
  const retry = page.locator('#retry')
  await retry.waitFor({ timeout: 11000 })
  assert.equal(await retry.innerText(), '重新加载')
  for (const action of ['click', 'Escape']) {
    const gate = Promise.withResolvers()
    await page.route(
      '**/river-*.js',
      async (route) => {
        await gate.promise
        await route.continue()
      },
      { times: 1 },
    )
    if (action === 'click') await retry.click()
    else await page.reload()
    const button = page.locator('.launch button')
    await page.locator('.launch [role=status]').waitFor()
    assert.equal(await button.innerText(), '跳过动画')
    if (action === 'click') await button.click()
    else await page.keyboard.press('Escape')
    await page.waitForSelector('main[data-stage="visible"]', { timeout: 1100 })
    assert.equal(await page.locator('.demo').count(), 0)
    // Only the globe shader has a curve uniform.
    await page.evaluate(() => {
      window.globe = false
      for (const gl of [WebGLRenderingContext, WebGL2RenderingContext]) {
        const lookup = gl.prototype.getUniformLocation
        gl.prototype.getUniformLocation = function (p, n) {
          if (n === 'curve') window.globe = true
          return lookup.call(this, p, n)
        }
      }
    })
    gate.resolve()
    await page.locator('.demo').waitFor()
    assert.equal(await page.evaluate(() => window.globe), false)
    assert.equal(await page.locator('.launch').count(), 0)
  }
  await page.close()
}

async function checkZoom(page) {
  const result = await page.evaluate(() => {
    const cancelled = (event) => !document.dispatchEvent(event)
    const key = (options) =>
      cancelled(new KeyboardEvent('keydown', { cancelable: true, ...options }))
    const wheel = (options) => cancelled(new WheelEvent('wheel', { cancelable: true, ...options }))
    const touch = (type, count) => {
      const event = new Event(type, { cancelable: true })
      Object.defineProperty(event, 'touches', { value: Array(count) })
      return cancelled(event)
    }
    return {
      viewport: document.querySelector('meta[name="viewport"]').content,
      blocked:
        ['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].every((type) =>
          cancelled(new Event(type, { cancelable: true })),
        ) &&
        wheel({ ctrlKey: true }) &&
        wheel({ metaKey: true }) &&
        key({ key: '+', ctrlKey: true }) &&
        key({ key: '-', metaKey: true }) &&
        key({ code: 'Numpad0', ctrlKey: true }) &&
        touch('touchmove', 2) &&
        touch('touchstart', 2),
      ordinary:
        wheel({}) ||
        key({ key: '+' }) ||
        key({ key: 'Tab' }) ||
        key({ key: '0', ctrlKey: true, altKey: true }) ||
        touch('touchmove', 1),
    }
  })
  assert.match(result.viewport, /maximum-scale=1.*user-scalable=no/)
  assert.equal(result.blocked, true)
  assert.equal(result.ordinary, false)
}

export async function checkRiver(browser, url) {
  await checkLaunch(browser, url)
  await checkDescent(browser, url)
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
  await checkZoom(page)
  for (const [code, skip] of [
    ['zh-Hans', '跳过动画'],
    ['zh-Hant', '略過動畫'],
    ['ja', 'スキップ'],
    ['ko', '건너뛰기'],
    ['en', 'Skip intro'],
  ]) {
    await page.locator('select').selectOption(code)
    assert.equal(await page.locator('.launch button').innerText(), skip)
  }
  assert.equal(await page.locator('.launch [role=status]').innerText(), 'Loading the world…')
  const boardTop = await main.evaluate((el) => el.getBoundingClientRect().top)
  await page.waitForSelector('main[data-stage="visible"]', { timeout: 5000 })
  assert.equal(await main.evaluate((el) => el.getBoundingClientRect().top), boardTop)
  for (const link of ['.game', '.council']) await page.locator(link).click({ trial: true })
  assert.equal(await page.locator('.launch').count(), 0)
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
