import { renderToStaticMarkup } from 'react-dom/server'
import { metadata, attribute } from './metadata.ts'
import { About, locales, origin, pagePath } from './About.tsx'
import type { Locale } from './i18n.ts'

export const robots = 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n'
export const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...locales.map((locale) => '  <url><loc>' + origin + pagePath(locale) + '</loc></url>'),
  '</urlset>\n',
].join('\n')

function Metadata({ locale, image }: { locale: Locale, image: string }) {
  const page = metadata(locale, image)
  return (
    <>
      <title>{page.title}</title>
      {Object.entries(page.tags).map(([key, content]) => (
        <meta key={key} {...{ [attribute(key)]: key }} content={content} />
      ))}
      <meta name="robots" content="max-image-preview:large" />
      <link rel="canonical" href={page.url} />
      {locales.map((language) => (
        <link key={language} rel="alternate" hrefLang={language} href={origin + pagePath(language)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={origin + '/'} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="My AI World" />
      <meta property="og:image" content={image} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={image} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: page.json }} />
    </>
  )
}

// Build from Vite's final HTML so each page points to the same fingerprinted assets.
export function localize(html: string, locale: Locale, env: Record<string, string>) {
  const cover = html.match(/<meta property="og:image" content="([^"]+)"\s*\/?>/)
  if (!cover?.[1] || !html.includes('<div id="overview"></div>'))
    throw new Error('Missing social image or project overview in index.html')
  const image = new URL(cover[1], origin).href
  const overview = renderToStaticMarkup(
    <About locale={locale} host={new URL(origin).hostname} game={env.VITE_GAME_URL}
      council={env.VITE_COUNCIL_URL} preview={env.VITE_GAME_PREVIEW === 'true'} />,
  )
  return html
    .replace('<html lang="en">', '<html lang="' + locale + '">')
    .replace(cover[0], () => renderToStaticMarkup(<Metadata locale={locale} image={image} />))
    .replace('<div id="overview"></div>', () => overview)
}
