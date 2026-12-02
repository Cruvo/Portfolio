import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, RoundedBox, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { heroProgress } from '../lib/heroProgress'
import ScreenContent from './ScreenContent'
import { hideBoot } from '../lib/boot'
import CruvoBadge from './CruvoBadge'

const ACCENT = '#8c8c8c'
const MONITOR_Y = 2 // world height of the monitor's centre
const SCREEN_Z = 0.4 // world z of the screen surface
const SCREEN_W = 2.8
const SCREEN_H = 2.1
const FOV = 32

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * (3 - 2 * t)

type V3 = [number, number, number]

/** A cylinder between two points: used for the lamp arms. */
function Rod({ a, b, r = 0.05, color = '#323232' }: { a: V3; b: V3; r?: number; color?: string }) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = vb.clone().sub(va)
    const len = dir.length()
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    return { pos: va.clone().add(vb).multiplyScalar(0.5), quat, len }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 20]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />
    </mesh>
  )
}

const LAMP_BASE: V3 = [0, 0.12, 0]
const LAMP_J1: V3 = [0.55, 2.3, 0]
const LAMP_J2: V3 = [1.75, 3.75, 0.1]

function Lamp({ group }: { group: React.RefObject<THREE.Group | null> }) {
  const target = useMemo(() => new THREE.Object3D(), [])
  return (
    <group ref={group} position={[-4.5, 0, -0.6]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.55, 0.62, 0.14, 40]} />
        <meshStandardMaterial color="#282828" metalness={0.5} roughness={0.4} />
      </mesh>
      <Rod a={LAMP_BASE} b={LAMP_J1} />
      <mesh position={LAMP_J1}>
        <sphereGeometry args={[0.1, 20, 20]} />
        <meshStandardMaterial color="#404040" metalness={0.7} roughness={0.3} />
      </mesh>
      <Rod a={LAMP_J1} b={LAMP_J2} />
      {/* shade: dark outside, glowing inside */}
      <group position={LAMP_J2} rotation={[0, 0, 0.75]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.16, 0.7, 0.8, 40, 1, true]} />
          <meshStandardMaterial color="#202020" metalness={0.5} roughness={0.35} side={THREE.FrontSide} />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.155, 0.69, 0.8, 40, 1, true]} />
          <meshStandardMaterial color="#ebebeb" emissive="#d6d6d6" emissiveIntensity={1.4} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <sphereGeometry args={[0.17, 24, 24]} />
          <meshStandardMaterial color="#ffffff" emissive="#f2f2f2" emissiveIntensity={3} />
        </mesh>
      </group>
      <primitive object={target} position={[3.6, 0.2, 1.4]} />
      <spotLight
        position={[LAMP_J2[0] + 0.5, LAMP_J2[1] - 0.5, LAMP_J2[2]]}
        target={target}
        angle={0.62}
        penumbra={1}
        intensity={90}
        distance={16}
        decay={2}
        color="#e5e5e5"
      />
    </group>
  )
}

function Mug({ group }: { group: React.RefObject<THREE.Group | null> }) {
  return (
    <group ref={group} position={[-2.9, 0, 2.2]}>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.38, 0.34, 0.72, 40]} />
        <meshStandardMaterial color="#d6d6d6" roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.03, 40]} />
        <meshStandardMaterial color="#1d1d1d" roughness={0.2} />
      </mesh>
      <mesh position={[0.42, 0.38, 0]}>
        <torusGeometry args={[0.2, 0.055, 16, 32]} />
        <meshStandardMaterial color="#d6d6d6" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.36, 0.0]} scale={[1.001, 0.18, 1.001]}>
        <cylinderGeometry args={[0.37, 0.335, 0.72, 40]} />
        <meshStandardMaterial color={ACCENT} roughness={0.4} />
      </mesh>
      <Sparkles count={14} scale={[0.5, 1.1, 0.5]} position={[0, 1.2, 0]} size={2.2} speed={0.25} opacity={0.35} color="#eeeeee" />
    </group>
  )
}

