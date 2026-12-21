import { Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import type { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js'
import type { timeline } from './story'
import { radius } from './planet'

// seconds, framing centre, pitch, azimuth, framed height and minimum width.
// Ease into the close-ups but continue drifting while the builders work.
type Key = [number, number, number, number, number, number, number, number]
const frames: Key[] = [
  [0, -7, 0.5, 0, 0.85, -0.33, 15, 21],
  [5, -4.3, 0.84, 0, 0.41, 0.27, 5.9, 11],
  [8, -1, 0.95, 0, 0.21, 0.51, 3.57, 6.3],
  [12.9, 5.5, 1.14, 0, 0.19, 0.24, 3.04, 4.82],
  [15.3, 5.74, 1.1, 0, 0.15, -0.12, 2.95, 4.2],
  [18, 7.85, 1.24, 3.35, 0.46, -0.61, 6.18, 9.1],
  [24, 8, 2.24, 3.82, 0.34, -0.34, 7.49, 9.67],
  [29.9, 8.37, 1.86, 3.54, 0.287, 0.285, 6.83, 8.9],
  [32.45, 11.94, 1.87, 2.29, 0.34, 0.74, 6.7, 10.32],
  [36, 15.71, 2.08, 3.33, 0.43, 0.66, 8.77, 13.5],
  [42, 16, 3.34, 4.22, 0.29, 0.36, 10.12, 12.5],
  [47.5, 16.38, 3.17, 4.09, 0.247, -0.21, 9.56, 11.98],
  [51.4, 21.2, 2.94, 1.22, 0.32, 0.85, 7.74, 13.55],
  [55.3, 28.08, 3.1, 6.4, 0.53, 0.41, 11.85, 21],
  [62, 29, 5, 7.88, 0.23, -0.33, 13.76, 22],
  [68.8, 29, 4.87, 6.69, 0.45, 0.36, 14.96, 20.95],
  [73.4, 18.2, 3.3, 5.32, 0.55, -0.52, 21.8, 42],
  [78, 25, 3, 4.55, 0.37, -0.55, 10.46, 17.6],
  [80, 28.3, 3.13, 4.1, 0.335, -0.11, 9.38, 15],
  [82, 30.08, 3.5, 3.46, 0.442, 0.317, 7.95, 10.88],
  [85.7, 29.37, 2.6, 0.61, 0.13, 0.08, 3.57, 6.33],
  [89.55, 29.24, 2.59, 0.49, 0.112, -0.096, 3.21, 5.69],
  [92.21, 29.28, 2.99, 1.14, 0.28, -0.19, 5.93, 8.77],
  [96.4, 29, 4.2, 7.89, 0.19, 0.325, 7.58, 10.9],
  [100.25, 29, 4.87, 6.86, 0.36, -0.25, 14.36, 21.45],
  [104.4, 16, 3.64, 3.88, 0.28, 0.47, 9.34, 13],
  [109.3, 5.75, 1.91, 2.69, 0.19, -0.63, 6.76, 10.11],
  [112, 3.22, 1.654, 1.08, 0.248, -0.71, 6.48, 8.12],
  [117.3, 15.5, 3.6, 4.28, 0.49, -0.663, 23.38, 45],
  [120, 16.7, 3.6, 5.14, 0.56, -0.59, 25.89, 48],
]

function sample(t: number) {
  const i = frames.findIndex((k) => k[0] > t)
  const a = frames[i - 1]!,
    b = frames[i]!
  const before = frames[i - 2] ?? a,
    after = frames[i + 1] ?? b
  const dt = b[0] - a[0],
    u = (t - a[0]) / dt
  function channel(j: number) {
    const x = a[j]!,
      y = b[j]!
    const m = (((y - before[j]!) * dt) / (b[0] - before[0])) * 0.63
    const n = (((after[j]! - x) * dt) / (after[0] - a[0])) * 0.63
    return x + (y - x) * u * u * (3 - 2 * u) + u * (1 - u) * (m * (1 - u) - n * u)
  }
  return {
    x: channel(1),
    y: channel(2),
    z: channel(3),
    pitch: channel(4),
    angle: channel(5),
    height: channel(6),
    width: channel(7),
  }
}

export function director(camera: FreeCamera) {
  // On short portrait screens the framing offset takes the lens past vertical.
  // Keep screen up aligned with the camera instead of flipping around world Y.
  camera.updateUpVectorFromRotation = true
  let aspect = 1,
    offset = 0,
    room = 1
  function resize() {
    aspect = innerWidth / innerHeight
    const top = document.querySelector('header')!.getBoundingClientRect().bottom
    const bottom = document.querySelector('main')!.getBoundingClientRect().top
    offset = (0.5 - (top + bottom) / 2 / innerHeight) * 2 * Math.tan(camera.fov / 2)
    room = Math.max(0.18, (bottom - top) / innerHeight)
  }
  function frame({ shot, approach, overhead }: ReturnType<typeof timeline>) {
    const f = sample(shot.t)
    const pivot = radius * approach
    const target = new Vector3(f.x * (1 - 0.8 * overhead), f.y * (1 - overhead) - pivot, f.z)
    const pitch = f.pitch + overhead * (0.59 - 0.25 * approach)
    const angle = f.angle * (1 - overhead) + approach * 0.28
    const ground =
      Math.max((f.height + 6 * overhead) / room, (f.width + 6 * overhead) / aspect) / 0.79
    const orbitHeight =
      radius * (Math.hypot(1, 1 / (Math.tan(camera.fov / 2) * Math.min(room, aspect) * 0.76)) - 1)
    const distance = ground * Math.pow(orbitHeight / ground, approach) + pivot
    const horizontal = distance * Math.cos(pitch)
    camera.position.set(
      target.x + horizontal * Math.sin(angle),
      target.y + distance * Math.sin(pitch),
      target.z - horizontal * Math.cos(angle),
    )
    camera.setTarget(target)
    camera.rotation.x += Math.atan(offset)
    return distance
  }
  return { resize, frame }
}
