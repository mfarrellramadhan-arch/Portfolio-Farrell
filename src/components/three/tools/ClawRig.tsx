import { useEffect, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group, Mesh } from "three"
import { Vector3 } from "three"
import type { ThreeTheme } from "../../../hooks/useThreeTheme"

export type ClawPhase = "idle" | "lowering" | "lifting" | "holding"

export interface ClawRigProps {
  width: number
  height: number
  bottom: number
  theme: ThreeTheme
  moveDirRef: React.RefObject<-1 | 0 | 1>
  grabSignal: number
  releaseSignal: number
  spherePositionsRef: React.RefObject<Map<string, Vector3>>
  clawAnchorRef: React.RefObject<Vector3>
  capturedSlug: string | null
  onCapture: (slug: string | null) => void
  onSelect: (slug: string) => void
  onPhaseChange?: (phase: ClawPhase) => void
}

const PRONG_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]

export default function ClawRig({
  width,
  height,
  bottom,
  theme,
  moveDirRef,
  grabSignal,
  releaseSignal,
  spherePositionsRef,
  clawAnchorRef,
  capturedSlug,
  onCapture,
  onSelect,
  onPhaseChange,
}: ClawRigProps) {
  const boundsX = Math.max(1.2, width / 2 - 0.65)
  const railY = height / 2 - 0.34
  const restY = railY - 0.52
  const minY = bottom + 0.72

  const carriageRef = useRef<Group>(null)
  const cableRef = useRef<Mesh>(null)
  const headRef = useRef<Group>(null)
  const prongRefs = useRef<(Group | null)[]>([])

  const xRef = useRef(0)
  const yRef = useRef(restY)
  const prongAngleRef = useRef(0.28)
  const phaseRef = useRef<ClawPhase>("idle")
  const pendingCaptureRef = useRef<string | null>(null)
  const lastGrabSignal = useRef(grabSignal)
  const lastReleaseSignal = useRef(releaseSignal)

  const setPhase = (next: ClawPhase) => {
    if (phaseRef.current !== next) {
      phaseRef.current = next
      onPhaseChange?.(next)
    }
  }

  useEffect(() => {
    if (grabSignal === lastGrabSignal.current) return
    lastGrabSignal.current = grabSignal
    if (phaseRef.current === "lowering" || phaseRef.current === "lifting") {
      return
    }
    if (capturedSlug) {
      onCapture(null)
    }
    pendingCaptureRef.current = null
    setPhase("lowering")
  }, [grabSignal, capturedSlug, onCapture])

  useEffect(() => {
    if (releaseSignal === lastReleaseSignal.current) return
    lastReleaseSignal.current = releaseSignal
    if (capturedSlug) {
      onCapture(null)
    }
    pendingCaptureRef.current = null
    if (phaseRef.current === "holding") {
      setPhase("idle")
    }
  }, [releaseSignal, capturedSlug, onCapture])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const dir = moveDirRef.current ?? 0

    // Release held sphere if user moves the claw again
    if (dir !== 0 && phaseRef.current === "holding") {
      onCapture(null)
      pendingCaptureRef.current = null
      setPhase("idle")
    }

    // Horizontal movement (allowed when idle or holding-just-released)
    if (phaseRef.current === "idle" && dir !== 0) {
      const speed = 3.8
      xRef.current = Math.max(
        -boundsX,
        Math.min(boundsX, xRef.current + dir * speed * dt),
      )
    }

    // Vertical & prong state machine
    let targetProngAngle = 0.28
    if (phaseRef.current === "lowering") {
      targetProngAngle = 0.58
      yRef.current = Math.max(minY, yRef.current - 3.6 * dt)

      // Smart-Grab detection
      let bestSlug: string | null = null
      let bestDist = 0.95
      spherePositionsRef.current?.forEach((pos, slug) => {
        if (Math.abs(pos.z) > 0.85) return
        const dx = pos.x - xRef.current
        const dy = pos.y - (yRef.current - 0.45)
        const dist = Math.hypot(dx, dy)
        if (dist < bestDist) {
          bestDist = dist
          bestSlug = slug
        }
      })

      if (bestSlug || yRef.current <= minY + 0.01) {
        if (!bestSlug) {
          // Fallback wider check at bottom
          let fallbackDist = 1.25
          spherePositionsRef.current?.forEach((pos, slug) => {
            if (Math.abs(pos.z) > 0.85) return
            const dist = Math.hypot(pos.x - xRef.current, pos.y - yRef.current)
            if (dist < fallbackDist) {
              fallbackDist = dist
              bestSlug = slug
            }
          })
        }
        if (bestSlug) {
          pendingCaptureRef.current = bestSlug
          onCapture(bestSlug)
        }
        setPhase("lifting")
      }
    } else if (phaseRef.current === "lifting") {
      targetProngAngle = pendingCaptureRef.current ? 0.14 : 0.28
      yRef.current = Math.min(restY, yRef.current + 3.2 * dt)
      if (yRef.current >= restY - 0.01) {
        yRef.current = restY
        if (pendingCaptureRef.current) {
          onSelect(pendingCaptureRef.current)
          setPhase("holding")
        } else {
          setPhase("idle")
        }
      }
    } else if (phaseRef.current === "holding") {
      targetProngAngle = 0.14
      yRef.current = restY
    } else {
      targetProngAngle = 0.28
      yRef.current += (restY - yRef.current) * Math.min(1, dt * 10)
    }

    prongAngleRef.current +=
      (targetProngAngle - prongAngleRef.current) * Math.min(1, dt * 12)

    if (clawAnchorRef.current) {
      clawAnchorRef.current.set(xRef.current, yRef.current, 0)
    }

    if (carriageRef.current) {
      carriageRef.current.position.set(xRef.current, railY, 0)
    }
    if (headRef.current) {
      headRef.current.position.set(xRef.current, yRef.current, 0)
    }
    if (cableRef.current) {
      const cableLen = Math.max(0.15, railY - yRef.current)
      cableRef.current.position.set(xRef.current, railY - cableLen / 2, 0)
      cableRef.current.scale.set(1, cableLen, 1)
    }

    prongRefs.current.forEach((prong) => {
      if (prong) {
        prong.rotation.z = prongAngleRef.current
      }
    })
  })

  const railColor = theme.isDark ? "#4a535e" : "#8f98a3"
  const carriageColor = theme.isDark ? "#2f3640" : "#5e6773"
  const prongColor = theme.isDark ? "#c8ced6" : "#3a424d"

  return (
    <group>
      {/* Top Gantry Rail */}
      <mesh position={[0, railY, 0]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.4, 0.14, 0.24]} />
        <meshStandardMaterial
          color={railColor}
          roughness={0.48}
          metalness={0.35}
        />
      </mesh>

      {/* Sliding Carriage */}
      <group ref={carriageRef} position={[0, railY, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.24, 0.34]} />
          <meshStandardMaterial
            color={carriageColor}
            roughness={0.48}
            metalness={0.35}
          />
        </mesh>
      </group>

      {/* Extendable Vertical Cable/Rod */}
      <mesh ref={cableRef} position={[0, railY - 0.25, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 1, 12]} />
        <meshStandardMaterial
          color={prongColor}
          roughness={0.4}
          metalness={0.5}
        />
      </mesh>

      {/* Claw Head & 3 Articulated Prongs */}
      <group ref={headRef} position={[0, restY, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.16, 18]} />
          <meshStandardMaterial
            color={carriageColor}
            roughness={0.48}
            metalness={0.35}
          />
        </mesh>
        {PRONG_ANGLES.map((angle, i) => (
          <group key={i} rotation={[0, angle, 0]}>
            <group
              ref={(el) => {
                prongRefs.current[i] = el
              }}
              position={[0.14, -0.04, 0]}
            >
              {/* Upper arm */}
              <mesh position={[0.1, -0.18, 0]} rotation={[0, 0, 0.35]}>
                <boxGeometry args={[0.055, 0.38, 0.055]} />
                <meshStandardMaterial
                  color={prongColor}
                  roughness={0.42}
                  metalness={0.45}
                />
              </mesh>
              {/* Lower inward tip */}
              <mesh position={[0.05, -0.44, 0]} rotation={[0, 0, -0.45]}>
                <boxGeometry args={[0.05, 0.26, 0.05]} />
                <meshStandardMaterial
                  color={prongColor}
                  roughness={0.42}
                  metalness={0.45}
                />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  )
}