function Keyboard() {
  const keys = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = keys.current
    if (!m) return
    const dummy = new THREE.Object3D()
    const cream = new THREE.Color('#e0e0e0')
    const accent = new THREE.Color(ACCENT)
    let i = 0
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 13; c++) {
        dummy.position.set((c - 6) * 0.235, 0.1, (r - 1.5) * 0.235 - 0.05)
        dummy.updateMatrix()
        m.setMatrixAt(i, dummy.matrix)
        m.setColorAt(i, (r === 0 && c === 12) || (r === 3 && c === 0) ? accent : cream)
        i++
      }
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [])
  return (
    <group position={[0, 0.08, 2.2]} rotation={[0.06, 0, 0]}>
      <RoundedBox args={[3.5, 0.16, 1.3]} radius={0.06} smoothness={4}>
        <meshStandardMaterial color="#242424" roughness={0.5} metalness={0.2} />
      </RoundedBox>
      <instancedMesh ref={keys} args={[undefined, undefined, 52]}>
        <boxGeometry args={[0.19, 0.07, 0.19]} />
        <meshStandardMaterial roughness={0.5} />
      </instancedMesh>
    </group>
  )
}

function Monitor({ group }: { group: React.RefObject<THREE.Group | null> }) {
  const glow = useRef<THREE.PointLight>(null)
  // mount <Html> only once the canvas has connected its events, or drei wipes the screen content it just rendered
  const connected = useThree((state) => state.events.connected)
  useFrame((s) => {
    if (glow.current) glow.current.intensity = 9 + Math.sin(s.clock.elapsedTime * 9) * 0.25 + Math.sin(s.clock.elapsedTime * 2.3) * 0.5
  })

  return (
    <group ref={group} position={[0, MONITOR_Y, 0]}>
      {/* shell, rear hump, stand */}
      <RoundedBox args={[3.7, 3.0, 0.7]} radius={0.16} smoothness={5}>
        <meshPhysicalMaterial color="#4d4d4d" roughness={0.45} metalness={0.25} clearcoat={0.35} clearcoatRoughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[2.95, 2.35, 1.7]} radius={0.35} smoothness={5} position={[0, 0.05, -1.1]}>
        <meshStandardMaterial color="#3a3a3a" roughness={0.6} metalness={0.2} />
      </RoundedBox>
      <RoundedBox args={[1.2, 0.42, 1.0]} radius={0.08} smoothness={4} position={[0, -1.7, -0.1]}>
        <meshStandardMaterial color="#3a3a3a" roughness={0.55} metalness={0.3} />
      </RoundedBox>
      <RoundedBox args={[2.0, 0.14, 1.5]} radius={0.06} smoothness={4} position={[0, -1.93, -0.1]}>
        <meshStandardMaterial color="#282828" roughness={0.5} metalness={0.3} />
      </RoundedBox>

      {/* recessed bezel, glass, and highlights */}
      <RoundedBox args={[3.15, 2.45, 0.1]} radius={0.1} smoothness={4} position={[0, 0, 0.33]}>
        <meshStandardMaterial color="#101010" roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[2.9, 2.2, 0.08]} radius={0.2} smoothness={5} position={[0, 0, SCREEN_Z - 0.04]}>
        <meshBasicMaterial color="#0d0d0d" />
      </RoundedBox>

      {/* the screen's real DOM content */}
      {/* distanceFactor=400 makes 1 CSS px = 1 world unit × scale (drei otherwise shrinks transform-mode content 40×) */}
      {connected && (
        <Html transform distanceFactor={400} position={[0, 0, SCREEN_Z + 0.012]} scale={SCREEN_W / 640} zIndexRange={[10, 0]}>
          <ScreenContent />
        </Html>
      )}

      {/* glossy glass layer on top picks up the light strips */}
      <mesh position={[0, 0, SCREEN_Z + 0.03]}>
        <planeGeometry args={[SCREEN_W, SCREEN_H]} />
        <meshPhysicalMaterial transparent opacity={0.07} roughness={0.05} metalness={0} clearcoat={1} depthWrite={false} color="#ffffff" />
      </mesh>

      {/* badge + power LED */}
      <CruvoBadge height={0.15} position={[0, -1.36, 0.35]} />
      <mesh position={[1.38, -1.36, 0.352]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={2.5} />
      </mesh>

      {/* screen glow spills onto the bezel, keyboard and desk */}
      <pointLight ref={glow} position={[0, -0.1, 1.9]} color={ACCENT} distance={9} decay={2} />
    </group>
  )
}

