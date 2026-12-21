import type { Locale } from './i18n'
import { ease, plots, street, type Shot } from './story'
import type { Point } from './geometry'

export type Project = (x: number, y: number, z: number) => Point
const words = {
  'zh-Hans': ['出售', '已售', '已收款'],
  'zh-Hant': ['出售', '已售', '已收款'],
  ja: ['売出中', '売約済', '入金済み'],
  en: ['FOR SALE', 'SOLD', 'Paid'],
  ko: ['매매', '판매 완료', '입금 완료'],
} as const

function plaque(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  price: number,
  label: string,
  sold: boolean,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 120, size / 120)
  ctx.shadowColor = '#37160870'
  ctx.shadowBlur = 5
  ctx.shadowOffsetY = 3
  const wood = ctx.createLinearGradient(0, -34, 0, 34)
  wood.addColorStop(0, sold ? '#198470' : '#b3642e')
  wood.addColorStop(1, sold ? '#06463e' : '#643319')
  ctx.fillStyle = wood
  ctx.lineWidth = 4
  ctx.strokeStyle = '#552b19'
  ctx.beginPath()
  ctx.roundRect(-60, -34, 120, 68, 7)
  ctx.fill()
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.strokeStyle = '#ffc86a'
  ctx.lineWidth = 1.7
  ctx.stroke()
  for (const u of [-52, 52])
    for (const v of [-26, 26]) {
      ctx.fillStyle = '#ffde8f'
      ctx.beginPath()
      ctx.arc(u, v, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff5cf'
  ctx.font = '900 ' + (sold ? 32 : 18) + 'px system-ui'
  ctx.fillText(label, 0, sold ? 11 : -10, 95)
  if (!sold) {
    ctx.fillStyle = '#ffb51e'
    ctx.beginPath()
    ctx.arc(-32, 11, 11, 0, 2 * Math.PI)
    ctx.fill()
    ctx.strokeStyle = '#ffe28a'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.font = '900 31px system-ui'
    ctx.fillStyle = '#ffdc73'
    ctx.fillText(String(price), 12, 22)
  }
  ctx.restore()
}
export function lettering(
  ctx: CanvasRenderingContext2D,
  project: Project,
  s: Shot,
  locale: Locale,
  count: number,
) {
  const [sale, sold, paid] = words[locale]
  const { t } = s
  for (const [i, plot] of plots.entries()) {
    if (i >= count || t < plot.list - 0.32) continue
    const [x, y, unit] = project(plot.sign, street(plot.sign) + 1.294, 1.11)
    if (unit <= 0 || x < 0 || x > innerWidth) continue
    const accepted = i === 2 && s.sold
    const flip = i === 2 ? Math.min(1, Math.abs(t - 88) * 3.1) : 1
    const width = Math.min(1.65 * unit, innerWidth * 0.219, 148)
    ctx.save()
    ctx.globalAlpha = ease(t, plot.list - 0.32, plot.list + 0.17) * (1 - s.veil)
    ctx.translate(x, y)
    ctx.scale(flip, 1)
    plaque(
      ctx,
      0,
      0,
      Math.max(Math.min(32, unit * 3), width),
      plot.price,
      accepted ? sold : sale,
      accepted,
    )
    ctx.restore()
  }
  if (t > 88 && t < 92.46) {
    const [x, y, scale] = project(28.22, 3.57, 0.4)
    const amount = ease(t, 88.16, 89.06) - ease(t, 91.1, 92.46)
    ctx.save()
    ctx.globalAlpha = amount
    ctx.translate(x, y - 0.38 * scale * amount)
    ctx.font = 'bold 15px system-ui'
    ctx.textAlign = 'center'
    const w = ctx.measureText(paid).width + 44
    ctx.fillStyle = '#15503b'
    ctx.beginPath()
    ctx.roundRect(-w / 2, -17, w, 31, 15)
    ctx.fill()
    ctx.fillStyle = '#ffda72'
    ctx.fillText('✓ ' + paid, 0, 4)
    for (let j = 0; j < 5; j++) {
      const u = ease(t, 88.18 + j * 0.14, 89.38 + j * 0.14)
      ctx.globalAlpha = Math.sin(u * Math.PI)
      ctx.beginPath()
      ctx.ellipse(
        (0.73 - 0.67 * u) * scale,
        (1.78 - 0.21 * Math.sin(u * Math.PI) + 0.12 * u) * scale,
        6,
        8,
        0,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
    ctx.restore()
  }
}
