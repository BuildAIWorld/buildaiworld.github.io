import { Geometry, type Point } from './geometry'
import { randomSource } from '@myaiworld/assets/gateway'

// One batch per construction stage, local to the plot. Elevations are relative to grade.
export type Course = {
  g: Geometry
  at: number
  duration: number
  base?: number
  detail?: boolean
  door?: boolean
}
export const sides = [-1, 1]
export const cream = '#fff0cc',
  oak = '#924320',
  shade = '#5b3128',
  stone = '#e7c7a0'

export function footing(g: Geometry, x: number, z: number, w: number, d: number) {
  g.tier(x + 0.4, 0.011, z + 0.3, w * 1.42, 0, w * 1.42, '#639647', 10, d / w)
  g.box(x, 0, z, w + 0.4, 0.14, d + 0.4, '#806451')
  g.box(x, 0.14, z, w + 0.25, 0.29, d + 0.25, '#ad927e')
  g.box(x, 0.43, z, w + 0.35, 0.11, d + 0.35, '#ffe4bf')
}
export function steps(g: Geometry, x: number, z: number, w: number, n = 3) {
  for (let i = 0; i < n; i++) {
    g.box(x, 0, z + i * 0.31, w - i * 0.06, (i + 1) * 0.15, 0.335, '#ba9071')
    g.box(x, (i + 1) * 0.15, z + i * 0.31, w + 0.06 - i * 0.06, 0.046, 0.36, cream)
  }
}
export function pillar(
  g: Geometry,
  x: number,
  y: number,
  z: number,
  h: number,
  w: number,
  color = cream,
) {
  g.box(x, y, z, w, h, w, color)
  for (const s of [0, h - 0.23]) {
    g.box(x, y + s, z, w * 1.39, 0.23, w * 1.39, '#e6bf96')
    g.box(x, y + s + 0.1, z, w * 1.58, 0.07, w * 1.58, cream)
  }
}
export function arch(g: Geometry, x: number, y: number, z: number, r: number, color: string) {
  const point = (i: number, size: number): Point => [
    x + Math.cos((Math.PI * i) / 12) * size,
    y + Math.sin((Math.PI * i) / 12) * size,
    z,
  ]
  for (let i = 0; i < 12; i++)
    g.face(
      [point(i, r), point(i + 1, r), point(i + 1, r + 0.155), point(i, r + 0.155)],
      color,
      1 - 0.14 * Math.cos(i * 0.26),
    )
}
export function windowPane(
  g: Geometry,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  id: number,
  trim = cream,
  arched = false,
) {
  const border = w * 0.083
  g.box(x, y - 0.11, z, w + 0.28, h + 0.22, 0.128, '#805845')
  g.box(x, y - 0.05, z - 0.05, w + 0.17, h + 0.12, 0.15, trim)
  g.surface = 2 + id
  g.box(x, y, z - 0.119, w, h, 0.054, '#427892')
  if (arched)
    g.face(
      Array.from(
        { length: 13 },
        (_, i) =>
          [
            x + w * 0.5 * Math.cos((i * Math.PI) / 12),
            y + h + w * 0.5 * Math.sin((i * Math.PI) / 12),
            z - 0.15,
          ] as Point,
      ),
      '#427892',
    )
  g.surface = 1
  g.box(x, y, z - 0.16, border * 0.72, h + (arched ? w * 0.45 : 0), 0.058, trim)
  g.box(x, y + h * 0.56, z - 0.155, w, 0.06, 0.067, trim)
  g.box(x, y - 0.13, z - 0.11, w + 0.39, 0.115, 0.343, cream)
  if (arched) arch(g, x, y + h, z - 0.191, w * 0.5, cream)
  else g.box(x, y + h + 0.042, z - 0.095, w + 0.32, 0.115, 0.229, trim)
}
export function door(g: Geometry, x: number, y: number, z: number) {
  g.box(x, y, z, 1.34, 2.12, 0.155, shade)
  for (let i = 0; i < 5; i++)
    g.box(x + (i - 2) * 0.215, y, z - 0.116, 0.208, 1.98, 0.1, i % 2 ? '#b85f2f' : '#aa532e')
  g.box(x, y + 1.06, z - 0.165, 0.84, 0.75, 0.055, '#fab44e')
  for (const s of [-1, 0, 1]) {
    g.box(x + s * 0.394, y + 1.04, z - 0.194, 0.076, 0.82, 0.076, shade)
    g.box(x, y + 1.04 + (s + 1) * 0.38, z - 0.194, 0.85, 0.068, 0.07, shade)
  }
  g.box(x + 0.36, y + 0.76, z - 0.255, 0.105, 0.118, 0.109, '#ffcd51')
}
export function lantern(g: Geometry, x: number, y: number, z: number) {
  g.box(x, y, z, 0.29, 0.078, 0.29, shade)
  g.surface = 5
  g.box(x, y + 0.078, z, 0.221, 0.338, 0.22, '#ffc95e')
  g.surface = 1
  g.tier(x, y + 0.416, z, 0.38, 0.15, 0.12, '#634133')
  g.box(x, y + 0.566, z, 0.072, 0.08, 0.072, '#f5bf63')
  for (const s of sides) g.box(x + s * 0.105, y + 0.078, z - 0.11, 0.031, 0.34, 0.031, shade)
}
export function flowers(
  g: Geometry,
  x: number,
  y: number,
  z: number,
  w: number,
  count: number,
  seed = 8,
) {
  const rand = randomSource(seed)
  for (let i = 0; i < count; i++) {
    const u = x + w * ((i + 0.5) / count - 0.5),
      v = z + rand() * 0.24
    const h = 0.24 + rand() * 0.38
    g.tier(u, y, v, 0.46, h * 0.72, 0.64, '#347433', 7)
    g.tier(u, y + h * 0.72, v, 0.65, h * 0.41, 0.38, '#78b833', 7)
    for (let j = 0; j < 4; j++) {
      const a = u + rand() * 0.37 - 0.18,
        b = v + rand() * 0.31 - 0.17
      g.tier(
        a,
        y + h,
        b,
        0.09,
        0.121,
        0.196,
        ['#fe5771', '#ffe186', '#fffadd', '#f7a1c8'][Math.floor(rand() * 4)]!,
        6,
      )
      g.box(a, y + h + 0.123, b, 0.059, 0.045, 0.057, '#ffbf19')
    }
  }
}
export function gable(
  g: Geometry,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  rise: number,
  wall: string,
  tile: string,
  trim: string,
) {
  const front = z - d / 2
  g.face(
    [
      [x - w / 2, y, front],
      [x, y + rise, front],
      [x + w / 2, y, front],
    ],
    wall,
    0.93,
  )
  g.box(x, y - 0.15, z, w + 0.22, 0.15, d + 0.32, trim)
  for (const s of sides) {
    const end = x + s * (w / 2 + 0.32),
      low = y - (0.32 * rise * 2) / w
    const line = (t: number, b: number): Point => [
      x + (end - x) * t,
      y + rise + (low - y - rise) * t,
      b,
    ]
    g.face(
      [
        line(0, front - 0.29),
        line(1, front - 0.29),
        line(1, z + d / 2 + 0.3),
        line(0, z + d / 2 + 0.3),
      ],
      tile,
      s === 1 ? 0.79 : 1,
    )
    for (let i = 1; i <= 8; i++) {
      g.beam(
        line(i / 8, front - 0.29),
        line(i / 8, z + d / 2 + 0.27),
        0.114,
        0.071,
        tile === '#d84324' ? '#952f22' : '#233f60',
      )
    }
    g.beam(line(0, front - 0.31), line(1, front - 0.31), 0.125, 0.21, trim)
    g.beam(line(0, front - 0.33), line(1, front - 0.33), 0.159, 0.072, tile)
    g.box(end, low - 0.121, z, 0.135, 0.144, d + 0.73, trim)
  }
  g.box(x, y + rise - 0.041, z, 0.24, 0.15, d + 0.75, tile)
}
export function railing(g: Geometry, a: number, b: number, z: number, y: number, paint: string) {
  const n = Math.ceil((b - a) / 0.255)
  for (let i = 0; i <= n; i++) g.box(a + ((b - a) * i) / n, y, z, 0.084, 0.71, 0.085, paint)
  g.box((a + b) / 2, y + 0.67, z, b - a + 0.14, 0.105, 0.145, paint)
  g.box((a + b) / 2, y + 0.09, z, b - a, 0.085, 0.115, paint)
}