/** Drives the camera from scroll progress and the mouse. */
function Rig({
  monitor,
  lamp,
  mug,
}: {
  monitor: React.RefObject<THREE.Group | null>
  lamp: React.RefObject<THREE.Group | null>
  mug: React.RefObject<THREE.Group | null>
}) {
  const { camera, size } = useThree()
  const look = useMemo(() => new THREE.Vector3(0, 1.9, 0), [])
  const cam = camera as THREE.PerspectiveCamera

  useFrame((state, delta) => {
    const aspect = size.width / size.height
    const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    // how much world width the resting shot should show
    const worldW = aspect < 0.8 ? 4.9 : aspect < 1.3 ? 7.5 : 10.2
    const startDist = worldW / 2 / (tanH * aspect)
    // distance at which the screen overfills the viewport
    const endDist = Math.min(SCREEN_W / 2 / (tanH * aspect), SCREEN_H / 2 / tanH) * 0.86

    const p = heroProgress.get()
    const e = smooth(clamp01((p - 0.04) / 0.66))
    const t = state.clock.elapsedTime
    const intro = 1 - Math.exp(-t * 1.6)

    const z = THREE.MathUtils.lerp(startDist * (1 + (1 - intro) * 0.3), SCREEN_Z + endDist, e)
    const y = THREE.MathUtils.lerp(2.35, MONITOR_Y, e)
    cam.position.set(0, y, z)
    look.set(0, THREE.MathUtils.lerp(1.9, MONITOR_Y, e), THREE.MathUtils.lerp(0, SCREEN_Z, e))
    cam.lookAt(look)
    cam.fov = FOV
    cam.updateProjectionMatrix()

    // monitor follows the mouse, then squares up to the camera during the dive
    const k = 1 - Math.pow(0.001, delta)
    const calm = 1 - e
    const m = monitor.current
    if (m) {
      const ty = (-0.1 + state.pointer.x * 0.28 + Math.sin(t * 0.4) * 0.03) * calm
      const tx = (-state.pointer.y * 0.1 + Math.cos(t * 0.5) * 0.015) * calm
      m.rotation.y += (ty - m.rotation.y) * k
      m.rotation.x += (tx - m.rotation.x) * k
    }

    // the set "explodes" outward with depth as you scroll in
    if (lamp.current) {
      lamp.current.position.x = -4.5 - e * 5
      lamp.current.position.y = e * 1.5
    }
    if (mug.current) {
      mug.current.position.x = -2.9 - e * 4
      mug.current.position.y = -e * 1.5
    }
    // negative priority: run before drei's <Html>, so the DOM screen tracks this frame's camera, not last frame's
  }, -1)
  return null
}

function Scene() {
  const monitor = useRef<THREE.Group>(null)
  const lamp = useRef<THREE.Group>(null)
  const mug = useRef<THREE.Group>(null)

  return (
    <>
      <color attach="background" args={['#0d0d0d']} />
      <fog attach="fog" args={['#0d0d0d', 14, 32]} />
      <ambientLight intensity={0.6} />
      {/* rim light from behind separates the silhouettes from the dark page */}
      <directionalLight position={[-5, 5, -4]} intensity={1.6} />
      <directionalLight position={[2, 6, 6]} intensity={1.3} color="#e0e0e0" />
      <Environment resolution={256} environmentIntensity={0.9}>
        <Lightformer form="rect" intensity={1.8} position={[0, 5, 3]} scale={[8, 1.5, 1]} />
        <Lightformer form="rect" intensity={1.0} position={[-6, 1, 2]} scale={[2, 5, 1]} color="#e4e4e4" />
        <Lightformer form="rect" intensity={1.2} position={[6, 1, -2]} scale={[2, 5, 1]} color={ACCENT} />
      </Environment>

      {/* desk */}
      <RoundedBox args={[22, 0.4, 9]} radius={0.05} smoothness={3} position={[0, -0.2, 0.5]}>
        <meshStandardMaterial color="#242424" roughness={0.55} metalness={0.2} />
      </RoundedBox>

      <Monitor group={monitor} />
      <Keyboard />
      <Mug group={mug} />
      <Lamp group={lamp} />

      <ContactShadows position={[0, 0.01, 0.4]} opacity={0.6} scale={16} blur={2.4} far={3} color="#000" />
      <Rig monitor={monitor} lamp={lamp} mug={mug} />
    </>
  )
}

export default function HeroScene({ active }: { active: boolean }) {
  return (
    <Canvas
      onCreated={() => requestAnimationFrame(() => requestAnimationFrame(hideBoot))}
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 2.4, 13], fov: FOV, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <Scene />
    </Canvas>
  )
}
