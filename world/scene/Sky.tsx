'use client'

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { BackSide, Color, Vector3, type DirectionalLight, type Group, type PointLight } from 'three'
import { useFrame } from '@react-three/fiber'
import { nearestLanterns } from '../logic/quality'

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

const SUN_OFFSET = new Vector3(-18, 20, 30)
const LANTERN_HZ = 2
const SHADOW_HALF = 22
type V3 = [number, number, number]

/**
 * Dusk gradient dome and the lights. `pointLights` is a constant count per quality tier (0 on Low);
 * which lanterns they sit on is re-picked at 2 Hz from the cat's position by mutating the lights,
 * so no React render and no shader recompile happens while walking. `shadowMap > 0` turns the sun
 * into the one soft shadow caster, following the cat so a 2048 map covers the area around it.
 */
export default function Sky({
  lanterns = [],
  pointLights = 0,
  shadowMap = 0,
  catRef,
}: {
  lanterns?: V3[]
  pointLights?: number
  shadowMap?: number
  catRef?: MutableRefObject<Group | null>
}) {
  const uniforms = useMemo(() => ({ top: { value: TOP }, mid: { value: MID }, horizon: { value: HORIZON } }), [])
  const lights = useRef<(PointLight | null)[]>([])
  const sun = useRef<DirectionalLight>(null)
  const since = useRef(Infinity)
  const tmp = useRef(new Vector3())

  // no shadows: free the 2048 map instead of leaving the render target allocated
  useEffect(() => {
    if (shadowMap === 0) {
      const sh = sun.current?.shadow
      sh?.dispose()
      if (sh) sh.map = null
    }
  }, [shadowMap])
  // a new light set (tier change, lanterns loaded) re-picks immediately rather than after up to 0.5 s
  useEffect(() => {
    since.current = Infinity
  }, [pointLights, lanterns])

  useFrame((_, delta) => {
    const cat = catRef?.current
    if (!cat) return
    cat.getWorldPosition(tmp.current)
    const c = tmp.current
    const s = sun.current
    if (s && shadowMap > 0) {
      // snap to the shadow texel grid so the shadow does not shimmer as the cat moves
      const texel = (SHADOW_HALF * 2) / shadowMap
      const sx = Math.round(c.x / texel) * texel
      const sz = Math.round(c.z / texel) * texel
      s.target.position.set(sx, 0, sz)
      s.position.set(sx + SUN_OFFSET.x, SUN_OFFSET.y, sz + SUN_OFFSET.z)
      s.target.updateMatrixWorld()
    }
    since.current += delta
    if (pointLights === 0 || since.current < 1 / LANTERN_HZ || lanterns.length === 0) return
    since.current = 0
    const near = nearestLanterns(lanterns, [c.x, c.y, c.z], pointLights)
    lights.current.forEach((l, i) => {
      if (!l) return
      const p = near[i]
      if (p) l.position.set(p[0], p[1], p[2])
      l.intensity = p ? 6 : 0
    })
  })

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
          uniforms={uniforms}
        />
      </mesh>
      <hemisphereLight args={['#B8A6E8', '#7E9A4A', 2.4]} />
      <directionalLight
        ref={sun}
        position={SUN_OFFSET.toArray()}
        intensity={3}
        color="#FFC48A"
        castShadow={shadowMap > 0}
        shadow-mapSize={[Math.max(shadowMap, 1), Math.max(shadowMap, 1)]}
        shadow-camera-left={-SHADOW_HALF}
        shadow-camera-right={SHADOW_HALF}
        shadow-camera-top={SHADOW_HALF}
        shadow-camera-bottom={-SHADOW_HALF}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
      {Array.from({ length: pointLights }, (_, i) => (
        <pointLight
          key={i}
          ref={(l) => {
            lights.current[i] = l
          }}
          intensity={0}
          color="#FFD34E"
          distance={9}
          decay={2}
        />
      ))}
    </>
  )
}
