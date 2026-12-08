import { useEffect, useRef, type RefObject } from "react"
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber"
import {
  BallCollider,
  CuboidCollider,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier"
import { Plane, Vector3, type PointLight } from "three"
import useThreeTheme from "../../../hooks/useThreeTheme"
import { scrollY, scrollVelocity } from "../../../lib/scroll"
import Badge from "./Badge"
import Band from "./Band"
import StudioLighting from "../StudioLighting"

// Rapier's enum is not re-exported by @react-three/rapier; these are its
// stable numeric members (Dynamic = 0, KinematicPositionBased = 2).
type BodyType = Parameters<RapierRigidBody["setBodyType"]>[0]
const DYNAMIC = 0 as BodyType
const KINEMATIC_POSITION = 2 as BodyType

const ANCHOR_Y = 3.75
const ROPE_SEGMENT_LENGTH = 0.55
const DRAG_LIMIT_X = 3.2
const DRAG_MIN_Y = -0.8
const DRAG_MAX_Y = 4.2

interface LanyardSceneProps {
  name: string
  role: string
  idNumber: string
  avatarSrc?: string
  onReady?: () => void
}

export default function LanyardScene({
  name,
  role,
  idNumber,
  avatarSrc,
}: LanyardSceneProps) {
  const theme = useThreeTheme()
  const { camera, size } = useThree()

  const anchor = useRef<RapierRigidBody>(null)
  const j1 = useRef<RapierRigidBody>(null)
  const j2 = useRef<RapierRigidBody>(null)
  const j3 = useRef<RapierRigidBody>(null)
  const card = useRef<RapierRigidBody>(null)

  // Three rope joints + one spherical joint at the badge clip.
  useRopeJoint(
    anchor as RefObject<RapierRigidBody>,
    j1 as RefObject<RapierRigidBody>,
    [[0, 0, 0], [0, 0, 0], ROPE_SEGMENT_LENGTH],
  )
  useRopeJoint(
    j1 as RefObject<RapierRigidBody>,
    j2 as RefObject<RapierRigidBody>,
    [[0, 0, 0], [0, 0, 0], ROPE_SEGMENT_LENGTH],
  )
  useRopeJoint(
    j2 as RefObject<RapierRigidBody>,
    j3 as RefObject<RapierRigidBody>,
    [[0, 0, 0], [0, 0, 0], ROPE_SEGMENT_LENGTH],
  )
  useSphericalJoint(
    j3 as RefObject<RapierRigidBody>,
    card as RefObject<RapierRigidBody>,
    [[0, 0, 0], [0, 1.485, 0]],
  )

  const drag = useRef({
    active: false,
    pointerId: -1,
    capture: null as { releasePointerCapture?: (id: number) => void } | null,
    offset: new Vector3(),
    target: new Vector3(),
    previous: new Vector3(),
    velocity: new Vector3(),
    lastTime: 0,
  })

  const plane = useRef(new Plane())
  const hitPoint = useRef(new Vector3())
  const normal = useRef(new Vector3(0, 0, 1))
  const windClock = useRef(0)
  const introDone = useRef(false)
  const cameraBaseY = useRef(0.5)
  const cursorLightRef = useRef<PointLight>(null)

  useEffect(() => {
    const compact = size.width < 480
    const z = 10.5
    cameraBaseY.current = compact ? 0.85 : 1.15
    camera.position.set(0, cameraBaseY.current, z)
    if ("fov" in camera) {
      camera.fov = 24
      camera.updateProjectionMatrix()
    }
    camera.lookAt(0, 1.15, 0)
  }, [camera, size.width])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (introDone.current) return
      introDone.current = true
      card.current?.applyImpulse({ x: 1.4, y: 0.2, z: 0 }, true)
    }, 650)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(
    () => () => {
      document.body.style.cursor = ""
    },
    [],
  )

  const beginDrag = (event: ThreeEvent<PointerEvent>) => {
    const body = card.current
    if (!body) return
    event.stopPropagation()

    const position = body.translation()
    drag.current.offset
      .copy(event.point)
      .sub(new Vector3(position.x, position.y, position.z))
    drag.current.target.set(position.x, position.y, position.z)
    drag.current.previous.copy(drag.current.target)
    drag.current.velocity.set(0, 0, 0)
    drag.current.lastTime = performance.now()
    drag.current.active = true
    drag.current.pointerId = event.pointerId

    const target = event.target as unknown as {
      setPointerCapture?: (id: number) => void
      releasePointerCapture?: (id: number) => void
    }
    drag.current.capture = target
    target.setPointerCapture?.(event.pointerId)

    body.setBodyType(KINEMATIC_POSITION, true)
    body.setNextKinematicTranslation(position)
    document.body.style.cursor = "grabbing"
  }

  const endDrag = () => {
    const body = card.current
    if (!body) return
    const state = drag.current
    if (!state.active) return
    state.active = false

    try {
      state.capture?.releasePointerCapture?.(state.pointerId)
    } catch {
      /* pointer already released */
    }
    state.capture = null
    const max = 18
    if (state.velocity.lengthSq() > max * max) state.velocity.setLength(max)
    body.setBodyType(DYNAMIC, true)
    body.setLinvel(
      {
        x: state.velocity.x,
        y: state.velocity.y + 1.5,
        z: state.velocity.z,
      },
      true,
    )
    j1.current?.wakeUp()
    j2.current?.wakeUp()
    j3.current?.wakeUp()
    document.body.style.cursor = "grab"
  }

  useEffect(() => {
    const release = () => endDrag()
    window.addEventListener("pointerup", release)
    window.addEventListener("pointercancel", release)
    return () => {
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
    }
    // `endDrag` only reads refs; it is safe to bind once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame((state, delta) => {
    const body = card.current
    const anchorBody = anchor.current
    if (!body) return

    const weather = Math.min(delta, 0.05)
    const scrollDenominator = Math.max(1, 0.6 * window.innerHeight)
    const p = Math.min(1, Math.max(0, scrollY.get() / scrollDenominator))

    // The strap anchor is yanked upward as the hero scrolls away.
    if (anchorBody) {
      anchorBody.setNextKinematicTranslation({
        x: 0,
        y: ANCHOR_Y + p * 3,
        z: 0,
      })
    }

    // Subtle camera follow; the badge stays centred.
    camera.position.y = cameraBaseY.current - p * 0.8
    camera.lookAt(0, 1.15 - p * 0.4, 0)

    // Smoothly track cursor for live specular sheen across the badge & strap
    if (cursorLightRef.current) {
      const targetX = state.pointer.x * 3.2
      const targetY = state.pointer.y * 2.4 + 0.9
      const lerpFactor = 1 - Math.exp(-10 * weather)
      cursorLightRef.current.position.x +=
        (targetX - cursorLightRef.current.position.x) * lerpFactor
      cursorLightRef.current.position.y +=
        (targetY - cursorLightRef.current.position.y) * lerpFactor
    }

    if (drag.current.active) {
      const position = body.translation()
      plane.current.setFromNormalAndCoplanarPoint(
        normal.current,
        new Vector3(position.x, position.y, position.z),
      )
      state.raycaster.setFromCamera(state.pointer, state.camera)
      const hit = state.raycaster.ray.intersectPlane(
        plane.current,
        hitPoint.current,
      )

      if (hit) {
        drag.current.target.set(
          Math.max(-DRAG_LIMIT_X, Math.min(DRAG_LIMIT_X, hit.x - drag.current.offset.x)),
          Math.max(DRAG_MIN_Y, Math.min(DRAG_MAX_Y, hit.y - drag.current.offset.y)),
          position.z,
        )

        const now = performance.now()
        const dt = Math.max((now - drag.current.lastTime) / 1000, 0.001)
        drag.current.velocity
          .subVectors(drag.current.target, drag.current.previous)
          .divideScalar(dt)
        drag.current.previous.copy(drag.current.target)
        drag.current.lastTime = now

        body.setNextKinematicTranslation({
          x: drag.current.target.x,
          y: drag.current.target.y,
          z: drag.current.target.z,
        })
        j1.current?.wakeUp()
        j2.current?.wakeUp()
        j3.current?.wakeUp()
      }
    } else {
      // A gentle wind impulse from page scroll (throttled, mobile-friendly).
      windClock.current += weather
      const velocity = scrollVelocity.get()
      if (windClock.current > 0.08 && Math.abs(velocity) > 0.12) {
        windClock.current = 0
        body.applyImpulse(
          { x: -velocity * 0.22, y: 0.02, z: 0 },
          true,
        )
      }
    }
  })

  return (
    <>
      <StudioLighting resolution={size.width < 768 ? 128 : 256} />
      <pointLight
        ref={cursorLightRef}
        position={[0, 1, 2.2]}
        intensity={theme.isDark ? 4.5 : 3.2}
        distance={9}
        decay={1.8}
        color={theme.isDark ? "#fffaf0" : "#ffffff"}
      />

      <RigidBody
        ref={anchor}
        type="kinematicPosition"
        position={[0, ANCHOR_Y, 0]}
        colliders={false}
        canSleep={false}
      />

      {[j1, j2, j3].map((ref, index) => (
        <RigidBody
          key={index}
          ref={ref}
          type="dynamic"
          position={[0, ANCHOR_Y - (index + 1) * ROPE_SEGMENT_LENGTH, 0]}
          colliders={false}
          linearDamping={2}
          angularDamping={2}
          canSleep
        >
          <BallCollider args={[0.1]} />
        </RigidBody>
      ))}

      <RigidBody
        ref={card}
        type="dynamic"
        position={[0, 0.615, 0]}
        colliders={false}
        linearDamping={2}
        angularDamping={2}
        canSleep
      >
        <CuboidCollider args={[0.945, 1.485, 0.04]} />
        <Badge
          name={name}
          role={role}
          idNumber={idNumber}
          avatarSrc={avatarSrc}
          onPointerDown={beginDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
      </RigidBody>

      <Band
        bodies={[anchor, j1, j2, j3, card]}
        color={theme.lanyard}
        lineWidth={size.width < 768 ? 11 : 16}
      />
    </>
  )
}
