import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial.js'
import type { Scene } from '@babylonjs/core/scene.js'
import { archipelago, cirrus } from '@myaiworld/assets/gateway'
import { Geometry } from './geometry'
import { ease } from './story'

export const radius = 31
export const flattenAt = 5.6

// The bridge is the tangent point. Arc length, rather than the projected
// chord, is measured in valley units, so props stay on their own plots.
const vertexSource = `
  precision highp float;
  attribute vec3 position;
  attribute vec4 color;
  uniform mat4 world;
  uniform mat4 viewProjection;
  uniform float curve;
  uniform vec3 eye;
  varying vec3 tint;
  void main() {
    vec3 p = (world * vec4(position, 1.)).xyz;
    float arc = length(p.xz);
    float angle = min(arc * curve / ${radius.toFixed(1)}, 3.0);
    vec2 dir = p.xz / max(.0001, arc);
    vec3 up = vec3(dir.x * sin(angle), cos(angle), dir.y * sin(angle));
    float chord = arc * sin(angle) / max(.00001, angle);
    if (angle < .00001) chord = arc;
    vec3 bent = vec3(dir.x * chord, -chord * tan(angle * .5), dir.y * chord) + up*p.y;
    float sun = dot(up, normalize(vec3(-.55,.92,.33)));
    float edge = pow(1.-clamp(dot(normalize(eye-bent),up),0.,1.), 4.);
    vec3 day = color.rgb * (.55 + .65 * max(sun,0.));
    vec3 night = color.rgb * vec3(.15,.26,.48);
    vec3 lit = mix(night,day,smoothstep(-.62,.1,sun));
    tint = mix(color.rgb,lit + vec3(.20,.67,.82) * edge,curve);
    gl_Position = viewProjection * vec4(bent,1.);
  }
`
const fragmentSource = `
  precision highp float;
  varying vec3 tint;
  void main() { gl_FragColor = vec4(tint, 1.); }
`

export function orbit(scene: Scene) {
  const original = scene.meshes.map((mesh) => ({ mesh, material: mesh.material }))
  const shell = new Geometry()
  archipelago(shell)
  const islands = shell.build(scene, 'offshore')
  const air = new Geometry()
  cirrus(air)
  const clouds = air.build(scene, 'high clouds')
  const shader = new ShaderMaterial(
    'globe',
    scene,
    { vertexSource, fragmentSource },
    {
      attributes: ['position', 'color'],
      uniforms: ['world', 'viewProjection', 'curve', 'eye'],
    },
  )
  shader.backFaceCulling = false
  for (const mesh of scene.meshes) {
    mesh.alwaysSelectAsActiveMesh = true
    mesh.material = shader
  }
  return {
    update(seconds: number) {
      shader.setFloat('curve', 1 - ease(seconds, 2.8, flattenAt))
      shader.setVector3('eye', scene.activeCamera!.position)
      clouds.position.x = Math.sin(seconds * 0.6) * 1.45
      clouds.scaling.x = 1 + ease(seconds, 2, 4) * 0.56
      clouds.scaling.z = 1 + ease(seconds, 2, 4) * 0.54
      clouds.position.y = -10 * ease(seconds, 3.65, 4.7)
      islands.position.y = -6 * ease(seconds, 3.9, 5.4)
    },
    dispose() {
      for (const { mesh, material } of original) {
        mesh.material = material
        mesh.alwaysSelectAsActiveMesh = false
      }
      islands.dispose()
      clouds.dispose()
      shader.dispose(true)
    },
  }
}
