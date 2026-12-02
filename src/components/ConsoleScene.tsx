import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox, useCursor } from '@react-three/drei'
import type { MotionValue } from 'framer-motion'
import * as THREE from 'three'
import { spinTurns } from '../lib/spin'
import ConsoleScreen, { type ScreenData } from './ConsoleScreen'
import CruvoBadge from './CruvoBadge'

const ACCENT = '#8c8c8c'
const SCREEN_W = 4.0 // 16:9 screen
const SCREEN_H = 2.25
const FRONT = 0.27 // z of the console's front face

export interface ConsoleControls {
  prevMedia: () => void
  nextMedia: () => void
  open: () => void
  prevGame: () => void
  nextGame: () => void
}

/** A clickable part: lifts the cursor on hover and dips when pressed. */
function Press({ onPress, children, position }: { onPress: () => void; children: ReactNode; position: [number, number, number] }) {
  const [hover, setHover] = useState(false)
  const [down, setDown] = useState(false)
  useCursor(hover)
  return (
    <group
      position={[position[0], position[1], position[2] - (down ? 0.04 : 0)]}
      scale={hover ? 1.1 : 1}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        setHover(true)
      }}
      onPointerOut={() => {
        setHover(false)
        setDown(false)
      }}
      onPointerDown={() => setDown(true)}
      onPointerUp={() => setDown(false)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onPress()
      }}
    >
      {children}
    </group>
  )
}

/** A flat letter or arrow drawn on a canvas, so no 3D font has to be downloaded. */
function Glyph({ char, size, color = '#eeeeee', position }: { char: string; size: number; color?: string; position: [number, number, number] }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = color
    g.font = '800 88px system-ui, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(char, 64, 70)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [char, color])
  return (
    <mesh position={position} raycast={() => null}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  )
}

function Stick({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.05, 40]} />
        <meshStandardMaterial color="#101010" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.2, 0.18, 40]} />
        <meshStandardMaterial color="#414141" roughness={0.45} metalness={0.3} />
      </mesh>
    </group>
  )
}

function RoundButton({ color, label, labelColor }: { color: string; label: string; labelColor?: string }) {
  return (
    <>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.12, 32]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      <Glyph char={label} size={0.28} color={labelColor} position={[0, 0, 0.065]} />
    </>
  )
}

function Body() {
  const geometry = useMemo(() => {
    const w = 6.8
    const h = 3.15
    const r = 0.85
    const s = new THREE.Shape()
    s.moveTo(-w / 2 + r, -h / 2)
    s.lineTo(w / 2 - r, -h / 2)
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
    s.lineTo(w / 2, h / 2 - r)
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
    s.lineTo(-w / 2 + r, h / 2)
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
    s.lineTo(-w / 2, -h / 2 + r)
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.1, bevelSegments: 6, curveSegments: 24 })
    g.translate(0, 0, -0.17)
    return g
  }, [])
  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial color="#4a4a4a" roughness={0.42} metalness={0.3} clearcoat={0.5} clearcoatRoughness={0.35} />
    </mesh>
  )
}

/** The back is seen mid-spin: logo, cartridge and vents. */
function Back() {
  return (
    <group rotation={[0, Math.PI, 0]}>
      <CruvoBadge height={1.2} position={[0, -0.15, FRONT - 0.03]} />
      <RoundedBox args={[1.8, 0.5, 0.08]} radius={0.03} position={[0, 1.15, FRONT]}>
        <meshStandardMaterial color={ACCENT} roughness={0.4} />
      </RoundedBox>
      {[-2.5, -2.25, -2, 2, 2.25, 2.5].map((x) => (
        <mesh key={x} position={[x, -0.9, FRONT]}>
          <boxGeometry args={[0.09, 0.7, 0.03]} />
          <meshStandardMaterial color="#0d0d0d" />
        </mesh>
      ))}
    </group>
  )
}

