import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const browser = await chromium.launch({ channel: 'chrome' })
let server
try {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  const url = server.resolvedUrls.local[0]
  const page = await browser.newPage({ locale: 'zh-TW' })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(url)
  const language = page.locator('select')
  await page.waitForSelector('html[lang="zh-Hant"]')
  assert.equal(await language.locator('option').count(), 6)
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [390, 844],
    [320, 568],
    [667, 375],
  ]) {
    await page.setViewportSize({ width, height })
    for (const locale of ['zh-Hans', 'zh-Hant', 'ja', 'en', 'ko']) {
      await language.selectOption(locale)
      await page.waitForSelector('html[lang="' + locale + '"]')
      assert.equal(await page.locator('main > a').count(), 2)
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.documentElement.scrollHeight <= innerHeight &&
            [...document.images].every((img) => img.naturalWidth > 0) &&
            [...document.links].every((link) => link.scrollWidth <= link.clientWidth),
        ),
        locale + ' ' + width,
      )
    }
  }
  await page.reload()
  await page.waitForSelector('html[lang="ko"]')
  await language.selectOption('auto')
  await page.waitForSelector('html[lang="zh-Hant"]')
  assert.equal(await page.evaluate(() => localStorage.getItem('myaiworld.language')), null)
  for (const [name, port] of [
    ['game', 5175],
    ['council', 5173],
  ]) {
    const target = 'http://127.0.0.1:' + port + '/'
    await page.route(target, (route) => route.fulfill({ body: name, contentType: 'text/html' }))
    await page.locator('a.' + name).click()
    await page.waitForURL(target)
    await page.goBack()
  }
  // Serve the identical production build under a non-loopback origin without DNS.
  const origin = 'https://website.test/'
  await page.route(origin + '**', async (route) => {
    const asset = route.request().url().slice(origin.length)
    await route.fulfill({ response: await page.request.get(url + asset) })
  })
  await page.goto(origin)
  await page.waitForSelector('main small')
  assert.equal(await page.locator('main small').count(), 2)
  assert.equal(await page.locator('a').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    'Five languages × five viewports, persistence, both links and missing public targets passed',
  )
} finally {
  await server?.close()
  await browser.close()
}
