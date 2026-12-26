import { ocean, randomSource } from '@myaiworld/assets/gateway'
import { Geometry, type Point } from './geometry'
import { street } from './story'

function pine(g: Geometry, x: number, y: number, z: number, h: number, warm: boolean) {
  g.tier(x + 0.12 * h, y + 0.016, z + 0.08 * h, h * 0.83, 0.001, h * 0.83, '#598946', 8, 0.67)
  g.tier(x, y, z, h * 0.104, h * 0.46, h * 0.062, '#854630', 7)
  const palette = warm ? ['#457f44', '#6aa23d', '#99c53f'] : ['#145d52', '#1a835c', '#45ad60']
  for (let n = 0; n < 3; n++) {
    const w = h * (0.54 - 0.103 * n),
      under = y + h * (0.195 + n * 0.218)
    g.tier(x, under, z, w * 0.72, h * 0.04, w, '#206548', 7)
    g.tier(x, under + h * 0.04, z, w, h * 0.333, 0.015, palette[n]!, 7)
  }
}

function bridge(g: Geometry) {
  for (let i = 0; i < 24; i++) {
    const x = -3.45 + i * 0.3
    g.surface = 8
    g.box(
      x,
      -0.14,
      0,
      0.293,
      0.169,
      2.39,
      ['#e8a256', '#d98a48', '#e8a459', '#cd7e42', '#e4a056'][i % 5]!,
    )
    g.surface = 1
    for (const s of [-1, 1]) g.box(x, 0.03, s * 0.95, 0.043, 0.018, 0.055, '#563a31')
  }
  for (const s of [-1, 1]) {
    const z = s * 1.11
    g.box(0, -0.39, z, 7.25, 0.29, 0.25, '#66372a')
    g.box(0, 0.49, z, 7.35, 0.14, 0.16, '#b96232')
    g.box(0, 0.63, z, 7.38, 0.04, 0.19, '#f2ac58')
    for (let i = -2; i <= 2; i++) {
      const x = i * 1.73
      g.box(x, -0.65, z, 0.22, 1.51, 0.22, '#894427')
      g.box(x, 0.84, z, 0.29, 0.08, 0.29, '#f5b668')
      for (const y of [0.15, 0.28, 0.72]) g.box(x, y, z, 0.235, 0.049, 0.235, '#513538')
      if (Math.abs(i) === 2) {
        g.surface = 5
        g.box(x, 0.94, z, 0.18, 0.25, 0.18, '#ffbd54')
        g.surface = 1
        g.tier(x, 1.19, z, 0.32, 0.13, 0.08, '#584037')
        g.box(x, 0.92, z, 0.26, 0.03, 0.26, '#49302b')
        for (const d of [-1, 1]) g.box(x + 0.091 * d, 0.94, z - 0.09, 0.024, 0.25, 0.024, '#603325')
      }
    }
  }
}

// Wind bends these vertices in the same clock as the rain. The staff stays rigid.
function flag(g: Geometry) {
  const x = 3.65,
    z = 2.02
  g.tier(x, 0.01, z, 0.56, 0.36, 0.43, '#ac9983', 8)
  g.tier(x, 0.37, z, 0.114, 3.64, 0.078, '#9d6532', 9)
  g.tier(x, 4, z, 0.22, 0.15, 0.13, '#ffcd56', 9)
  g.surface = 9
  for (let i = 0; i < 14; i++) {
    const a = x + i * 0.125,
      b = a + 0.125
    g.face(
      [
        [a, 2.86, z],
        [b, 2.86, z],
        [b, 3.91, z],
        [a, 3.91, z],
      ],
      i === 0 ? '#ffce60' : '#078897',
    )
  }
  for (let i = 0; i < 8; i++) {
    function point(k: number): Point {
      const a = (k * Math.PI) / 4,
        r = k % 2 ? 0.135 : 0.41
      return [4.46 + Math.sin(a) * r, 3.39 + Math.cos(a) * r, z - 0.067]
    }
    g.face([[4.46, 3.39, z - 0.067], point(i), point(i + 1)], '#ffdb62')
  }
  g.surface = 1
}

