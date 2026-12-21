import { checkRiver } from './river.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const browser = await chromium.launch({ channel: 'chrome' })
async function checkResources(page, docsLabel, compact) {
  const language = await page.locator('header .language span').boundingBox()
  assert.ok(language.height < 28, 'Language label fits on one line')
  for (const [label, href] of [
    ['GitHub', 'https://github.com/BuildAIWorld'],
    [docsLabel, 'https://buildaiworld.github.io/docs/'],
  ]) {
    const link = page.getByRole('link', { name: label, exact: true })
    assert.equal(await link.getAttribute('href'), href)
    assert.equal(await link.locator('span').isVisible(), !compact)
    assert.equal(await link.locator('span').textContent(), label)
    assert.ok(await link.locator('svg, img').isVisible())
    const box = await link.boundingBox()
    assert.ok(box.width >= 44 && box.height >= 44)
  }
}

let server
try {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  const url = server.resolvedUrls.local[0]
  const phone = await browser.newPage({
    viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true,
    locale: 'en', reducedMotion: 'reduce',
  })
  await phone.goto(url)
  await checkResources(phone, 'Docs', true)
  await phone.keyboard.press('Tab')
  assert.equal(await phone.evaluate(() => document.activeElement.getAttribute('aria-label')), 'GitHub')
  await phone.keyboard.press('Tab')
  assert.ok(await phone.locator('.docs:focus-visible').count())
  await phone.close()
  await checkRiver(browser, url)
  const page = await browser.newPage({ locale: 'zh-TW' })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    window.entrances = []
    document.addEventListener('animationstart', (event) => {
      if (event.animationName === 'arrive')
        window.entrances.push({
          canvas: document.querySelector('.river')?.style.opacity,
          text: document.querySelector('.copy > span:last-child > span')?.textContent,
        })
    })
  })
  await page.goto(url)
  const language = page.locator('select')
  const line = page.locator('.line')
  const writing = page.locator('.writing')
  const pause = page.locator('.pause')
  await page.waitForSelector('html[lang="zh-Hant"]')
  await page.waitForFunction(() => document.querySelector('.writing')?.textContent.length > 1)
  assert.deepEqual(await page.evaluate(() => window.entrances), [{ canvas: '1', text: '' }])
  const position = await page.locator('.game').boundingBox()
  await pause.click()
  const frozen = await page.locator('.remainder').textContent()
  assert.ok(frozen.length > 0)
  await page.waitForTimeout(250)
  assert.equal(await page.locator('.remainder').textContent(), frozen)
  await line.press('Enter')
  assert.equal(await page.locator('.remainder').textContent(), '')
  await line.press('Space')
  await language.selectOption('en')
  assert.match(await line.getAttribute('aria-label'), /Found a plot/)
  await language.selectOption('auto')
  assert.deepEqual(await page.locator('.game').boundingBox(), position)
  await pause.click()
  await page.waitForFunction(() => document.querySelector('.line').ariaLabel.includes('出生地'))
  await writing.waitFor()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await pause.waitFor({ state: 'detached' })
  assert.equal(await page.locator('.remainder').textContent(), '')
  await line.click()
  assert.match(await line.getAttribute('aria-label'), /採礦/)
  await page.waitForSelector('html[lang="zh-Hant"]')
  assert.equal(await language.locator('option').count(), 6)
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [767, 1024],
    [390, 844],
    [320, 568],
    [667, 375],
  ]) {
    await page.setViewportSize({ width, height })
    for (const locale of ['zh-Hans', 'zh-Hant', 'ja', 'en', 'ko']) {
      await language.selectOption(locale)
      await page.waitForSelector('html[lang="' + locale + '"]')
      assert.equal(await page.locator('.portals > a').count(), 2)
      const labels = { 'zh-Hans': '文档', 'zh-Hant': '文件', ja: 'ドキュメント', en: 'Docs', ko: '문서' }
      await checkResources(page, labels[locale], width < 768)
      assert.ok(await line.isVisible())
      assert.equal(await page.locator('.sizer').count(), 6)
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
  assert.equal(await page.locator('main a').count(), 0)
  assert.equal(await page.locator('header a.docs').count(), 1)
  assert.deepEqual(errors, [])
  console.log(
    'Five languages × six viewports, touch navigation, persistence, both links and missing public targets passed',
  )
} finally {
  await server?.close()
  await browser.close()
}
