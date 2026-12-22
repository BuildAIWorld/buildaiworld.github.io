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
  assert.equal(await phone.locator('.brand:focus').count(), 1)
  await phone.keyboard.press('Enter')
  await phone.locator('dialog[open]').waitFor()
  await phone.keyboard.press('Escape')
  await phone.locator('dialog').waitFor({ state: 'hidden' })
  assert.equal(await phone.locator('.brand:focus').count(), 1)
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
  const previous = page.locator('.previous')
  const next = page.locator('.next')
  const remainder = page.locator('.remainder')
  await page.waitForSelector('html[lang="zh-Hant"]')
  await page.waitForFunction(() => document.querySelector('.writing')?.textContent.length > 1)
  assert.deepEqual(await page.evaluate(() => window.entrances), [{ canvas: '1', text: '' }])
  assert.equal(await page.locator('.board button').count(), 2)
  const position = await page.locator('.game').boundingBox()
  await previous.press('Enter')
  assert.match(await line.getAttribute('aria-label'), /國境|國界/)
  await line.click()
  assert.ok((await remainder.textContent()).length > 0)
  await next.press('Space')
  assert.match(await line.getAttribute('aria-label'), /地圖/)
  await next.click()
  await language.selectOption('en')
  assert.match(await line.getAttribute('aria-label'), /Found a plot/)
  assert.equal(await previous.getAttribute('aria-label'), 'Previous tip')
  assert.equal(await next.getAttribute('aria-label'), 'Next tip')
  await language.selectOption('auto')
  assert.deepEqual(await page.locator('.game').boundingBox(), position)
  await page.waitForFunction(() => document.querySelector('.remainder').textContent === '')
  const completed = Date.now()
  await page.waitForFunction(() => document.querySelector('.line').ariaLabel.includes('出生地'))
  assert.ok(Date.now() - completed >= 4600, 'full tip stays visible for the reading interval')
  await writing.waitFor()
  await page.evaluate(() => {
    for (const selector of ['.next', '.next', '.previous'])
      document.querySelector(selector).click()
  })
  assert.match(await line.getAttribute('aria-label'), /採礦/)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await writing.waitFor({ state: 'detached' })
  assert.equal(await remainder.textContent(), '')
  await previous.click()
  assert.match(await line.getAttribute('aria-label'), /出生地/)
  await next.click()
  assert.match(await line.getAttribute('aria-label'), /採礦/)
  assert.equal(await remainder.textContent(), '')
  await page.waitForSelector('html[lang="zh-Hant"]')
  assert.equal(await language.locator('option').count(), 6)
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [767, 1024],
    [390, 844],
    [392, 650],
    [375, 667],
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
      const board = await page.locator('.board').boundingBox()
      const game = await page.locator('.game').boundingBox()
      const council = await page.locator('.council').boundingBox()
      assert.ok(game.y > board.y + board.height && game.y === council.y)
      assert.ok(Math.abs(game.width - council.width) <= 1 && game.x + game.width < council.x)
      for (const button of [previous, next]) {
        const box = await button.boundingBox()
        assert.ok(box.width >= 44 && box.height >= 44)
        assert.ok(await button.getAttribute('aria-label'))
      }
      const copy = await page.locator('.copy').boundingBox()
      const left = await previous.boundingBox()
      const right = await next.boundingBox()
      assert.ok(left.x + left.width <= copy.x && copy.x + copy.width <= right.x)
      if (width === 392 && height === 650)
        assert.ok((await page.locator('main').boundingBox()).height <= 190)
      if (width <= 740) {
        assert.ok(await page.locator('.game .short-title').isVisible())
        assert.equal(await page.locator('.game svg').isVisible(), false)
      }
      if (locale === 'en') {
        assert.match(await page.locator('.game').getAttribute('aria-label'), /Enter My AI World/)
        assert.match(await page.locator('.council').getAttribute('aria-label'), /Enter World Council/)
      }
      // A full cycle must fit the same frame without moving either link.
      const stable = await page.evaluate(async () => {
        const bounds = () => document.querySelector('.game').getBoundingClientRect().top
        const top = bounds()
        const seen = new Set()
        for (let i = 0; i < 6; i++) {
          document.querySelector('.next').click()
          await new Promise(requestAnimationFrame)
          const line = document.querySelector('.line')
          seen.add(line.ariaLabel)
          if (bounds() !== top || line.scrollWidth > line.clientWidth ||
              line.scrollHeight > line.clientHeight) return false
        }
        return seen.size === 6
      })
      assert.ok(stable, locale + ' stable frame at ' + width)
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
    'Five languages × eight viewports, touch navigation, persistence, both links and missing public targets passed',
  )
} finally {
  await server?.close()
  await browser.close()
}
