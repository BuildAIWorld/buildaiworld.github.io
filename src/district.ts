import type { Scene } from '@babylonjs/core/scene.js'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import type { Course } from './architecture'
import { Geometry } from './geometry'
import { plots, street, ease, type Shot } from './story'

export function district(scene: Scene) {
  const courses: {
    mesh: Mesh
    base: number
    detail: boolean
    at: number
    duration: number
    door: boolean
  }[] = []
  const outlines: Mesh[] = []
  const stages = [
    { when: 0, load: () => import('./cabin') },
    { when: 7, load: () => import('./house') },
    { when: 35, load: () => import('./estate') },
  ]
  let next = 0,
    loading = false,
    failed = false,
    finished = 0
  let pending: Generator<Course> | undefined
  function prepare(t: number) {
    if (loading || failed || next >= stages.length) return
    const stage = stages[next]!
    if (!pending) {
      if (t < stage.when) return
      loading = true
      stage
        .load()
        .then((module) => {
          if (!scene.isDisposed) pending = module.build()
        })
        .catch(() => {
          failed = true
        })
        .finally(() => {
          loading = false
        })
      return
    }
    // Never allocate more than one course per frame. Commit the whole plot at once.
    const layer = pending.next()
    const plot = plots[next]!
    if (!layer.done) {
      const { g, at, duration, base = 0, detail = false, door = false } = layer.value
      const mesh = g.build(scene, 'plot ' + plot.price)
      mesh.position.set(door ? plot.x - 0.95 : plot.x, street(plot.x), door ? 8 : 0)
      mesh.setEnabled(false)
      courses.push({ mesh, at, duration, base, detail, door })
    } else {
      pending = undefined
      const [left, right, back] = plot.bounds
      const border = new Geometry()
      border.surface = 10
      for (const x of [left, right])
        border.box(x, 0.032, (back + 1) / 2, 0.085, 0.064, back - 1, '#ffd75c')
      for (const z of [1, back]) border.box(plot.x, 0.032, z, right - left, 0.064, 0.085, '#ffd75c')
      const edge = border.build(scene, 'property line')
      edge.setEnabled(false)
      outlines.push(edge)
      const sign = new Geometry()
      sign.box(plot.sign, 0.021, 1.124, 0.12, 1.574, 0.118, '#925128')
      sign.box(plot.sign, 1.496, 1.124, 0.198, 0.12, 0.2, '#ffd67b')
      const mesh = sign.build(scene, 'post')
      mesh.setEnabled(false)
      mesh.position.set(0, street(plot.sign), 0)
      courses.push({
        mesh,
        at: plot.list - 0.55,
        duration: 0.55,
        base: 0,
        detail: false,
        door: false,
      })
      finished = courses.length
      next++
    }
  }
  function draw(shot: Shot, distance: number) {
    for (const [i, edge] of outlines.entries()) {
      const plot = plots[i]!
      const t = shot.t
      const reveal =
        ease(t, plot.list - 0.45, plot.list) - ease(t, plot.list + 1.1, plot.list + 1.93)
      const inspect = i === 2 ? ease(t, 78, 79) - ease(t, 82, 83) : 0
      const level = reveal + inspect
      edge.setEnabled(level > 0)
      edge.position.y = street(plot.x) + 0.16 * level - 0.06
      edge.scaling.y = level
    }
    for (let i = 0; i < finished; i++) {
      const { mesh, at, duration, base, detail, door } = courses[i]!
      const progress = ease(shot.t, at, at + duration)
      mesh.setEnabled(progress > 0 && (!detail || distance < 58))
      mesh.scaling.y = Math.max(0.001, progress)
      const level = street(mesh.position.x)
      mesh.position.y = level + (door ? 0.8 : base * (1 - progress))
      if (door) mesh.rotation.y = -shot.open * 1.43
    }
  }
  return {
    prepare,
    draw,
    get count() {
      return next
    },
    get failed() {
      return failed
    },
  }
}
