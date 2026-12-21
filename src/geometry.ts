import type { Scene } from '@babylonjs/core/scene.js'
import { Color3 } from '@babylonjs/core/Maths/math.color.js'
import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js'
import { daylight } from './light'

export type Point = [number, number, number]
// Flat faces are batched into a single mesh, with baked lighting for the preview.
export class Geometry {
  surface = 1
  positions: number[] = []
  colors: number[] = []
  indices: number[] = []
  face(points: Point[], hex: string, light = 1) {
    const start = this.positions.length / 3,
      c = Color3.FromHexString(hex)
    for (const point of points) {
      this.positions.push(...point)
      this.colors.push(c.r * light, c.g * light, c.b * light, this.surface)
    }
    for (let i = 2; i < points.length; i++) this.indices.push(start, start + i - 1, start + i)
  }
  // Stack polygon rings. Square rings are aligned to the land grid.
  tier(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    top: number,
    color: string,
    n = 4,
    aspect = 1,
  ) {
    const ring = (size: number, dy: number): Point[] =>
      Array.from({ length: n }, (_, i) => {
        const angle = ((i + 0.5) * Math.PI * 2) / n,
          r = size / (n === 4 ? Math.SQRT2 : 2)
        return [x + Math.cos(angle) * r, y + dy, z + Math.sin(angle) * r * aspect]
      })
    const bottom = ring(w, 0),
      cap = ring(top, h)
    if (top) this.face(cap, color)
    if (h > 0)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n
        this.face(
          [bottom[i]!, cap[i]!, cap[j]!, bottom[j]!],
          color,
          0.805 - 0.16 * Math.cos((2 * Math.PI * j) / n) - 0.095 * Math.sin((2 * Math.PI * j) / n),
        )
      }
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    this.tier(x, y, z, w, h, w, color, 4, d / w)
  }
  // A rectangular timber with its ends on two arbitrary points.
  beam(a: Point, b: Point, w: number, h: number, hex: string) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2]
    const length = Math.hypot(dx, dy, dz)
    const l = Math.hypot(dx, dz)
    const u = l ? dz / l : 1,
      v = l ? -dx / l : 0
    const ring = (q: Point) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map((pair) => {
        const r = (pair[0]! * w) / 2,
          s = (pair[1]! * h) / 2
        return [
          q[0] + u * r + (dy * v * s) / length,
          q[1] + (l * s) / length,
          q[2] + v * r - (dy * u * s) / length,
        ] as Point
      })
    const lo = ring(a),
      hi = ring(b)
    this.face(lo, hex, 0.88)
    this.face(hi, hex, 0.96)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      this.face([lo[i]!, lo[j]!, hi[j]!, hi[i]!], hex, [0.6, 0.81, 1, 0.91][i])
    }
  }
  build(scene: Scene, name: string) {
    const mesh = new Mesh(name, scene)
    const data = new VertexData()
    data.positions = this.positions
    data.colors = this.colors
    data.indices = this.indices
    data.applyToMesh(mesh)
    mesh.material = daylight(scene)
    mesh.isPickable = false
    return mesh
  }
}
