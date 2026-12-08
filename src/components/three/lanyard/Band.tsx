import { useMemo, useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Line } from "@react-three/drei"
import type { RapierRigidBody } from "@react-three/rapier"
import { CatmullRomCurve3, Vector3, type Color } from "three"

const SAMPLES = 32

interface BandProps {
  bodies: [
    anchor: RefObject<RapierRigidBody | null>,
    j1: RefObject<RapierRigidBody | null>,
    j2: RefObject<RapierRigidBody | null>,
    j3: RefObject<RapierRigidBody | null>,
    card: RefObject<RapierRigidBody | null>,
  ]
  color: Color
  lineWidth?: number
}

/**
 * The strap: a soft catmull-rom line through the rope joints. Positions are
 * updated imperatively each frame; no React state, no per-frame allocations.
 */
export default function Band({ bodies, color, lineWidth = 16 }: BandProps) {
  const lineRef = useRef<React.ComponentRef<typeof Line>>(null)
  const [anchorRef, j1Ref, j2Ref, j3Ref, cardRef] = bodies

  const { curve, samples, positions } = useMemo(() => {
    const points = Array.from({ length: 5 }, () => new Vector3())
    const samplePoints = Array.from({ length: SAMPLES }, () => new Vector3())
    return {
      curve: new CatmullRomCurve3(points, false, "catmullrom", 0.4),
      samples: samplePoints,
      positions: new Float32Array(SAMPLES * 3),
    }
  }, [])

  useFrame(() => {
    const anchor = anchorRef.current
    const j1 = j1Ref.current
    const j2 = j2Ref.current
    const j3 = j3Ref.current
    const card = cardRef.current
    if (!anchor || !j1 || !j2 || !j3 || !card) return

    const a = anchor.translation()
    const b = j1.translation()
    const c = j2.translation()
    const d = j3.translation()
    const e = card.translation()

    curve.points[0].set(a.x, a.y, a.z)
    curve.points[1].set(b.x, b.y, b.z)
    curve.points[2].set(c.x, c.y, c.z)
    curve.points[3].set(d.x, d.y, d.z)
    // Finish just inside the card so the strap never floats above the clip.
    curve.points[4].set(e.x, e.y + 1.51, e.z)
    curve.updateArcLengths()

    for (let index = 0; index < SAMPLES; index++) {
      const point = samples[index]
      curve.getPoint(index / (SAMPLES - 1), point)
      positions[index * 3] = point.x
      positions[index * 3 + 1] = point.y
      positions[index * 3 + 2] = point.z
    }

    lineRef.current?.geometry.setPositions(positions)
  })

  return (
    <Line
      ref={lineRef}
      points={samples}
      color={color}
      lineWidth={lineWidth}
      transparent
      opacity={0.95}
      depthWrite={false}
      frustumCulled={false}
    />
  )
}
