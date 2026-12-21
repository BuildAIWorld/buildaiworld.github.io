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
  shade,
  sides,
} from './architecture'

export function* build(): Generator<Course> {
  const base = new Geometry()
  footing(base, 0, 4.95, 4.45, 3.86)
  for (const s of sides)
    for (const z of [3.05, 6.85]) base.box(2.12 * s, 0.45, z, 0.24, 2.45, 0.24, shade)
  base.box(0, 2.77, 3, 4.48, 0.19, 0.24, shade)
  yield { g: base, at: 17, duration: 1.9 }
  for (let row = 0; row < 3; row++) {
    const logs = new Geometry()
    for (let i = row * 3; i < (row + 1) * 3; i++) {
      const y = 0.54 + i * 0.265,
        color = ['#d78943', '#c17035', '#d67d3e'][i % 3]!
      logs.box(0, y, 4.96, 4.55, 0.254, 3.96, color)
      for (const side of sides) {
        logs.box(side * 2.13, y, 4.96, 0.276, 0.254, 4.38, '#ad582a')
        logs.box(side * 2.13, y + 0.02, 2.751, 0.224, 0.211, 0.04, '#f5aa53')
        logs.box(side * 2.13, y + 0.071, 2.728, 0.117, 0.11, 0.015, '#ba6736')
      }
    }
    yield { g: logs, at: 18.5 + row * 1.1, duration: 1.1, base: 0.54 + row * 0.795 }
  }
  const roof = new Geometry()
  gable(roof, 0, 2.91, 4.96, 4.61, 4.08, 1.63, '#a9552c', '#d84324', '#71321e')
  for (let i = 0; i < 6; i++)
    roof.box(0, 2.92 + i * 0.24, 2.91, 3.91 - i * 0.66, 0.215, 0.108, i % 2 ? '#cf7135' : '#e7934c')
  for (let i = 0; i < 8; i++)
    roof.box(1.49, 3.32 + i * 0.206, 5.58, 0.63, 0.201, 0.67, i % 2 ? '#896e62' : '#b99b82')
  roof.box(1.49, 4.97, 5.58, 0.81, 0.18, 0.83, '#584739')
  yield { g: roof, at: 22, duration: 1.65, base: 2.9 }
  const porch = new Geometry()
  door(porch, 0, 0.51, 2.908)
  porch.box(0, 0.2, 2.45, 4.07, 0.31, 1.06, '#ac622e')
  steps(porch, 0, 1.15, 1.64)
  for (const s of sides) {
    windowPane(porch, s * 1.356, 1.16, 2.93, 0.78, 1, 0, '#ffdb8b')
    porch.box(s * 1.82, 0.51, 2.09, 0.18, 2.05, 0.18, '#884529')
    railing(porch, s < 0 ? -1.8 : 0.85, s < 0 ? -0.85 : 1.8, 2.1, 0.52, '#d68543')
    lantern(porch, s * 0.805, 1.92, 2.643)
  }
  for (let i = -4; i <= 4; i++)
    porch.beam([i * 0.44, 2.611, 1.82], [i * 0.44, 2.98, 3.03], 0.053, 0.055, '#f16436')
  porch.beam([0, 2.55, 1.82], [0, 2.92, 3.03], 4.2, 0.147, '#b2351e')
  yield { g: porch, at: 23.65, duration: 2.3 }
  const garden = new Geometry()
  flowers(garden, -1.85, 0.03, 1.52, 1.64, 5)
  flowers(garden, 1.42, 0.03, 1.51, 0.94, 3)
  const logs = garden
  for (let i = 0; i < 5; i++)
    logs.box(-2.74, 0.03 + i * 0.14, 3, 1.05, 0.132, 0.57, i % 2 ? '#a76638' : '#d38641')
  yield { g: garden, at: 26, duration: 1.5, detail: true }
}