export function landscape(compact: boolean) {
  const g = new Geometry(),
    wave = new Geometry(),
    random = randomSource(318)
  const choose = (a: string[]) => a[Math.floor(random() * a.length)]!
  ocean(g)
  for (let j = -10; j <= 17; j++)
    for (let i = -16; i <= 22; i++) {
      const x = i * 2,
        z = j * 2
      const waterfront = j <= -3 && j >= -6 && i >= -1
      const river =
        Math.abs(i - Math.round(Math.sin(j * 0.61) * Math.max(0, j - 2) * 0.28)) <= 1 && j >= -6
      const road = i >= 2 && i <= 20 && j >= -2 && j <= 9
      if (
        !road &&
        Math.hypot((x - 5) / 1.32, z - 4) >
          26 + 2 * Math.sin(x * 0.56 + z * 0.23) + 2 * Math.cos(z * 0.55)
      )
        continue
      if (waterfront || river) {
        g.surface = 6
        g.box(x, -1, z, 2, 0.61, 2, choose(['#25bdc6', '#21bac7', '#22c1cc', '#24bcca']))
        g.surface = 1
        for (let k = 0; k < 3; k++)
          wave.box(
            x + random() * 1.55 - 0.77,
            -0.38,
            z + random() * 1.8 - 0.9,
            0.018 + random() * 0.028,
            0.003,
            0.13 + Math.abs(Math.sin(x + z + k)) * 0.32,
            '#95f7eb',
          )
        continue
      }
      const near = x > 2 && x < 42 && z >= -4 && z <= 15
      const h = near ? street(x) : z < 0 ? 0 : Math.floor(random() * Math.max(0, z - 11)) * 0.158
      const left = near ? street(x - 1) : h,
        right = near ? street(x + 1) : h
      const turf = choose(['#91c957', '#93cc59', '#a4d25b', '#9ed25c', '#96c957'])
      g.box(x, -1, z, 2, 1 + Math.min(left, right), 2, turf)
      if (left !== right)
        g.face(
          [
            [x - 1, left, z - 1],
            [x + 1, right, z - 1],
            [x + 1, right, z + 1],
            [x - 1, left, z + 1],
          ],
          turf,
        )
      if ((Math.abs(i) === 2 && Math.abs(j) < 3) || (j === -2 && i > 1)) {
        for (let k = 0; k < 4; k++) {
          const bx = j === -2 ? x + random() * 2 - 1 : Math.sign(x) * 3.08
          const bz = j === -2 ? -4.93 : z + random() * 2 - 1
          g.tier(
            bx,
            -0.51,
            bz,
            0.4 + random() * 0.51,
            0.58 + random() * 0.21,
            0.32,
            choose(['#bfb99b', '#b3aca1', '#8c9a8d']),
            6,
          )
        }
      }
      if (j === 0 && x >= -20 && x <= 34) {
        g.surface = 8
        g.face(
          [
            [x - 1, left + 0.02, -1.02],
            [x + 1, right + 0.02, -1.02],
            [x + 1, right + 0.02, 1.02],
            [x - 1, left + 0.02, 1.02],
          ],
          '#efc282',
        )
        g.surface = 1
        if (left === right)
          for (let k = 0; k < 10; k++)
            g.box(
              x + random() * 1.9 - 0.95,
              h + 0.021,
              random() * 1.93 - 0.965,
              0.09 + random() * 0.36,
              0.005,
              0.087,
              choose(['#dea563', '#ffdb95']),
            )
        continue
      }
      if (
        near &&
        z > 0 &&
        ((x <= 12 && z <= 7) || (x <= 20 && z <= 9) || (x > 20 && x <= 36 && z <= 14))
      )
        continue
      const u = x + random() - 0.5,
        v = z + random() - 0.5
      if (z >= 22 && random() < 0.21) {
        const height = 4.5 + random() * 6.4
        g.tier(x, h, z, 13, height, 2.7, '#7792aa', 7)
        g.tier(x, h + 0.7 * height, z, 5.81, height * 0.315, 2.59, '#e9fcff', 7)
      } else if ((z >= 4 || x < -19 || z <= -14) && random() < (compact ? 0.43 : 0.65)) {
        pine(g, u, h, v, (z <= -14 ? 0.2 : 1) * (2.5 + random() * 4.2), random() < 0.35)
      } else if (z >= -4 && z < 11 && left === right) {
        const petal = choose(['#fff5db', '#ffa72d', '#ff7b66', '#ffbac5'])
        for (let k = 0; k < (compact ? 3 : 6); k++) {
          const a = u + random() - 0.5,
            b = v + random() - 0.5
          g.tier(a, h, b, 0.13, 0.11 + 0.19 * random(), 0.023, '#629844', 4)
          if (k < 2) {
            g.tier(a, h + 0.18, b, 0.13, 0.09, 0.21, petal, 6)
            g.box(a, h + 0.27, b, 0.07, 0.05, 0.07, '#ffbf29')
          }
        }
      }
    }
  for (const x of [-5.5, 11.56, 21.25, 36.5]) {
    const y = street(x)
    g.tier(x, y, 1.53, 0.346, 0.36, 0.221, '#7a523a', 8)
    g.tier(x, y + 0.36, 1.53, 0.114, 1.48, 0.086, '#594238', 8)
    g.tier(x, y + 1.84, 1.53, 0.26, 0.105, 0.41, '#794427')
    g.surface = 5
    g.tier(x, y + 1.945, 1.53, 0.283, 0.39, 0.374, '#ffd568')
    g.surface = 1
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        g.box(x + a * 0.159, y + 1.94, 1.53 + b * 0.159, 0.044, 0.402, 0.044, '#5b3a2c')
    g.tier(x, y + 2.335, 1.53, 0.598, 0.21, 0.114, '#66412e', 4)
    g.box(x, y + 2.545, 1.53, 0.093, 0.107, 0.093, '#ffb737')
  }
  bridge(g)
  flag(g)
  return { land: g, wave }
}
