import { randomSource } from '@myaiworld/assets/gateway'
import { ease, type Shot, street } from './story'
import type { Project } from './lettering'
export function evening(ctx: CanvasRenderingContext2D, project: Project, s: Shot) {
  const { t, night, rain, wind } = s
  const random = randomSource(362)
  const compact = innerWidth < 740
  ctx.save()
  ctx.globalAlpha = (1 - s.veil) * ease(t, 88, 99)
  ctx.globalCompositeOperation = 'lighter'
  function glow(x: number, y: number, z: number, r: number, power = 1) {
    const [u, v, k] = project(x, y, z)
    if (k < 0 || u < 0 || u > innerWidth || v < 0 || v > innerHeight) return
    const size = Math.min(145, r * k)
    const lamp = ctx.createRadialGradient(u, v, 0, u, v, size)
    lamp.addColorStop(0, 'rgba(255,156,32,' + 0.61 * power + ')')
    lamp.addColorStop(0.24, 'rgba(255,109,16,' + 0.27 * power + ')')
    lamp.addColorStop(1, 'rgba(255,90,0,0)')
    ctx.fillStyle = lamp
    ctx.fillRect(u - size, v - size, 2 * size, 2 * size)
  }
  for (const x of [-5.5, 11.56, 21.25, 36.5]) {
    glow(x, street(x) + 2.13, 1.53, 1.54)
    glow(x, street(x) + 0.08, 1.53, 2.15, night * 0.69)
  }
  for (const side of [-1, 1]) {
    for (const z of [-1.11, 1.11]) glow(side * 3.46, 1.1, z, 1.5)
    glow(8 + side * 0.805, 2.154, 2.64, 1.45)
    glow(16 + side * 0.88, 2.72, 3.5, 1.51)
    glow(29 + side * 1.5, 3.14, 1.64, 1.43)
    glow(29 + side * 2.42, 2.62, 6.49, 1.62)
    glow(29 + side * 1.396, 3.95, 7.93, 1.86)
    glow(16 + side * 1.57, 4.82, 3.58, 1.49, night * 0.51)
    for (const x of [8, 16, 29]) {
      glow(x + side * 1.24, street(x) + 0.11, 0, 1.83, night * 0.47)
    }
  }
  if (rain > 0) {
    ctx.globalCompositeOperation = 'source-over'
    ctx.lineWidth = 1
    ctx.strokeStyle = '#b6e9fe'
    for (let i = 0; i < (compact ? 29 : 72); i++) {
      const pool = i % 4 === 0
      const [x, y, k] = pool
        ? project(31 + random() * 4.44, 1.7, 3.15 + random() * 2.98)
        : project(random() * 5.4 - 2.7, -0.36, random() * 12 - 9)
      if (k <= 0) continue
      const q = (random() + t * 1.73) % 1
      ctx.globalAlpha = rain * (1 - q) * 0.65
      ctx.beginPath()
      ctx.ellipse(x, y, q * 0.17 * k, q * 0.043 * k, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    for (let layer = 0; layer < 3; layer++) {
      ctx.globalAlpha = rain * (0.155 + 0.088 * layer)
      ctx.lineWidth = 0.75 + layer * 0.246
      ctx.beginPath()
      const h = innerHeight + 50,
        w = innerWidth + 50
      for (let j = 0; j < (compact ? 83 : 205); j++) {
        const speed = 0.67 + layer * 0.285 + random() * 0.24
        const y = ((random() + t * speed) % 1) * h - 23
        const x = ((random() * w + (0.5 - y / h) * h * 0.31 * wind + w) % w) - 25
        const len = 6 + layer * 5 + random() * 7
        ctx.moveTo(x, y)
        ctx.lineTo(x - len * 0.31 * wind, y + len)
      }
      ctx.stroke()
    }
  }
  ctx.restore()
}