function Console({ progress, screen, controls }: { progress: MotionValue<number>; screen: ScreenData; controls: ConsoleControls }) {
  const group = useRef<THREE.Group>(null)
  const tilt = useRef({ x: 0, y: 0 })
  const { viewport } = useThree()
  // fit the whole console in the canvas at any size
  const fit = Math.min(viewport.width / 7.5, viewport.height / 4.3, 1.1)

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const k = 1 - Math.pow(0.002, delta)
    tilt.current.y += (state.pointer.x * 0.16 - tilt.current.y) * k
    tilt.current.x += (-state.pointer.y * 0.1 - tilt.current.x) * k

    // one full spin per game, driven directly by scroll so the swap always happens while the back is showing
    const spin = spinTurns(progress.get()) * Math.PI * 2
    g.rotation.y = spin + tilt.current.y
    g.rotation.x = tilt.current.x - Math.abs(Math.sin(spin / 2)) * 0.22
    g.position.y = Math.sin(t * 0.9) * 0.05
  }, -1)

  return (
    <group ref={group}>
      <group scale={fit}>
        <Body />
        <Back />

        {/* bezel + screen */}
        <RoundedBox args={[SCREEN_W + 0.28, SCREEN_H + 0.28, 0.06]} radius={0.028} position={[0, 0, FRONT + 0.005]}>
          <meshStandardMaterial color="#070707" roughness={0.25} />
        </RoundedBox>
        <ConsoleScreen data={screen} width={SCREEN_W} height={SCREEN_H} z={FRONT + 0.042} />

        {/* left grip: stick + d-pad (flip through media) */}
        <Stick position={[-2.78, 0.68, FRONT]} />
        <group position={[-2.78, -0.55, FRONT + 0.04]}>
          <RoundedBox args={[0.26, 0.82, 0.09]} radius={0.04}>
            <meshStandardMaterial color="#141414" roughness={0.5} />
          </RoundedBox>
          <Press position={[-0.27, 0, 0.01]} onPress={controls.prevMedia}>
            <RoundedBox args={[0.3, 0.27, 0.11]} radius={0.04}>
              <meshStandardMaterial color="#141414" roughness={0.5} />
            </RoundedBox>
            <Glyph char="◀" size={0.24} position={[0, 0, 0.06]} />
          </Press>
          <Press position={[0.27, 0, 0.01]} onPress={controls.nextMedia}>
            <RoundedBox args={[0.3, 0.27, 0.11]} radius={0.04}>
              <meshStandardMaterial color="#141414" roughness={0.5} />
            </RoundedBox>
            <Glyph char="▶" size={0.24} position={[0, 0, 0.06]} />
          </Press>
        </group>

        {/* right grip: face buttons (A opens the gallery) + stick */}
        <group position={[2.78, 0.62, FRONT + 0.05]}>
          <Press position={[0.32, 0, 0]} onPress={controls.open}>
            <RoundButton color={ACCENT} label="A" labelColor="#0d0d0d" />
          </Press>
          <Press position={[0, -0.32, 0]} onPress={controls.prevMedia}>
            <RoundButton color="#141414" label="B" />
          </Press>
          <Press position={[0, 0.32, 0]} onPress={controls.nextMedia}>
            <RoundButton color="#141414" label="X" />
          </Press>
          <Press position={[-0.32, 0, 0]} onPress={controls.open}>
            <RoundButton color="#141414" label="Y" />
          </Press>
        </group>
        <Stick position={[2.78, -0.62, FRONT]} />

        {/* shoulder buttons: previous / next game */}
        <Press position={[-2.2, 1.64, 0]} onPress={controls.prevGame}>
          <RoundedBox args={[1.3, 0.22, 0.34]} radius={0.09}>
            <meshStandardMaterial color={ACCENT} roughness={0.4} />
          </RoundedBox>
        </Press>
        <Press position={[2.2, 1.64, 0]} onPress={controls.nextGame}>
          <RoundedBox args={[1.3, 0.22, 0.34]} radius={0.09}>
            <meshStandardMaterial color={ACCENT} roughness={0.4} />
          </RoundedBox>
        </Press>

        <pointLight position={[0, 0, 1.6]} color={ACCENT} intensity={3} distance={5} />
      </group>
    </group>
  )
}

export default function ConsoleScene({
  active,
  progress,
  screen,
  controls,
}: {
  active: boolean
  progress: MotionValue<number>
  screen: ScreenData
  controls: ConsoleControls
}) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={active ? 'always' : 'never'} camera={{ position: [0, 0, 11], fov: 32 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[-5, 4, -4]} intensity={1.8} />
      <directionalLight position={[3, 5, 6]} intensity={1.4} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 3]} scale={[9, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-6, 0, 2]} scale={[2, 6, 1]} color="#e4e4e4" />
        <Lightformer form="rect" intensity={1.8} position={[6, 1, -3]} scale={[2, 6, 1]} color={ACCENT} />
        <Lightformer form="rect" intensity={1} position={[0, 0, -6]} scale={[8, 3, 1]} />
      </Environment>
      <Console progress={progress} screen={screen} controls={controls} />
    </Canvas>
  )
}
