export const messages = {
  'zh-Hans': {
    name: '🇨🇳 简体中文',
    docs: '文档',
    language: '语言',
    auto: '跟随浏览器',
    game: '进入 AI 世界',
    compact: { game: 'AI 世界', council: '世界议事厅' },
    preview: '地图预览',
    council: '进入世界议事厅',
    unavailable: '暂未开放',
  },
  'zh-Hant': {
    name: '🇹🇼 繁體中文',
    docs: '文件',
    language: '語言',
    auto: '跟隨瀏覽器',
    game: '進入 AI 世界',
    compact: { game: 'AI 世界', council: '世界議事廳' },
    preview: '地圖預覽',
    council: '進入世界議事廳',
    unavailable: '暫未開放',
  },
  ja: {
    name: '🇯🇵 日本語',
    docs: 'ドキュメント',
    language: '言語',
    auto: 'ブラウザに合わせる',
    game: 'AI 世界に入る',
    compact: { game: 'AI 世界', council: '世界議事堂' },
    preview: '地図プレビュー',
    council: '世界議事堂に入る',
    unavailable: '準備中',
  },
  en: {
    name: '🇺🇸 English',
    docs: 'Docs',
    language: 'Language',
    auto: 'Use browser language',
    game: 'Enter My AI World',
    compact: { game: 'My AI World', council: 'World Council' },
    preview: 'Map preview',
    council: 'Enter World Council',
    unavailable: 'Coming soon',
  },
  ko: {
    name: '🇰🇷 한국어',
    docs: '문서',
    language: '언어',
    auto: '브라우저 언어 사용',
    game: 'AI 세계 입장',
    compact: { game: 'AI 세계', council: '세계 의회' },
    preview: '지도 미리보기',
    council: '세계 의회 입장',
    unavailable: '준비 중',
  },
}

export type Locale = keyof typeof messages
export type Choice = Locale | 'auto'

export function preference(value: string | null): Choice {
  return value && Object.hasOwn(messages, value) ? (value as Locale) : 'auto'
}

export function resolveLocale(choice: Choice, languages: readonly string[]): Locale {
  if (choice !== 'auto') return choice
  for (const tag of languages) {
    try {
      const locale = new Intl.Locale(tag.replaceAll('_', '-'))
      const language = locale.language
      if (language === 'zh') return locale.maximize().script === 'Hant' ? 'zh-Hant' : 'zh-Hans'
      if (language === 'en' || language === 'ja' || language === 'ko') return language
    } catch {
      // Continue with the next preferred language.
    }
  }
  return 'en'
}
