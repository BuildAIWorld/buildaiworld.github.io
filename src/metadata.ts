import { copy, origin, pagePath } from './About.tsx'
import type { Locale } from './i18n.ts'

export function metadata(locale: Locale, image: string) {
  const text = copy[locale]
  const url = origin + pagePath(locale)
  const site = { '@type': 'WebSite', '@id': origin + '/#website', name: 'My AI World', url: origin + '/' }
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      site,
      {
        '@type': 'WebPage', url, inLanguage: locale, name: text.title, description: text.description,
        image, isPartOf: { '@id': site['@id'] },
      },
    ],
  }
  return {
    url,
    title: text.title,
    json: JSON.stringify(graph).replaceAll('<', '\\u003c'),
    tags: {
      description: text.description,
      'og:url': url,
      'og:locale': text.region,
      'og:title': text.title,
      'og:description': text.description,
      'og:image:alt': text.image,
      'twitter:title': text.title,
      'twitter:description': text.description,
      'twitter:image:alt': text.image,
    },
  }
}

// Preserve the static English identity of / when following browser preferences.
export function updatePage(locale: Locale) {
  const image = document.querySelector<HTMLMetaElement>('meta[property="og:image"]')
  if (!image) return
  const page = metadata(locale, image.content)
  document.title = page.title
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', page.url)
  const schema = document.querySelector('script[type="application/ld+json"]')
  if (schema) schema.textContent = page.json
  for (const [key, value] of Object.entries(page.tags)) {
    document.querySelector('meta[' + attribute(key) + '="' + key + '"]')?.setAttribute('content', value)
  }
}

export function attribute(key: string) {
  return key.startsWith('og:') ? 'property' : 'name'
}
