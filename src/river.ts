import { Engine } from '@babylonjs/core/Engines/engine.js'
import { Scene } from '@babylonjs/core/scene.js'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js'
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js'
import { ease, timeline, cast } from './story'
import { flattenAt, orbit } from './planet'
import { daylight, shadows } from './light'
import { district } from './district'
import { landscape } from './landscape'
import { director } from './camera'
import { resident, timber, handoff } from './actors'
import type { Locale } from './i18n'
import type { Project } from './lettering'

function compose(scene: Scene, intro: boolean, overlay: HTMLCanvasElement) {
  const camera = new FreeCamera('river', Vector3.Zero(), scene)
  camera.minZ = 0.42
  camera.fov = 0.76
  const lens = director(camera)
  const sun = daylight(scene)
  const shade = shadows(scene)
  const { land, wave } = landscape(innerWidth < 740)
  const terrain = land.build(scene, 'valley')
  const stream = wave.build(scene, 'current')
  const lead = resident(scene, 'lead'),
    partner = resident(scene, 'partner')
  const bundle = timber(scene)
  const street = district(scene)
  const ctx = overlay.getContext('2d')!
  let globe = intro ? orbit(scene) : undefined
  let prepared = false
  let exchange: ReturnType<typeof import('./exchange').exchange> | undefined
  let lettering: typeof import('./lettering').lettering | undefined
  let evening: typeof import('./showers').evening | undefined
  let requestingSigns = false,
    requestingTrade = false,
    requestingRain = false
  let interrupted = false
  function prepare(t: number) {
    street.prepare(t)
    if (!requestingSigns && t > 1) {
      requestingSigns = true
      import('./lettering')
        .then((m) => {
          lettering = m.lettering
        })
        .catch(() => {
          interrupted = true
        })
    }
    if (!requestingTrade && t > 47) {
      requestingTrade = true
      import('./exchange')
        .then((m) => {
          if (!scene.isDisposed) {
            exchange = m.exchange(scene)
          }
        })
        .catch(() => {
          interrupted = true
        })
    }
    if (!requestingRain && t > 71) {
      requestingRain = true
      import('./showers')
        .then((m) => {
          evening = m.evening
        })
        .catch(() => {
          interrupted = true
        })
    }
  }
  const project: Project = (x, y, z) => {
    const m = scene.getTransformMatrix().m
    const depth = x * m[3]! + y * m[7]! + z * m[11]! + m[15]!
    if (depth <= 0) return [-100, -100, -1]
    return [
      innerWidth * 0.5 * (1 + (x * m[0]! + y * m[4]! + z * m[8]! + m[12]!) / depth),
      innerHeight * 0.5 * (1 - (x * m[1]! + y * m[5]! + z * m[9]! + m[13]!) / depth),
      innerHeight / (2 * depth * Math.tan(camera.fov / 2)),
    ]
  }
  function render(seconds: number, locale: Locale) {
    const state = timeline(seconds, intro)
    const { shot } = state
    const { t, dusk, night, rain, veil } = shot
    const distance = lens.frame(state)
    const poses = cast(t)
    const meeting = ease(t, 14, 15.4)
    const work =
      (t > 18.86 && t < 22.97) ||
      (t > 25.67 && t < 27.76) ||
      (t > 35.6 && t < 39.99) ||
      (t > 43 && t < 45.64) ||
      (t > 55.2 && t < 59) ||
      (t > 62.5 && t < 67)
    const trading = ease(t, 84, 85.6) - ease(t, 89.8, 90.8)
    lead.pose(
      poses.lead,
      t,
      1 - ease(t, 15, 16) + trading,
      work,
      t > 77 && t < 78.5,
      Math.sin(Math.PI * ease(t, 85, 86)),
    )
    partner.pose(
      poses.partner,
      t,
      ease(t, 13, 14.5) - ease(t, 17, 18.1),
      work && (t < 20.9 || t > 24),
      t > 10 && t < 12.8,
    )
    const [x, y, z] = handoff(poses.lead, poses.partner, meeting)
    bundle.position.set(x, y - 0.18 - 0.61 * ease(t, 17, 18), z)
    bundle.rotation.y = poses.lead.bearing * (1 - meeting) + poses.partner.bearing * meeting
    bundle.scaling.setAll(1 - ease(t, 17.64, 18.83))
    bundle.setEnabled(t < 18.83)
    exchange?.(shot, poses.buyer, poses.lead)
    stream.position.z = -0.071 * Math.sin(t * 1.56)
    street.draw(shot, distance)
    const horizon = Color3.Lerp(new Color3(0.67, 0.892, 0.985), new Color3(1, 0.61, 0.4), dusk)
    const sky = Color3.Lerp(horizon, new Color3(0.115, 0.204, 0.36), night)
    scene.clearColor = Color4.FromColor3(Color3.Lerp(sky, new Color3(0.045, 0.095, 0.17), veil), 1)
    sun
      .setFloat('clock', t)
      .setFloat('dusk', dusk)
      .setFloat('night', night)
      .setFloat('rain', rain)
      .setFloat('wind', shot.wind)
      .setFloat('veil', veil)
      .setColor3('horizon', sky)
      .setVector3('eye', camera.position)
      .setFloat('farStart', distance + 3.7)
    if (globe) {
      // Start work after the first visible globe frame, with the same vertex
      // attributes the real terrain will use in both render passes.
      if (!prepared && seconds > 0) prepared = shade.ready(terrain)
      if (seconds >= flattenAt && prepared) {
        globe.dispose()
        globe = undefined
      } else {
        scene.clearColor.scaleInPlace(ease(seconds, 3.7, 5.1))
        globe.update(seconds)
      }
    }
    if (!globe) shade.draw(intro ? ease(seconds, flattenAt, flattenAt + 0.5) : 1)
    scene.render()
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    if (t > 86) evening?.(ctx, project, shot)
    if (t > 27) lettering?.(ctx, project, shot, locale, street.count)
  }
  return {
    render,
    resize() {
      lens.resize()
      const ratio = Math.min(1.6, devicePixelRatio)
      overlay.width = innerWidth * ratio
      overlay.height = innerHeight * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    },
    skipIntro() {
      globe?.dispose()
      globe = undefined
      intro = false
    },
    advance(time: number, step: number) {
      // Keep drawing the flattened projection on a slow GPU until both passes are ready.
      if (globe && time >= flattenAt) return time
      const t = timeline(time, intro).shot.t
      prepare(t)
      // Hold the last complete scene if a later chapter isn't ready.
      const blocked =
        (street.count < 1 && t >= 16.7) ||
        (street.count < 2 && t >= 30) ||
        (street.count < 3 && t >= 48) ||
        (!lettering && t >= 27) ||
        (!exchange && t >= 61)
      if (blocked) {
        if (street.failed || interrupted) return intro ? 4.5 : 0
        return time
      }
      return time + step
    },
  }
}
export function start(
  canvas: HTMLCanvasElement,
  ready: () => void,
  fail: () => void,
  intro: boolean,
  overlay: HTMLCanvasElement,
  language: () => Locale,
) {
  const engine = new Engine(canvas, true, {
    alpha: true,
    stencil: false,
    doNotHandleContextLost: true,
  })
  try {
    const scene = new Scene(engine)
    const world = compose(scene, intro, overlay)
    let elapsed = 0,
      last = 0,
      paused = false,
      started = false,
      disposed = false
    function draw() {
      try {
        world.render(elapsed, language())

        if (!started && scene.isReady()) {
          started = true
          canvas.style.opacity = '1'
          ready()
        }
      } catch (error) {
        console.warn(error)
        fail()
      }
    }
    function tick() {
      const now = performance.now()
      if (last && started) elapsed = world.advance(elapsed, Math.min(0.1, (now - last) / 1000))
      last = now
      draw()
    }
    function sync() {
      last = 0
      engine.stopRenderLoop(tick)
      if (!document.hidden && !paused) engine.runRenderLoop(tick)
    }
    function resize() {
      engine.setHardwareScalingLevel(
        Math.max(
          1 / Math.min(devicePixelRatio, 1.5),
          Math.sqrt((innerWidth * innerHeight) / 1500000),
        ),
      )
      engine.resize()
      world.resize()
      if (paused) draw()
    }
    resize()
    const layout = new ResizeObserver(() => {
      world.resize()
      if (paused) draw()
    })
    layout.observe(document.querySelector('main')!)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', sync)
    sync()
    return {
      skipIntro() {
        if (started || !intro) return
        world.skipIntro()
      },
      refresh() {
        if (paused) draw()
      },
      pause(value: boolean) {
        paused = value
        sync()
      },
      dispose() {
        if (disposed) return
        disposed = true
        layout.disconnect()
        window.removeEventListener('resize', resize)
        document.removeEventListener('visibilitychange', sync)
        engine.stopRenderLoop()
        scene.dispose()
        engine.dispose()
      },
    }
  } catch (error) {
    engine.dispose()
    throw error
  }
}
