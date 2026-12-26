import { gameEmblem } from '@myaiworld/assets/branding'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { locales, pagePath } from './src/About.tsx'
import { localize, robots, sitemap } from './src/search.tsx'

function searchPages(): Plugin {
  let env: Record<string, string>
  return {
    name: 'localized-homepages',
    enforce: 'post',
    configResolved(config) {
      env = config.env
    },
    configureServer(server) {
      server.middlewares.use((request, _, next) => {
        const path = request.url?.split('?')[0]
        if (locales.some((locale) => pagePath(locale) === path)) request.url = '/index.html'
        next()
      })
    },
    transformIndexHtml(html, context) {
      if (!context.server) return html
      const path = context.originalUrl?.split('?')[0]
      const locale = locales.find((locale) => pagePath(locale) === path)
      return localize(html, locale ?? 'en', env)
    },
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset' || typeof index.source !== 'string')
        throw new Error('Missing built index.html')
      const template = index.source
      for (const locale of locales) {
        const source = localize(template, locale, env)
        if (locale === 'en') index.source = source
        else this.emitFile({ type: 'asset', fileName: pagePath(locale).slice(1), source })
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'game-emblem',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replaceAll('__GAME_EMBLEM__', gameEmblem),
      },
    },
    searchPages(),
  ],
})
