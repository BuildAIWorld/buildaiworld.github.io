import type { Locale } from './i18n'

type Guide = {
  next: string
  complete: string
  pause: string
  resume: string
  lines: [string, string, string, string, string, string]
}

// Keep the same theme in each position when switching languages.
export const guides: Record<Locale, Guide> = {
  'zh-Hans': {
    next: '下一句',
    complete: '显示完整句子',
    pause: '暂停播放',
    resume: '继续播放',
    lines: [
      '看见远处的迷雾了吗？沿着地图边缘的「＋」探索，一块块揭开未知的大陆。',
      '发现了一块待售的土地？作为发现者，你有优先购买的机会。',
      '选一块已探索的平地，作为你在 AI 世界的出生地。选定后就不能更改了。',
      '在公共土地或自己的地块上，伐木、采矿，为开荒备好材料。',
      '今天先开垦土地。未来，你还可以在这里盖起自己的小屋。',
      '这片大陆起初没有国界。未来，你可以和其他居民一起建立国家。',
    ],
  },
  'zh-Hant': {
    next: '下一句',
    complete: '顯示完整句子',
    pause: '暫停播放',
    resume: '繼續播放',
    lines: [
      '看見遠處的迷霧了嗎？沿著地圖邊緣的「＋」探索，一塊塊揭開未知的大陸。',
      '發現了一塊待售的土地？身為發現者，你有優先購買的機會。',
      '選一塊已探索的平地，作為你在 AI 世界的出生地。選定後就不能更改了。',
      '在公共土地或自己的地塊上，伐木、採礦，為開墾備好材料。',
      '今天先開墾土地。未來，你還可以在這裡蓋起自己的小屋。',
      '這片大陸起初沒有國界。未來，你可以和其他居民一起建立國家。',
    ],
  },
  ja: {
    next: '次へ',
    complete: '全文を表示',
    pause: '一時停止',
    resume: '再生',
    lines: [
      '霧の向こうに何があるかな？ 地図の端の「＋」から、未知の大陸を一マスずつ探検しよう。',
      '売り地を発見したら、誰よりも先にその土地を買うチャンスがあるよ。',
      '探検済みの平地から生まれ故郷を選ぼう。一度決めたら変えられないよ。',
      '公共の土地や自分の土地で木を切り、鉱石を掘って開拓の準備をしよう。',
      'まずは土地を開拓しよう。将来はここに自分の家を建てられるようになるよ。',
      'この大陸に最初は国境がないんだ。いつか仲間と一緒に国をつくろう。',
    ],
  },
  en: {
    next: 'Next tip',
    complete: 'Show full tip',
    pause: 'Pause tips',
    resume: 'Resume tips',
    lines: [
      'See that mist? Follow the + signs at the edge of the map to uncover new land, one plot at a time.',
      'Found a plot for sale? As its discoverer, you get the first chance to buy it.',
      'Choose an explored plain as your birthplace. You can’t change it later.',
      'Gather wood and ore on public land or your own plots to prepare for clearing.',
      'Clear a plot today. In the future, you’ll be able to build a home there.',
      'This continent begins without borders. One day, you and your neighbors could found a country.',
    ],
  },
  ko: {
    next: '다음 안내',
    complete: '전체 문장 보기',
    pause: '일시 정지',
    resume: '재생',
    lines: [
      '저 멀리 안개가 보이나요? 지도 가장자리의 ＋를 따라 미지의 대륙을 한 칸씩 탐험해 보세요.',
      '판매 중인 땅을 발견했나요? 발견자에게 가장 먼저 구매할 기회가 주어져요.',
      '탐험을 마친 평지에서 고향을 고르세요. 한 번 정한 출생지는 바꿀 수 없어요.',
      '공공 토지나 내 땅에서 나무를 베고 광석을 캐서 개간에 필요한 재료를 모으세요.',
      '먼저 땅을 개간해 보세요. 앞으로는 이곳에 나만의 집도 지을 수 있어요.',
      '처음에는 국경이 없는 대륙이에요. 언젠가는 이웃과 함께 나라를 세울 수 있어요.',
    ],
  },
}
