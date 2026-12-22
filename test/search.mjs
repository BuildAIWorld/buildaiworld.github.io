import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const origin = 'https://buildaiworld.github.io'
const pages = { en: '/', 'zh-Hans': '/zh-Hans.html', 'zh-Hant': '/zh-Hant.html', ja: '/ja.html', ko: '/ko.html' }
const mobile = { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }
const browser = await chromium.launch({ channel: 'chrome' })
let server
try {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  const base = new URL(server.resolvedUrls.local[0]).origin
  const page = await browser.newPage({ ...mobile, javaScriptEnabled: false, userAgent: 'Twitterbot/1.0' })
  const resource = async (path) => {
    const response = await page.request.get(base + path)
    assert.equal(response.status(), 200)
    return response
  }
  const robots = await (await resource('/robots.txt')).text()
  assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.doesNotMatch(robots, /Disallow:/i)
  const xml = await (await resource('/sitemap.xml')).text()
  const entries = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  assert.deepEqual(entries.sort(), Object.values(pages).map((path) => origin + path).sort())
  const titles = new Set()
  const images = new Set()
  const meta = (key) => page.locator('meta[name="' + key + '"],meta[property="' + key + '"]').getAttribute('content')
  for (const [locale, path] of Object.entries(pages)) {
    const response = await page.goto(base + path)
    assert.equal(response.status(), 200)
    assert.equal(await page.locator('html').getAttribute('lang'), locale)
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), origin + path)
    assert.equal(await meta('og:url'), origin + path)
    for (const [language, route] of Object.entries({ ...pages, 'x-default': '/' })) {
      const link = page.locator('link[rel="alternate"][hreflang="' + language + '"]')
      assert.equal(await link.getAttribute('href'), origin + route)
    }
    const title = await page.title()
    titles.add(title)
    assert.match(title, /My AI World.+/)
    assert.equal(await meta('twitter:card'), 'summary_large_image')
    const image = await meta('og:image')
    assert.match(image, /^https:\/\/buildaiworld\.github\.io\/assets\/my-ai-world-[\w-]+\.jpg$/)
    images.add(image)
    for (const prefix of ['twitter:', 'og:']) {
      assert.equal(await meta(prefix + 'title'), title)
      assert.equal(await meta(prefix + 'image'), image)
      assert.ok(await meta(prefix + 'image:alt'))
      assert.ok(await meta('description'))
      assert.equal(await meta(prefix + 'description'), await meta('description'))
    }
    const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
    const [site, current] = data['@graph']
    assert.equal(site['@type'], 'WebSite')
    assert.equal(current['@type'], 'WebPage')
    assert.equal(current.isPartOf['@id'], site['@id'])
    assert.equal(current.inLanguage, locale)
    assert.equal(current.url, origin + path)
    assert.equal(current.name, title)
    assert.equal(current.image, image)
    assert.ok(await page.locator('h1').isVisible())
    assert.ok(await page.locator('.intro p').first().isVisible())
    assert.ok(await page.locator('.launch').isHidden())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const links = await page.locator('.intro a').evaluateAll((items) => items.map((a) => a.href))
    const expected = [origin + '/docs/', 'https://github.com/BuildAIWorld/my-ai-world']
    if (process.argv.includes('--public')) expected.unshift(origin + '/web/', origin + '/council/')
    assert.deepEqual(links, expected)
  }
  assert.equal(titles.size, 5)
  assert.equal(images.size, 1)
  const cover = new URL([...images][0]).pathname
  const result = await resource(cover)
  assert.equal(result.headers()['content-type'], 'image/jpeg')
  assert.ok((await result.body()).length <= 300000)
  await page.goto(base + cover)
  assert.deepEqual(await page.locator('img').evaluate((i) => [i.naturalWidth, i.naturalHeight]), [1200, 630])
  await page.close()

  const app = await browser.newPage({ ...mobile, locale: 'en', reducedMotion: 'reduce' })
  const requests = []
  app.on('request', (r) => requests.push(r.url()))
  await app.goto(base + '/')
  await app.locator('select').selectOption('ko')
  assert.equal(app.url(), base + '/ko.html')
  await app.goto(base + '/zh-Hans.html')
  await app.locator('.brand').tap()
  assert.equal(await app.locator('select').inputValue(), 'zh-Hans')
  assert.equal(await app.evaluate(() => localStorage.getItem('myaiworld.language')), 'ko')
  assert.match(await app.locator('dialog h2').innerText(), /大陆/)
  await app.locator('dialog button').tap()
  await app.locator('select').selectOption('ja')
  assert.equal(app.url(), base + '/ja.html')
  assert.equal(await app.locator('meta[property="og:url"]').getAttribute('content'), origin + '/ja.html')
  await app.locator('select').selectOption('auto')
  assert.equal(app.url(), base + '/')
  assert.ok(!requests.some((url) => url.includes('my-ai-world-') || url.endsWith('.jpg')))
  await app.close()
  console.log('Five static pages, cards, schema, sitemap, no-script navigation, JPEG and language routes passed')
} finally {
  await server?.close()
  await browser.close()
}
