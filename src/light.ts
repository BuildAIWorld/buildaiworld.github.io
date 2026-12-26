import { waterLight } from '@myaiworld/assets/gateway'
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial.js'
import { RenderTargetTexture } from '@babylonjs/core/Materials/Textures/renderTargetTexture.js'
import { Color4 } from '@babylonjs/core/Maths/math.color.js'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import type { Scene } from '@babylonjs/core/scene.js'

// All valley meshes have the same vertex layout. Keep the two effects on
// their materials so changing a mesh's projection cannot evict either one.
const storeEffectOnSubMeshes = false

// Parallel light over the riverside. Store the height of the first surface
// facing the sun in two 8-bit channels, also on devices without float targets.
const sunSpace = `
vec2 shadowUV(vec3 p){
  return (p.xz+vec2(.64,.53)*p.y-vec2(14.,4.))/vec2(57.,32.)+.5;
}`
export function shadows(scene: Scene) {
  const size = innerWidth < 740 ? 896 : 1536
  const map = new RenderTargetTexture('sun depth', { width: size, height: size * 0.625 }, scene, {
    samplingMode: 1,
    generateMipMaps: false,
  })
  map.clearColor = new Color4(0, 0, 0, 0)
  const caster = new ShaderMaterial(
    'casters',
    scene,
    {
      vertexSource: `
  precision highp float;
  attribute vec3 position;
  uniform mat4 world;
  varying float h;
  ${sunSpace}
  void main(){
    vec3 p=(world*vec4(position,1.)).xyz;
    h=(p.y+2.)/32.;
    gl_Position=vec4(shadowUV(p)*2.-1.,1.-h*2.,1.);
  }`,
      fragmentSource: `
  precision highp float;
  varying float h;
  void main(){
    gl_FragColor=vec4(floor(h*255.)/255.,fract(h*255.),0.,1.);
  }`,
    },
    { attributes: ['position'], uniforms: ['world'] },
    storeEffectOnSubMeshes,
  )
  caster.backFaceCulling = false
  const sun = daylight(scene)
  sun.setTexture('sunMap', map).setFloat('texel', 1 / size)
  let count = -1
  return {
    ready(terrain: Mesh) {
      // Start both compilations even if the first is still pending.
      const lit = sun.isReady(terrain)
      const depth = caster.isReady(terrain)
      if (!lit || !depth) {
        const error = sun.getEffect()?.getCompilationError() || caster.getEffect()?.getCompilationError()
        if (error) throw new Error(error)
      }
      return lit && depth
    },
    draw(strength: number) {
      if (count !== scene.meshes.length) {
        if (count < 0) scene.customRenderTargets.push(map)
        count = scene.meshes.length
        map.renderList = scene.meshes.slice()
        map.setMaterialForRendering(map.renderList, caster)
      }
      sun.setFloat('lighting', strength)
    },
  }
}

