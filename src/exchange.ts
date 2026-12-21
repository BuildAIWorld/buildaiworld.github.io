import type { Scene } from '@babylonjs/core/scene.js'
import { Geometry } from './geometry'
import { ease, type Shot, type Pose } from './story'
import { resident, handoff } from './actors'

export function exchange(scene: Scene) {
  const buyer = resident(scene, 'buyer')
  const key = new Geometry(),
    bag = new Geometry()
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      b = a + Math.PI / 6
    key.beam(
      [0.143 * Math.cos(a), 0.143 * Math.sin(a), 0],
      [0.143 * Math.cos(b), 0.143 * Math.sin(b), 0],
      0.074,
      0.074,
      '#ffda42',
    )
  }
  key.box(0.327, -0.034, 0, 0.411, 0.071, 0.078, '#ffbd18')
  for (const x of [0.37, 0.495]) key.box(x, -0.142, 0, 0.061, 0.154, 0.081, '#ffcd39')
  bag.tier(0, -0.38, 0, 0.292, 0.16, 0.49, '#db8214', 9)
  bag.tier(0, -0.22, 0, 0.49, 0.26, 0.165, '#ffc12a', 9)
  bag.tier(0, 0.035, 0, 0.21, 0.057, 0.21, '#863c24', 9)
  bag.tier(0, 0.09, 0, 0.153, 0.121, 0.34, '#ffd043', 9)
  bag.box(0, -0.277, -0.234, 0.114, 0.133, 0.023, '#fff09d')
  const money = bag.build(scene, 'payment'),
    token = key.build(scene, 'estate key')
  return (s: Shot, p: Pose, owner: Pose) => {
    const { t, transfer } = s
    buyer.root.setEnabled(t >= 61 && t < 97)
    const reach = ease(t, 84, 85.6) - ease(t, 89.8, 90.8)
    const nod = Math.sin(Math.PI * ease(t, 84, 85))
    buyer.pose(p, t, reach, false, t > 77 && t < 78.4, nod)
    const [x, y, z] = handoff(owner, p, transfer)
    const [u, v, w] = handoff(p, owner, transfer)
    const extend = ease(t, 85.5, 87.84) - ease(t, 88.16, 90.43)
    const span = (1 - extend) * 0.325 * (1 - 2 * transfer)
    token.position.set(x - 0.215 - span, y + 0.17, z - 0.311)
    token.rotation.z = 0.74 - 0.64 * extend - 0.35 * transfer
    money.position.set(u + span, v - 0.071, w - 0.43)
    token.scaling.setAll(ease(t, 84.4, 85.55) * (1 - ease(t, 89.9, 90.62)))
    money.scaling.setAll(ease(t, 84.4, 85.55) * (1 - ease(t, 89.9, 90.62)))
    token.setEnabled(t >= 84 && t <= 95.55)
    if (t >= 90.65) {
      token.position.set(p.x - 0.17, p.y + 0.824, p.z + 0.43)
      token.scaling.setAll(0.73 * ease(t, 90.65, 91.27) * (1 - ease(t, 94.85, 95.53)))
    }
    money.setEnabled(t >= 84 && t < 90.61)
  }
}
