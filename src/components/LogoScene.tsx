import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei'
import type { MotionValue } from 'framer-motion'
import * as THREE from 'three'

// The Cruvo "C", traced from the logo on a 1024px grid (1 unit = 128px, origin at centre).
const C_POINTS: [number, number][] = [
  [-1, 2], [2, 2], [2, 1], [-0.5, 1], [-1, 0.5], [-1, -0.5],
  [-0.5, -1], [2, -1], [2, -2], [-1, -2], [-2, -1], [-2, 1],
]

function Logo({ progress }: { progress: MotionValue<number> }) {
  const group = useRef<THREE.Group>(null)
  const cube = useRef<THREE.Group>(null)
  const { viewport } = useThree()
  const fit = Math.min(0.62, viewport.width * 0.17, viewport.height * 0.17)

  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    C_POINTS.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)))
    shape.closePath()
    const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 5 })
    g.translate(0, 0, -0.5)
    return g
  }, [])

  useFrame((state, delta) => {
    if (!group.current || !cube.current) return
    const t = state.clock.elapsedTime
    // the C turns a full half-rotation as the section scrolls past, with a little mouse influence
    const targetY = -0.9 + progress.get() * Math.PI * 1.1 + state.pointer.x * 0.25
    const targetX = -state.pointer.y * 0.2
    const k = 1 - Math.pow(0.001, delta)
    group.current.rotation.y += (targetY - group.current.rotation.y) * k
    group.current.rotation.x += (targetX - group.current.rotation.x) * k
    group.current.position.y = Math.sin(t * 0.8) * 0.08
    cube.current.position.y = Math.sin(t * 1.1 + 1) * 0.12
    cube.current.rotation.y = t * 0.35
  })

  return (
    <group ref={group} scale={fit}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#eeeeee" roughness={0.38} metalness={0.15} />
      </mesh>
      <group ref={cube} position={[0.75, 0, 0]}>
        <RoundedBox args={[1, 1, 1]} radius={0.06} smoothness={4}>
          <meshStandardMaterial color="#8c8c8c" emissive="#8c8c8c" emissiveIntensity={0.55} roughness={0.35} />
        </RoundedBox>
      </group>
      <pointLight position={[0.75, 0, 1.4]} color="#8c8c8c" intensity={6} distance={7} />
    </group>
  )
}

export default function LogoScene({ active, progress }: { active: boolean; progress: MotionValue<number> }) {
  return (
    <Canvas dpr={[1, 2]} frameloop={active ? 'always' : 'never'} camera={{ position: [0, 0, 6.2], fov: 38 }} gl={{ antialias: true }}>
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} position={[0, 4, 3]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-5, 0, 2]} scale={[2, 6, 1]} color="#e4e4e4" />
        <Lightformer form="rect" intensity={1.4} position={[5, 1, -2]} scale={[2, 6, 1]} color="#8c8c8c" />
      </Environment>
      <Logo progress={progress} />
      <ContactShadows position={[0, -1.7, 0]} opacity={0.55} scale={9} blur={2.8} far={3} color="#000" />
    </Canvas>
  )
}
