export function ramp(time: number, from: number, to: number) {
  return Math.max(0, Math.min(1, (time - from) / (to - from)))
}
export function ease(time: number, from: number, to: number) {
  const u = ramp(time, from, to)
  return u * u * (3 - 2 * u)
}

export const plots = [
  { x: 8, price: 100, start: 17, list: 28, bounds: [5, 11, 7.5], sign: 10.4 },
  { x: 16, price: 300, start: 35, list: 46, bounds: [12, 20, 9], sign: 19 },
  { x: 29, price: 900, start: 54, list: 69, bounds: [21.5, 36.5, 13.5], sign: 31.18 },
] as const

export function street(x: number) {
  return 0.55 * ramp(x, 11, 12) + 0.9 * ramp(x, 20, 21)
}

export function story(seconds: number) {
  const t = seconds % 120
  const sold = t >= 88
  return {
    t,
    sold,
    transfer: ease(t, 86.8, 89.2),
    open: ease(t, 94.6, 95.4) - ease(t, 96.7, 97.6),
    lamp: ease(t, 96, 97),
    dusk: ease(t, 81, 96) - ease(t, 98, 105),
    night: ease(t, 95, 105),
    rain: ease(t, 102, 109) - ease(t, 116, 120),
    wind: 0.2 + 0.8 * ease(t, 98, 104) - 0.6 * ease(t, 110, 120),
    veil: Math.max(1 - ease(t, 0, 1.3), ease(t, 117, 119.9)),
  }
}
export type Shot = ReturnType<typeof story>

export function timeline(elapsed: number, intro: boolean) {
  const seconds = intro ? Math.max(0, elapsed - 4.5) : elapsed
  const shot = story(seconds)
  if (seconds < 117) shot.veil = 0
  return {
    shot,
    approach: intro ? 1 - ease(elapsed, 0.8, 5.9) : 0,
    overhead: intro ? 1 - ease(elapsed, 4.4, 7.8) : 0,
  }
}

// Each leg starts and ends at rest. Phase counts full strides, including turns.
type Leg = [start: number, end: number, x: number, z: number, turn?: number]
function walk(t: number, x: number, z: number, bearing: number, legs: Leg[]) {
  let phase = 0
  for (const [start, end, to, depth, turn] of legs) {
    const angle = turn ?? Math.atan2(to - x, depth - z)
    const diff = angle - bearing
    bearing += Math.atan2(Math.sin(diff), Math.cos(diff)) * ease(t, start - 0.54, start + 0.16)
    if (t < start) break
    const d = Math.hypot(to - x, depth - z)
    const u = ramp(t, start, end)
    const q = u < 0.12 ? (u * u) / 0.24 : u > 0.88 ? 0.88 - ((1 - u) * (1 - u)) / 0.24 : u - 0.06
    const f = q / 0.88
    phase += Math.round(d / 0.99) * f * 2 * Math.PI
    x += (to - x) * f
    z += (depth - z) * f
  }
  return { x, z, y: street(x) + 0.038, bearing, phase }
}
export function cast(t: number) {
  const right = Math.PI / 2
  const lead = walk(t, -12, 0, right, [
    [0, 13, 5, 0],
    [16.1, 18.4, 7, 0.4],
    [18.65, 19, 7, 0.4, 0.34],
    [23, 25.3, 9.25, 0.53],
    [25.5, 26, 9.25, 0.53, -0.3],
    [30, 34.7, 14.4, 0.4],
    [35, 35.4, 14.4, 0.4, 0.25],
    [40, 42.5, 17.45, 0.42],
    [42.7, 43, 17.45, 0.42, -0.35],
    [48, 54, 26.4, 0.4],
    [54.2, 54.5, 26.4, 0.4, 0.25],
    [59, 62, 30.4, 0.4],
    [62.2, 62.5, 30.4, 0.4, -0.1],
    [67, 69, 28.25, 0.4],
    [69.2, 69.5, 28.25, 0.4, 0.28],
    [75.5, 76.3, 28.25, 0.4, -right],
    [81.4, 82, 28.25, 0.4, right + 0.23],
    [91, 91.4, 28.25, 0.4, 0.1],
    [96, 103, 16, 0.25],
    [103.5, 105, 16, 2.84],
    [105.5, 106, 16, 2.84, Math.PI],
  ])
  const partner = walk(t, 8, 0, -right, [
    [10, 12.6, 6.42, 0],
    [15.9, 18, 9, 0],
    [18.3, 19, 9, 0, -0.15],
    [20.4, 21.3, 9, -0.9],
    [21.6, 24, 6.05, -0.9],
    [24.15, 24.75, 6.05, -0.9, 0.24],
    [30.8, 35.9, 16, -0.91],
    [36, 36.5, 16, -0.91, 0],
    [40.2, 42.8, 14, -0.91],
    [43, 43.5, 14, -0.91, 0.42],
    [48.6, 55.9, 24, -0.38],
    [56, 57, 24, -0.38, 0.4],
    [60, 64, 27, -0.38],
    [64.2, 65, 27, -0.38, 0.15],
    [68, 69.6, 27, 0.65],
    [70, 81, 8, 0.65],
    [81.5, 84, 8, 2.16],
    [84.2, 85, 8, 2.16, Math.PI],
  ])
  const buyer = walk(t, -5, -0.42, right, [
    [62, 78.8, 26, -0.82],
    [78.8, 80.87, 29.75, -0.9],
    [81, 82, 29.75, 0.4, 0.35],
    [83.3, 84, 29.75, 0.4, -right - 0.24],
    [90.5, 91, 29.75, 0.4, 0],
    [91.1, 94.8, 29, 7.4],
    [95.3, 97, 29, 10.68],
  ])
  if (t > 103) lead.y += 0.55 * ease(lead.z, 1.45, 2.51)
  if (t > 81) partner.y += 0.49 * ease(partner.z, 0.96, 1.95)
  buyer.y += 0.06 * ease(buyer.z, 1, 1.35) + 0.71 * ease(buyer.z, 6.29, 7.77)
  return { lead, partner, buyer }
}
export type Pose = ReturnType<typeof cast>['lead']
