import { messages, type Locale } from './i18n.ts'
import { destination } from './destination.ts'

export const origin = 'https://buildaiworld.github.io'
export const locales = Object.keys(messages) as Locale[]
export function pagePath(locale: Locale) {
  return locale === 'en' ? '/' : '/' + locale + '.html'
}

export const copy = {
  en: {
    title: 'My AI World — An AI World-Building Game',
    description: 'What would you build on a continent with no borders? Watch a village take shape, preview the map and visit the World Council.',
    image: 'Two villagers meet on a wooden bridge with lumber and a map, beneath the My AI World wordmark.',
    about: 'About My AI World',
    close: 'Close',
    question: 'What would you build on a continent with no borders?',
    vision: 'My AI World is an open-source simulation game. The idea is simple. People set the rules, AI helps build the world, and a blockchain records who owns what.',
    today: 'Watch two residents meet on a bridge and turn a riverside plot into a home. The building and sale are a demo. Explore the map preview or visit the World Council to see how decisions are made.',
    join: 'Read the world rules or contribute ideas and code on GitHub.',
    region: 'en_US',
  },
  'zh-Hans': {
    title: 'My AI World｜人类定规则，AI 造世界，区块链记账',
    description: '如果一片大陆还没有国家，你会先建什么？看居民过桥、建房、交易，预览世界地图，走进世界议事厅。',
    image: 'My AI World 字标下，两位居民带着木料和地图在河谷木桥上相遇。',
    about: '关于 My AI World',
    close: '关闭',
    question: '如果一片大陆还没有国家，你会先建什么？',
    vision: 'My AI World 是一款开源的 AI 世界模拟游戏。我们希望由人类制定规则，AI 帮助建造世界，区块链记录资产归属与交易。',
    today: '从木桥上的一次相遇，到河边的第一栋房子，首页演示了居民如何建造和交易。现在你可以预览世界地图，也可以走进世界议事厅，了解大家如何做决定。',
    join: '阅读世界规则，或到 GitHub 提出想法、贡献代码。',
    region: 'zh_CN',
  },
  'zh-Hant': {
    title: 'My AI World｜人類訂規則，AI 造世界，區塊鏈記帳',
    description: '如果一片大陸還沒有國家，你會先蓋什麼？看居民過橋、蓋房、交易，預覽世界地圖，走進世界議事廳。',
    image: 'My AI World 字樣下，兩位居民帶著木材和地圖在河谷的木橋上相遇。',
    about: '關於 My AI World',
    close: '關閉',
    question: '如果一片大陸還沒有國家，你會先蓋什麼？',
    vision: 'My AI World 是一款開源的 AI 世界模擬遊戲。我們希望由人類制定規則，AI 協助打造世界，區塊鏈記錄資產歸屬與交易。',
    today: '從木橋上的一次相遇，到河畔的第一棟房子，首頁示範了居民如何建造和交易。你現在可以預覽世界地圖，也可以走進世界議事廳，了解大家如何做決定。',
    join: '閱讀世界規則，或到 GitHub 分享想法、貢獻程式碼。',
    region: 'zh_TW',
  },
  ja: {
    title: 'My AI World｜人がルールを決め、AIと世界をつくるシミュレーションゲーム',
    description: 'まだ国のない大陸に、何を建てますか？住民が橋を渡り、家を建て、取引する様子を見て、世界地図や世界議事堂を訪れてみましょう。',
    image: 'My AI World のロゴの下、木材と地図を持った二人の住民が谷の木橋で出会う。',
    about: 'My AI World について',
    close: '閉じる',
    question: 'まだ国のない大陸に、何を建てますか？',
    vision: 'My AI World はオープンソースのシミュレーションゲームです。人がルールを決め、AI と一緒に世界をつくり、資産の所有権や取引をブロックチェーンに記録することを目指しています。',
    today: '木橋での出会いから川辺に最初の家が建つまで。トップページでは建築と売買のデモが流れます。世界地図をプレビューしたり、世界議事堂で意思決定の仕組みを見たりできます。',
    join: '世界のルールを読み、GitHub でアイデアやコードを共有しましょう。',
    region: 'ja_JP',
  },
  ko: {
    title: 'My AI World | 사람과 AI가 함께 만드는 세계 시뮬레이션 게임',
    description: '아직 나라가 없는 대륙에 무엇을 먼저 지을까요? 주민들이 다리를 건너 집을 짓고 거래하는 모습을 보고 세계 지도와 세계 의회를 둘러보세요.',
    image: 'My AI World 로고 아래 나무와 지도를 든 두 주민이 계곡의 나무다리에서 만나는 모습.',
    about: 'My AI World 소개',
    close: '닫기',
    question: '아직 나라가 없는 대륙에 무엇을 먼저 지을까요?',
    vision: 'My AI World는 오픈 소스 시뮬레이션 게임입니다. 사람이 규칙을 정하고 AI와 함께 세계를 만들며 블록체인에 자산의 소유권과 거래를 기록하는 것이 목표입니다.',
    today: '나무다리에서 만난 주민들이 강가에 첫 집을 짓고 거래하는 모습은 시연 장면입니다. 지금은 세계 지도를 미리 보거나 세계 의회를 방문해 의사 결정 과정을 살펴볼 수 있습니다.',
    join: '세계의 규칙을 읽고 GitHub에서 아이디어나 코드를 공유해 주세요.',
    region: 'ko_KR',
  },
}

export function About({ locale, host, game, council, preview }: {
  locale: Locale
  host: string
  game?: string
  council?: string
  preview: boolean
}) {
  const text = copy[locale]
  const t = messages[locale]
  const map = destination(game, host, 5175)
  const hall = destination(council, host, 5173)
  return (
    <article className="intro">
      <h1 id="about-title">My AI World</h1>
      <h2>{text.question}</h2>
      <p>{text.vision}</p>
      <p>{text.today}</p>
      <div>
        {map && <a href={map} referrerPolicy="no-referrer">{preview ? t.preview : t.game}</a>}
        {hall && <a href={hall} referrerPolicy="no-referrer">{t.compact.council}</a>}
      </div>
      <p>{text.join}</p>
      <div>
        <a href={origin + '/docs/'}>{t.docs}</a>
        <a href="https://github.com/BuildAIWorld/my-ai-world">GitHub</a>
      </div>
    </article>
  )
}
