import { Geometry } from './geometry'
import {
  type Course,
  footing,
  steps,
  arch,
  windowPane,
  lantern,
  flowers,
  cream,
  railing,
  pillar,
  sides,
} from './architecture'

function tile(g: Geometry, x: number, y: number, z: number, w: number, d: number, h: number) {
  g.box(x, y - 0.12, z, w, 0.21, d, '#ffe4b9')
  g.box(x, y + 0.09, z, w + 0.14, 0.135, d + 0.13, '#962f1e')
  for (let i = 0; i < 8; i++) {
    const width = w * (1 - (0.69 * i) / 8)
    g.tier(
      x,
      y + 0.21 + (i * h) / 8,
      z,
      width + 0.17,
      h / 8 + 0.015,
      width - (0.69 * w) / 8,
      i % 2 ? '#e26439' : '#d45432',
      4,
      d / w,
    )
  }
  g.box(x, y + h + 0.21, z, w * 0.342, 0.13, d * 0.35, '#ad3f21')
}
export function* build(): Generator<Course> {
  const base = new Geometry()
  footing(base, 0, 10.65, 13.48, 4.96)
  base.box(0, 0.49, 10.5, 13.75, 0.31, 5.38, '#e2bb8a')
  steps(base, 0, 6.48, 4.8, 5)
  for (let i = 0; i < 10; i++)
    base.box(0, 0.022, 1.32 + i * 0.522, 1.66, 0.071, 0.491, i % 2 ? '#ffebc1' : '#f7d5ab')
  for (const s of sides) {
    base.box(s * 2.42, 0.02, 7.4, 0.34, 0.88, 2.16, cream)
    lantern(base, s * 2.42, 0.9, 6.49)
  }
  yield { g: base, at: 54, duration: 2 }
  for (const [x, at] of [
    [0, 56],
    [-4.53, 58.3],
    [4.53, 60.2],
  ] as const) {
    const wing = new Geometry(),
      z = x === 0 ? 8.13 : 8.64,
      h = x === 0 ? 6.45 : 5.25
    if (x) wing.box(x, 0.8, z + 2.3, 4.57, h, 4.6, '#ffe3b6')
    else {
      for (const s of sides) wing.box(s * 1.645, 0.8, z + 2.3, 1.28, 2.58, 4.6, '#ffe3b6')
      wing.box(0, 3.38, z + 2.3, 4.57, h - 2.58, 4.6, '#ffe3b6')
      wing.box(0, 0.8, z + 3.76, 2.04, 2.59, 0.1, '#392334')
      wing.box(0, 0.802, z + 1.82, 1.94, 0.025, 3.69, '#a65332')
    }
    for (const s of sides) {
      const u = x + s * 2.136
      wing.box(u, 0.8, z, 0.28, h, 0.27, '#ffefcf')
      for (const y of [0.85, 3.28, h + 0.45]) wing.box(u, y, z, 0.45, 0.211, 0.42, '#d29262')
      if (x) {
        for (const y of [1.27, 3.75])
          windowPane(wing, x + s * 0.982, y, z, 0.898, 1.36, 2, '#8b4a33', true)
        for (const y of [1.3, 3.91]) {
          wing.surface = 4
          wing.box(x + s * 2.302, y, z + 2, 0.088, 1.46, 1.18, '#537992')
          wing.surface = 1
          wing.box(x + s * 2.354, y, z + 2, 0.085, 1.48, 0.075, cream)
        }
      } else {
        pillar(wing, x + s * 1.73, 0.83, 7.77, 5.92, 0.295)
        windowPane(wing, x + s * 0.81, 4.09, z, 0.93, 1.42, 2, '#914e35', true)
        lantern(wing, s * 1.396, 2.24, 7.925)
      }
    }
    wing.box(x, 3.38, z + 2.28, 4.61, 0.193, 5, cream)
    if (!x) {
      wing.box(0, 3.19, z - 0.024, 1.96, 0.19, 0.071, '#462238')
      arch(wing, 0, 2.495, z - 0.132, 1.01, cream)
      wing.box(0, 3.46, z - 0.2, 4.69, 0.34, 1.34, cream)
      railing(wing, -2.19, 2.19, 7.38, 3.8, cream)
    }
    yield { g: wing, at, duration: 2.43, base: 0.8 }
  }
  const entry = new Geometry()
  entry.box(0.95, 0, 0, 1.915, 2.38, 0.115, '#7e3924')
  for (let i = 0; i < 8; i++)
    entry.box(0.124 + i * 0.237, 0.04, -0.06, 0.212, 2.28, 0.048, '#a0582c')
  entry.box(1.67, 1, -0.16, 0.145, 0.145, 0.144, '#ffd457')
  yield { g: entry, at: 56, duration: 2.43, door: true }
  const roof = new Geometry()
  tile(roof, 0, 7.23, 10.4, 5.33, 5.6, 1.31)
  for (const s of sides) tile(roof, 4.6 * s, 6.04, 10.83, 5.24, 5.41, 1.24)
  yield { g: roof, at: 62.4, duration: 1.95, base: 6 }
  const garden = new Geometry()
  for (const s of sides) {
    for (const z of [1.64, 7.4]) {
      pillar(garden, 1.5 * s, 0, z, 1.43, 0.44)
      lantern(garden, s * 1.5, 1.43, z)
    }
    // Paired wrought-iron gates open along the approach.
    for (let i = 0; i < 8; i++) {
      const z = 1.74 + i * 0.185
      garden.box(s * 1.19, 0.12, z, 0.055, 1.22 - 0.035 * i, 0.055, '#473443')
      garden.tier(s * 1.19, 1.34 - 0.035 * i, z, 0.104, 0.139, 0.005, '#ffd478', 4)
    }
    for (const y of [0.24, 0.92]) garden.box(s * 1.19, y, 2.38, 0.088, 0.073, 1.45, '#473443')
    garden.box(4.48 * s, 0.03, 1.68, 5.56, 0.53, 0.59, '#327033')
    garden.box(4.48 * s, 0.55, 1.68, 5.56, 0.203, 0.592, '#95c63d')
    garden.box(7.25 * s, 0.03, 7.27, 0.52, 0.72, 11.77, '#376d2b')
    for (let i = 0; i < 5; i++) {
      const z = 2.1 + i * 2.476
      garden.tier(7.24 * s, 0.06, z, 0.45, 1.12, 0.33, '#673b2c', 6)
      garden.tier(7.24 * s, 0.86, z, 1.049, 2.38, 0.23, '#297444', 8)
      garden.tier(7.24 * s, 3.24, z, 0.23, 0.39, 0.01, '#5fae54', 8)
    }
  }
  garden.box(4.18, 0.015, 4.58, 5.3, 0.129, 3.89, cream)
  garden.box(4.18, 0.149, 4.58, 4.94, 0.025, 3.53, '#246b84')
  for (const z of [2.71, 6.45]) garden.box(4.18, 0.149, z, 5.43, 0.13, 0.21, cream)
  for (const x of [1.61, 6.75]) garden.box(x, 0.149, 4.58, 0.19, 0.13, 3.69, cream)
  for (const x of [2.37, 2.94]) {
    garden.beam([x, 0.21, 2.53], [x, 0.68, 2.62], 0.052, 0.052, cream)
    garden.beam([x, 0.68, 2.62], [x, 0.66, 3.01], 0.052, 0.052, cream)
    garden.box(x, 0.18, 3.01, 0.052, 0.49, 0.052, cream)
  }
  for (let i = 0; i < 2; i++) {
    const x = 4.81 + i * 1.08
    garden.box(x, 0.05, 7.37, 0.78, 0.22, 1.46, '#af6438')
    garden.box(x, 0.27, 7.19, 0.76, 0.13, 1.17, cream)
    garden.beam([x, 0.34, 7.76], [x, 0.93, 8.18], 0.75, 0.14, cream)
  }
  garden.box(6.52, 0.025, 7.71, 0.063, 1.92, 0.063, cream)
  garden.tier(6.52, 1.93, 7.71, 1.87, 0.48, 0.15, cream, 10)
  garden.tier(-4.14, 0.03, 4.48, 4, 0.33, 3.73, '#548429', 12)
  garden.tier(-4.14, 0.36, 4.48, 2.8, 0.11, 2.84, cream, 12)
  garden.tier(-4.14, 0.47, 4.48, 2.45, 0.03, 2.44, '#36cadf', 12)
  garden.tier(-4.14, 0.5, 4.48, 0.69, 1, 0.23, cream, 9)
  garden.tier(-4.14, 1.5, 4.48, 0.34, 0.37, 1.47, cream, 12)
  yield { g: garden, at: 64, duration: 2.47 }
  const water = new Geometry()
  water.surface = 7
  water.box(4.18, 0.176, 4.58, 4.95, 0.063, 3.55, '#26d4df')
  yield { g: water, at: 66.42, duration: 1.64, base: 0.176 }
  const roses = new Geometry()
  for (const s of sides) {
    flowers(roses, s * 4.48, 0.46, 1.48, 5.2, 15)
    flowers(roses, s * 4.69, 0.82, 7.94, 3.5, 12)
    flowers(roses, s * 1.484, 0, 4.33, 0.32, 5)
    for (const u of [0.65, 1.5, 2.35]) flowers(roses, s * 1.484, 0, 2.1 + u * 1.51, 0.48, 3)
    for (const u of [1.98, 2.29, 2.62]) flowers(roses, s * 2.234, u, 7.93, 0.53, 3)
    flowers(roses, s * 1.633, 3.69, 7.3, 0.97, 5)
  }
  flowers(roses, -4.28, 0.25, 2.87, 2.63, 8)
  yield { g: roses, at: 67, duration: 1.79, detail: true }
}
