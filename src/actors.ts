import type { Scene } from '@babylonjs/core/scene.js'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import { Geometry, type Point } from './geometry'
import type { Pose } from './story'

export function resident(scene: Scene, role: 'lead' | 'partner' | 'buyer') {
  const lead = role === 'lead',
    buyer = role === 'buyer'
  const coat = lead ? '#f67d24' : buyer ? '#9f489d' : '#3489c6'
  const ribbon = lead ? '#148873' : buyer ? '#a33184' : '#254e88'
  const skin = buyer ? '#ffcb9b' : '#ffbb7f',
    hair = lead ? '#743523' : buyer ? '#532b32' : '#482825'
  const boot = '#633326',
    brass = '#ffc452',
    ink = '#281a2c'
  const root = new TransformNode(role, scene)
  const torso = new Geometry(),
    head = new Geometry()
  torso.tier(0, 0.46, 0, 0.68, 0.68, 0.57, coat, 8, 0.75)
  torso.tier(0, 0.55, 0, 0.707, 0.1, 0.69, boot, 8, 0.75)
  torso.box(0, 0.55, 0.243, 0.13, 0.1, 0.04, brass)
  torso.box(0, 0.68, 0.22, 0.038, 0.36, 0.054, '#ffdfa2')
  for (const side of [-1, 1]) {
    torso.box(side * 0.16, 0.64, 0.185, 0.076, 0.466, 0.07, buyer ? '#f6e2c7' : boot)
    torso.box(side * 0.16, 0.77, 0.229, 0.08, 0.069, 0.027, brass)
  }
  if (buyer) torso.tier(0, 0.41, 0, 0.81, 0.24, 0.69, coat, 9, 0.82)
  if (!lead && !buyer) {
    torso.box(0, 0.61, -0.248, 0.116, 0.46, 0.061, '#ffe4a9')
  }
  torso.tier(0, 1.014, 0, 0.63, 0.13, 0.57, lead ? '#29af9b' : '#fff1d6', 8, 0.86)
  if (lead) {
    torso.box(0, 0.58, -0.364, 0.62, 0.53, 0.32, '#146357')
    torso.box(0, 0.87, -0.37, 0.66, 0.225, 0.36, '#3cb293')
    torso.box(0, 0.645, -0.544, 0.42, 0.17, 0.075, '#36a58a')
    for (const s of [-1, 1]) {
      torso.box(0.2 * s, 0.625, -0.576, 0.068, 0.4, 0.035, boot)
      torso.box(0.2 * s, 0.75, -0.599, 0.084, 0.07, 0.024, brass)
    }
  }
  // Slightly bevelled cheeks, inset eyes and individual locks below the hat.
  head.tier(0, 0, 0, 0.6, 0.09, 0.78, skin, 8, 0.96)
  head.tier(0, 0.09, 0, 0.78, 0.54, 0.79, skin, 8, 0.96)
  head.tier(0, 0.47, 0, 0.845, 0.235, 0.81, hair, 10)
  for (const s of [-1, 1]) {
    head.box(0.37 * s, 0.19, 0, 0.118, 0.168, 0.16, skin)
    head.box(0.154 * s, 0.204, 0.348, 0.075, 0.146, 0.022, ink)
    head.box(0.154 * s - 0.014, 0.301, 0.362, 0.03, 0.039, 0.009, '#ffffff')
    head.box(0.167 * s, 0.4, 0.346, 0.114, 0.034, 0.017, hair)
    head.box(0.222 * s, 0.15, 0.316, 0.083, 0.042, 0.028, '#f08b67')
    head.box(0.342 * s, 0.327, 0.17, 0.093, 0.243, 0.17, hair)
    head.box(0.304 * s, 0.48, -0.221, 0.104, 0.19, 0.17, hair)
    head.box(0.368 * s, buyer ? -0.07 : 0.24, -0.09, 0.12, buyer ? 0.68 : 0.32, 0.37, hair)
    if (buyer) head.box(0.419 * s, 0.132, 0.064, 0.057, 0.11, 0.054, brass)
  }
  if (buyer) {
    head.tier(0, -0.06, -0.427, 0.26, 0.49, 0.409, hair, 8)
    head.tier(0, 0.41, -0.427, 0.425, 0.085, 0.33, ribbon, 8)
  }
  head.box(0, 0.13, -0.293, 0.58, 0.41, 0.17, hair)
  head.box(-0.117, 0.454, 0.34, 0.247, 0.12, 0.05, hair)
  head.box(0, 0.128, 0.351, 0.085, 0.022, 0.02, '#934435')
  for (const [y, w, h, top, color] of [
    [0.556, 1.244, 0.046, 1.27, '#c17932'],
    [0.602, 1.27, 0.058, 1.12, '#ffda74'],
    [0.66, 0.87, 0.245, 0.738, '#f6b545'],
    [0.674, 0.89, 0.115, 0.84, ribbon],
    [0.905, 0.74, 0.037, 0.63, '#ffdb79'],
  ] as const)
    head.tier(0, y, 0, w, h, top, color, 14, 0.95)
  head.box(0.23, 0.69, 0.36, 0.097, 0.091, 0.048, brass)
  const body = torso.build(scene, role + ' coat')
  body.parent = root
  const face = head.build(scene, role + ' head')
  face.parent = body
  face.position.y = 1.103
  const limbs = [-1, 1].map((side) => {
    const sleeve = new Geometry(),
      leg = new Geometry()
    sleeve.tier(0, -0.48, 0, 0.237, 0.51, 0.271, coat, 8, 0.93)
    sleeve.box(0, -0.46, 0, 0.245, 0.082, 0.233, buyer ? '#fff6dc' : '#ffd682')
    sleeve.tier(0, -0.657, 0, 0.185, 0.19, 0.213, skin, 8)
    sleeve.box(-side * 0.087, -0.602, 0.064, 0.062, 0.089, 0.083, skin)
    leg.box(0, -0.425, 0, 0.227, 0.471, 0.23, '#304463')
    leg.box(0, -0.517, 0.049, 0.23, 0.194, 0.355, boot)
    leg.box(0, -0.546, 0.049, 0.244, 0.057, 0.365, '#392336')
    leg.box(0, -0.362, 0, 0.24, 0.075, 0.282, '#a65431')
    const arm = sleeve.build(scene, 'sleeve'),
      foot = leg.build(scene, 'boot')
    arm.parent = body
    foot.parent = root
    arm.position.set(0.371 * side, 1.013, 0)
    foot.position.set(0.137 * side, 0.548, 0)
    return { arm, foot, side }
  })
  const hammer = new Geometry()
  hammer.box(0, -0.06, -0.21, 0.073, 0.08, 0.67, '#ac562d')
  hammer.box(0, -0.163, 0.376, 0.19, 0.319, 0.183, '#47505b')
  hammer.box(0, -0.218, 0.376, 0.217, 0.105, 0.206, '#abb7bd')
  const tool = buyer ? null : hammer.build(scene, 'mallet')
  if (tool) {
    tool.parent = limbs[1]!.arm
    tool.position.y = -0.546
  }
  const shadow = new Geometry()
  shadow.tier(0.09, 0.003, 0.025, 1.02, 0, 1.02, '#996439', 10, 0.7)
  shadow.tier(0, 0.004, 0, 0.69, 0, 0.69, '#694335', 10, 0.73)
  shadow.build(scene, 'contact').parent = root
  return {
    root,
    pose(p: Pose, t: number, reach: number, work = false, wave = false, nod = 0) {
      tool?.setEnabled(work)
      const swing = Math.sin(p.phase)
      root.position.set(p.x, p.y, p.z)
      root.rotation.y = p.bearing
      body.position.y = 0.012 * Math.sin(t * 3) + Math.abs(swing) * 0.063
      body.rotation.x = work ? 0.14 + 0.115 * Math.sin(t * 8) : 0
      face.rotation.x = 0.05 * Math.sin(t * 1.9) + nod * 0.34
      face.rotation.y = 0.1 * Math.sin(t * 1.55)
      for (const { arm, foot, side } of limbs) {
        foot.rotation.x = side * swing * 0.65
        arm.rotation.x = -side * swing * 0.52 * (1 - reach) - 1.28 * reach
        arm.rotation.z = side * 0.09
        if (work)
          arm.rotation.x =
            side === 1 ? -1.55 + 0.88 * Math.sin(t * 8) : -0.49 - 0.28 * Math.cos(t * 8)
        if (wave && side === 1) arm.rotation.z = 2.46 + 0.27 * Math.sin(10 * t)
      }
    },
  }
}

export function timber(scene: Scene) {
  const g = new Geometry()
  for (let k = 0; k < 3; k++) {
    const y = k * 0.148
    g.box(0, y, 0, 1.26, 0.141, 0.4, k === 1 ? '#c17032' : '#e9913e')
    for (const s of [-1, 1]) g.box(s * 0.63, y, 0, 0.01, 0.14, 0.395, '#ffd17b')
  }
  for (const s of [-1, 1]) g.box(s * 0.268, -0.013, 0, 0.07, 0.47, 0.423, '#663428')
  return g.build(scene, 'delivery')
}

export function grip(p: Pose): Point {
  return [p.x + 0.61 * Math.sin(p.bearing), p.y + 0.89, p.z + 0.61 * Math.cos(p.bearing)]
}
export function handoff(from: Pose, to: Pose, f: number): Point {
  const a = grip(from),
    b = grip(to)
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f + 0.08 * Math.sin(Math.PI * f),
    a[2] + (b[2] - a[2]) * f,
  ]
}
