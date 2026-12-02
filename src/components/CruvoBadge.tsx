import { useMemo } from 'react'
import * as THREE from 'three'

// The Cruvo "C", traced from the logo on a 1024px grid (1 unit = 128px, origin at centre).
const C_POINTS: [number, number][] = [
  [-1, 2], [2, 2], [2, 1], [-0.5, 1], [-1, 0.5], [-1, -0.5],
  [-0.5, -1], [2, -1], [2, -2], [-1, -2], [-2, -1], [-2, 1],
]

/** The logo mark moulded into a surface: no backing square, just the shape standing slightly proud. */
export default function CruvoBadge({ height, position }: { height: number; position: [number, number, number] }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    C_POINTS.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)))
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.12, bevelSegments: 3 })
  }, [])
  const k = height / 4

  return (
    <group position={position} scale={k}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#b4b4b4" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0.75, 0, 0.2]}>
        <boxGeometry args={[1, 1, 0.35]} />
        <meshStandardMaterial color="#8c8c8c" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  )
}
