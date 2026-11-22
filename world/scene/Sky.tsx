'use client'

import { BackSide, Color } from 'three'

const TOP = new Color('#5B4C9E')
const MID = new Color('#6E5AA8')
const HORIZON = new Color('#F2A98A')

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// sky-top above, violet through the middle, warm peach at the horizon
const fragment = /* glsl */ `
  uniform vec3 top;
  uniform vec3 mid;
  uniform vec3 horizon;
  varying vec3 vDir;
  void main() {
    float h = clamp(vDir.y, 0.0, 1.0);
    vec3 c = mix(horizon, mid, smoothstep(0.0, 0.28, h));
    c = mix(c, top, smoothstep(0.28, 0.75, h));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`

/** Dusk gradient dome and the lights. Lantern point lights are High only. */
export default function Sky({ lanterns = [], high = false }: { lanterns?: [number, number, number][]; high?: boolean }) {
  return (
    <>
      <color attach="background" args={['#F2A98A']} />
      <mesh frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[400, 32, 16]} />
        <shaderMaterial
          side={BackSide}
          depthWrite={false}
          fog={false}
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={{ top: { value: TOP }, mid: { value: MID }, horizon: { value: HORIZON } }}
        />
      </mesh>
      <hemisphereLight args={['#B8A6E8', '#7E9A4A', 2.4]} />
      <directionalLight position={[-18, 20, 30]} intensity={3} color="#FFC48A" />
      {high &&
        lanterns.map((p, i) => (
          <pointLight key={i} position={p} color="#FFD34E" intensity={6} distance={9} decay={2} />
        ))}
    </>
  )
}