// Vertex color alpha encodes the surface type in these opaque, batched meshes.
// 1 matte, 2-4 windows in street order, 5 lanterns, 6 river, 7 pool, 8 wet road, 9 flag, 10 plot edge.
const vertexSource = `
precision highp float;
attribute vec3 position;
attribute vec4 color;
uniform mat4 world;
uniform mat4 viewProjection;
uniform vec3 eye;
uniform float clock,wind,lighting;
varying vec4 paint;
varying vec3 p;
varying float depth;
void main(){
 p=(world*vec4(position,1.)).xyz;
 paint=color;
 if(color.a>8.5&&color.a<9.5){
    float d=max(0.,p.x-3.65)*lighting;
    p.z+=d*(.12+.09*wind)*sin(4.*d-clock*(3.+wind*3.));
    p.y-=d*(.18-.14*wind+.04*sin(3.*d-clock*3.));
 }
 depth=length(p-eye);
 gl_Position=viewProjection*vec4(p,1.);
}`
const fragmentSource = `
precision highp float;
varying vec4 paint;
varying vec3 p;
varying float depth;
uniform float clock,night,dusk,rain,farStart,veil;
uniform vec3 horizon;
uniform sampler2D sunMap;
uniform float lighting,texel;
${sunSpace}
${waterLight}
float castShade(vec2 uv){
 vec2 packedHeight=texture2D(sunMap,uv).rg;
 float d=32.*(packedHeight.r+packedHeight.g/255.)-2.-p.y;
 return smoothstep(.055,.185,d);
}
void main(){
 vec3 col=paint.rgb;
 float k=paint.a;
 float warm=smoothstep(0.,6.,clock)*(1.-smoothstep(10.,20.,clock));
 col*=vec3(1.+.15*dusk+.08*warm,1.-.12*dusk,1.-.26*dusk-.13*warm);
 vec2 uv=shadowUV(p);
 if(min(uv.x,uv.y)>0.&&max(uv.x,uv.y)<1.){
  vec2 a=texel*vec2(.54,.78),b=texel*vec2(-.54,.78);
  float shade=.25*(castShade(uv+a)+castShade(uv-a)+castShade(uv+b)+castShade(uv-b));
  col*=mix(vec3(1.09,1.035,.975),vec3(.68,.756,.854),shade*(1.-.46*night));
 }
 col*=mix(vec3(1.),vec3(.26,.39,.63),night);
 if(k>1.5 && k<5.5){
    float on=smoothstep(95.5+(4.-k)*1.4,97.+(4.-k)*1.4,clock);
    if(k>4.5) on=.64+.36*on;
    col=mix(col,vec3(1.2,.69+.2*fract(p.y),.29),on);
 }
 if(k>5.5 && k<7.5){
    float center=sin(p.z*.305)*max(0.,p.z-4.)*.28;
    float bank=(k>6.5||p.z < -5.)?8.:max(0.,3.-abs(p.x-center));
    vec2 current=vec2(p.x-center,p.z);
    float wave=waterNoise(current*vec2(4.,1.4)+vec2(0.,clock));
    vec3 lit=waterLight(col,current,clock,k>6.5?1.:0.,bank,1.);
    col=mix(col,lit,1.-.76*night);
    if(k>6.5)col+=vec3(.0,.18,.29)*night;
    else col+=vec3(.92,.47,.14)*night*max(0.,1.-abs(abs(p.x)-2.85)*1.2)*(.32+.4*wave);
 }
 if(k>7.5 && k<8.5){
   float dx=min(min(abs(mod(p.x-1.,8.)-4.),abs(p.x-29.)),abs(abs(p.x)-3.46));
   col+=vec3(.95,.52,.17)*night*exp(-dx*dx)*(.34+.24*rain*sin(47.*p.z+sin(p.x*21.)));
 }
 if(k>9.5)col=vec3(1.,.83+.14*sin(clock*5.+p.x+p.z),.37);
 float haze=smoothstep(farStart-1.,farStart+25.-rain*6.,depth);
 if(k>5.5&&k<7.5)haze*=.66;
 col=mix(col,horizon,haze);
 gl_FragColor=vec4(mix(mix(paint.rgb,col,lighting),vec3(.045,.095,.17),veil),1.);
}`
const palette = new WeakMap<Scene, ShaderMaterial>()
export function daylight(scene: Scene) {
  let mat = palette.get(scene)
  if (!mat) {
    mat = new ShaderMaterial(
      'sunlight',
      scene,
      { vertexSource, fragmentSource },
      {
        attributes: ['position', 'color'],
        samplers: ['sunMap'],
        uniforms: [
          'world',
          'viewProjection',
          'clock',
          'night',
          'dusk',
          'rain',
          'wind',
          'eye',
          'farStart',
          'horizon',
          'veil',
          'lighting',
          'texel',
        ],
      },
      storeEffectOnSubMeshes,
    )
    mat.backFaceCulling = false
    palette.set(scene, mat)
  }
  return mat
}
