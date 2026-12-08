import { useCallback, useEffect, useRef, useState } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import {
  BallCollider,
  CuboidCollider,
  RigidBody,
  type RapierRigidBody,
} from "@react-three/rapier"
import { Plane, Vector3 } from "three"
import type { ToolItem } from "../../../data/tools"
import useThreeTheme from "../../../hooks/useThreeTheme"
import StudioLighting from "../StudioLighting"
import ClawRig, { type ClawPhase } from "./ClawRig"
import ToolBody from "./ToolBody"

export type GravityMode = "down" | "zero" | "flip"

export default function ToolsScene({
  tools,
  selectedId,
  onSelect,
  gravityMode,
  resetSignal,
  shakeSignal,
  releaseTrigger = 0,
  moveDirRef,
  grabSignal,
  onClawCapture,
  onClawPhaseChange,
}: {
  tools: ToolItem[]
  selectedId: string | null
  onSelect: (id: string | null, viaClaw?: boolean) => void
  gravityMode: GravityMode
  resetSignal: number
  shakeSignal: number
  releaseTrigger?: number
  moveDirRef: React.RefObject<-1 | 0 | 1>
  grabSignal: number
  onClawCapture?: (slug: string | null) => void
  onClawPhaseChange?: (phase: ClawPhase) => void
}) {
  const theme = useThreeTheme()
  const { camera, gl, size, viewport } = useThree()
  const cursor = useRef<RapierRigidBody>(null)
  const pointerActive = useRef(false)
  const pointerPlane = useRef(new Plane(new Vector3(0, 0, 1), 0))
  const pointerPoint = useRef(new Vector3())
  const spherePositionsRef = useRef<Map<string, Vector3>>(new Map())
  const clawAnchorRef = useRef<Vector3>(new Vector3(0, 1, 0))
  const [capturedSlug, setCapturedSlug] = useState<string | null>(null)
  const compact = size.width < 768
  const width = viewport.width
  const height = viewport.height
  const bottom = -height / 2 + 0.1

  const handlePositionUpdate = useCallback(
    (slug: string, pos: { x: number; y: number; z: number }) => {
      let vec = spherePositionsRef.current.get(slug)
      if (!vec) {
        vec = new Vector3()
        spherePositionsRef.current.set(slug, vec)
      }
      vec.set(pos.x, pos.y, pos.z)
    },
    [],
  )

  const handleCapture = useCallback(
    (slug: string | null) => {
      setCapturedSlug(slug)
      onClawCapture?.(slug)
    },
    [onClawCapture],
  )

  useEffect(() => {
    const onMove = () => {
      pointerActive.current = true
    }
    const onLeave = () => {
      pointerActive.current = false
    }
    gl.domElement.addEventListener("pointermove", onMove, { passive: true })
    gl.domElement.addEventListener("pointerleave", onLeave)
    return () => {
      gl.domElement.removeEventListener("pointermove", onMove)
      gl.domElement.removeEventListener("pointerleave", onLeave)
    }
  }, [gl])

  useEffect(() => {
    camera.position.set(0, 0.05, compact ? 16 : 12)
    camera.lookAt(0, 0, 0)
    if ("fov" in camera) {
      camera.fov = compact ? 25 : 24
      camera.updateProjectionMatrix()
    }
  }, [camera, compact])

  useEffect(
    () => () => {
      document.body.style.cursor = ""
    },
    [],
  )

  useFrame((state) => {
    if (!pointerActive.current || !cursor.current) return
    state.raycaster.setFromCamera(state.pointer, state.camera)
    const point = state.raycaster.ray.intersectPlane(
      pointerPlane.current,
      pointerPoint.current,
    )
    if (!point) return
    cursor.current.setNextKinematicTranslation({
      x: Math.max(-width / 2 + 0.35, Math.min(width / 2 - 0.35, point.x)),
      y: Math.max(bottom + 0.4, Math.min(height / 2 - 0.4, point.y)),
      z: 0,
    })
  })

  return (
    <>
      <StudioLighting resolution={compact ? 128 : 256} />

      <RigidBody type="fixed" colliders={false} position={[0, bottom, 0]}>
        <CuboidCollider args={[width / 2, 0.2, 0.6]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[-width / 2, 0, 0]}>
        <CuboidCollider args={[0.2, height / 2, 0.6]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[width / 2, 0, 0]}>
        <CuboidCollider args={[0.2, height / 2, 0.6]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[0, height / 2, 0]}>
        <CuboidCollider args={[width / 2, 0.2, 0.6]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[0, 0, -0.8]}>
        <CuboidCollider args={[width / 2, height / 2, 0.08]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[0, 0, 0.8]}>
        <CuboidCollider args={[width / 2, height / 2, 0.08]} />
      </RigidBody>

      <RigidBody
        ref={cursor}
        type="kinematicPosition"
        position={[0, 0, 0]}
        colliders={false}
        canSleep={false}
      >
        <BallCollider args={[0.48]} />
      </RigidBody>

      <ClawRig
        width={width}
        height={height}
        bottom={bottom}
        theme={theme}
        moveDirRef={moveDirRef}
        grabSignal={grabSignal}
        releaseSignal={resetSignal + shakeSignal + releaseTrigger}
        spherePositionsRef={spherePositionsRef}
        clawAnchorRef={clawAnchorRef}
        capturedSlug={capturedSlug}
        onCapture={handleCapture}
        onSelect={(slug) => onSelect(slug, true)}
        onPhaseChange={onClawPhaseChange}
      />

      {tools.map((tool, index) => {
        const selected = selectedId === tool.slug
        return (
          <ToolBody
            key={tool.slug}
            tool={tool}
            index={index}
            totalTools={tools.length}
            boundsX={width / 2}
            floorY={bottom}
            columns={compact ? 3 : 5}
            theme={theme}
            selected={selected}
            dimmed={Boolean(selectedId && !selected)}
            onSelect={(id) => onSelect(id === selectedId ? null : id, false)}
            resetSignal={resetSignal}
            shakeSignal={shakeSignal}
            gravityMode={gravityMode}
            capturedByClaw={capturedSlug === tool.slug}
            clawAnchorRef={clawAnchorRef}
            onPositionUpdate={handlePositionUpdate}
          />
        )
      })}
    </>
  )
}
