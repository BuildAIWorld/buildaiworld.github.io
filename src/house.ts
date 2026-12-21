import { Geometry } from './geometry'
import {
  type Course,
  footing,
  steps,
  windowPane,
  door,
  lantern,
  flowers,
  gable,
  railing,
  cream,
  sides,
  pillar,
} from './architecture'
export function* build(): Generator<Course> {
  const base = new Geometry()
  footing(base, 0, 6.08, 6.23, 4.46)
  steps(base, 0, 1.69, 1.84)
  base.box(0, 0.16, 3.19, 6.33, 0.33, 1.36, '#bf8961')
  base.box(0, 0.49, 3.19, 6.45, 0.082, 1.43, cream)
  for (const x of [-3, -1, 1, 3]) pillar(base, x, 0.56, 2.64, 2.36, 0.19)
  yield { g: base, at: 35, duration: 1.4 }
  for (let floor = 0; floor <= 1; floor++) {
    const g = new Geometry(),
      y = 0.55 + floor * 2.39
    g.box(0, y, 6.09, 6.24, 2.4, 4.52, '#477598')
    for (let i = 0; i < 12; i++)
      g.box(0, y + i * 0.199, 6.09, 6.29, 0.185, 4.56, i % 2 ? '#8bbbd4' : '#79aeca')
    for (const s of sides) {
      g.box(s * 3.072, y, 3.8, 0.19, 2.4, 0.19, cream)
      g.box(s * 3.15, y + 1.03, 6.2, 0.05, 1.14, 1.21, cream)
      g.surface = 3
      g.box(s * 3.19, y + 1.1, 6.2, 0.06, 1, 1.04, '#54809d')
      g.surface = 1
      g.box(s * 3.24, y + 1.1, 6.2, 0.05, 1, 0.05, cream)
      const x = (floor ? 1.57 : 1.95) * s
      windowPane(g, x, y + 0.68, 3.78, 1.07, 1.23, 1)
      for (const d of sides) {
        g.box(x + d * 0.79, y + 0.64, 3.736, 0.285, 1.362, 0.106, cream)
        for (let i = 0; i < 8; i++)
          g.box(x + d * 0.79, y + 0.72 + i * 0.156, 3.68, 0.215, 0.129, 0.051, '#ffe6bf')
      }
      if (!floor) {
        railing(g, s < 0 ? -3 : 1, s < 0 ? -1 : 3, 2.64, 0.57, cream)
        lantern(g, 0.88 * s, 1.93, 3.5)
      }
    }
    if (!floor) door(g, 0, 0.57, 3.74)
    g.box(0, y + 2.28, 6.04, 6.51, 0.171, 4.84, cream)
    yield { g, at: 36.4 + floor * 2.3, duration: 2.28, base: y }
  }
  const roof = new Geometry()
  for (const s of sides) {
    gable(roof, s * 1.66, 5.35, 6.11, 3.25, 4.88, 1.39, '#81b0d1', '#345278', cream)
    windowPane(roof, s * 1.66, 5.48, 3.62, 0.405, 0.45, 1)
  }
  roof.beam([0, 2.92, 2.135], [0, 3.54, 3.89], 6.85, 0.154, '#365176')
  roof.box(0, 2.73, 2.18, 6.85, 0.184, 0.23, cream)
  gable(roof, 0, 2.94, 2.73, 2.05, 1.38, 0.685, cream, '#41618a', cream)
  yield { g: roof, at: 41, duration: 2.1, base: 2.75 }
  const lawn = new Geometry()
  for (const s of sides) {
    for (let i = 0; i < 10; i++) {
      const x = s * (1.18 + i * 0.272)
      lawn.box(x, 0.01, 1.32, 0.177, 0.72, 0.097, cream)
      lawn.tier(x, 0.73, 1.32, 0.177, 0.146, 0.014, cream, 4, 0.53)
    }
    for (const y of [0.2, 0.55]) lawn.box(s * 2.411, y, 1.4, 2.53, 0.081, 0.094, cream)
    for (const i of [1.12, 3.78]) pillar(lawn, i * s, 0.02, 1.32, 0.97, 0.177, cream)
    lawn.box(s * 1.57, 3.19, 3.428, 1.33, 0.25, 0.386, '#b66436')
    flowers(lawn, s * 1.57, 3.385, 3.29, 1.195, 4)
    flowers(lawn, 2.41 * s, 0.04, 1.8, 2.16, 7)
    flowers(lawn, 1.97 * s, 0.61, 2.76, 1.51, 6)
  }
  yield { g: lawn, at: 43, duration: 2.5 }
}
