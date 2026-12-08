import { useEffect, useMemo, useRef } from "react"
import { useFrame, type ThreeEvent } from "@react-three/fiber"
import { Billboard } from "@react-three/drei"
import {
  BallCollider,
  RigidBody,
  type RapierRigidBody,
} from "@react-three/rapier"
import {
  siCss,
  siDocker,
  siFigma,
  siGit,
  siGraphql,
  siHtml5,
  siJavascript,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siReact,
  siSupabase,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from "simple-icons"
import {
  CanvasTexture,
  LinearFilter,
  Plane,
  SRGBColorSpace,
  Vector3,
} from "three"
import type { ToolItem } from "../../../data/tools"
import type { ThreeTheme } from "../../../hooks/useThreeTheme"

const DYNAMIC = 0 as Parameters<RapierRigidBody["setBodyType"]>[0]
const KINEMATIC_POSITION = 2 as Parameters<RapierRigidBody["setBodyType"]>[0]
const SPHERE_RADIUS = 0.52

const ICON_MAP: Record<string, SimpleIcon> = {
  typescript: siTypescript,
  javascript: siJavascript,
  react: siReact,
  nextjs: siNextdotjs,
  html: siHtml5,
  css: siCss,
  tailwind: siTailwindcss,
  nodejs: siNodedotjs,
  php: siPhp,
  mysql: siMysql,
  graphql: siGraphql,
  docker: siDocker,
  supabase: siSupabase,
  figma: siFigma,
  git: siGit,
}

function makeSphereDecalTexture(
  slug: string,
  name: string,
  displayFont = true,
) {
  const size = 512
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("2D canvas context unavailable")

  ctx.clearRect(0, 0, size, size)

  // Subtle circular backing disc for crisp legibility over the two-tone seam
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, 206, 0, Math.PI * 2)
  ctx.fillStyle = "rgba(248, 247, 243, 0.92)"
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = "rgba(20, 28, 32, 0.14)"
  ctx.stroke()

  const icon = ICON_MAP[slug]
  ctx.fillStyle = "#141C20"

  if (icon) {
    const iconSize = 176
    const scale = iconSize / 24
    ctx.save()
    ctx.translate(size / 2 - iconSize / 2, size / 2 - iconSize / 2 - 42)
    ctx.scale(scale, scale)
    ctx.fill(new Path2D(icon.path))
    ctx.restore()
  } else {
    // Clean monogram fallback when a specific icon slug is absent
    const monogram = name
      .split(/\s+/)
      .map((part) => part[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase()
    ctx.font = displayFont
      ? '700 112px "Space Grotesk", sans-serif'
      : "700 112px Arial, sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(monogram, size / 2, size / 2 - 36)
  }

  // Tool short name cleanly rendered beneath the icon
  const fontSize = name.length > 10 ? 40 : 46
  ctx.font = displayFont
    ? `600 ${fontSize}px "Space Grotesk", sans-serif`
    : `600 ${fontSize}px Arial, sans-serif`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillStyle = "#141C20"
  ctx.fillText(name, size / 2, size / 2 + 106, size - 130)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

export default function ToolBody({
  tool,
  index,
  totalTools = 10,
  boundsX = 4.5,
  floorY = -2.2,
  columns = 5,
  theme,
  selected,
  dimmed,
  onSelect,
  resetSignal,
  shakeSignal,
  gravityMode,
  capturedByClaw = false,
  clawAnchorRef,
  onPositionUpdate,
}: {
  tool: ToolItem
  index: number
  totalTools?: number
  boundsX?: number
  floorY?: number
  columns?: number
  theme: ThreeTheme
  selected: boolean
  dimmed: boolean
  onSelect: (id: string) => void
  resetSignal: number
  shakeSignal: number
  gravityMode: "down" | "zero" | "flip"
  capturedByClaw?: boolean
  clawAnchorRef?: React.RefObject<Vector3>
  onPositionUpdate?: (slug: string, pos: { x: number; y: number; z: number }) => void
}) {
  const body = useRef<RapierRigidBody>(null)
  const drag = useRef({
    active: false,
    pointerId: -1,
    capture: null as { releasePointerCapture?: (id: number) => void } | null,
    offset: new Vector3(),
    target: new Vector3(),
    previous: new Vector3(),
    velocity: new Vector3(),
    startedAt: 0,
    startX: 0,
    startY: 0,
    lastTime: 0,
  })
  const planePoint = useRef(new Vector3())
  const dragPlane = useRef(new Plane(new Vector3(0, 0, 1), 0))
  const driftClock = useRef(0)

  const decalTexture = useMemo(
    () =>
      makeSphereDecalTexture(
        tool.slug,
        tool.name,
        document.fonts.check('600 16px "Space Grotesk"'),
      ),
    [tool.name, tool.slug],
  )

  useEffect(() => () => decalTexture.dispose(), [decalTexture])

  useEffect(() => {
    const rigidBody = body.current
    if (!rigidBody) return
    const span = Math.max(1.2, (boundsX - 0.75) * 2)
    const t = totalTools > 1 ? index / (totalTools - 1) : 0.5
    const x = -span / 2 + t * span + (Math.random() - 0.5) * 0.35
    const y = floorY + 0.65 + (index % 2) * 0.45 + Math.random() * 0.25
    const z = (Math.random() - 0.5) * 0.28
    rigidBody.setBodyType(DYNAMIC, true)
    rigidBody.setTranslation({ x, y, z }, true)
    rigidBody.setLinvel(
      {
        x: (Math.random() - 0.5) * 1.4,
        y: -0.4,
        z: (Math.random() - 0.5) * 0.4,
      },
      true,
    )
    rigidBody.setAngvel({ x: 0, y: 0, z: (Math.random() - 0.5) * 2 }, true)
    rigidBody.wakeUp()
  }, [boundsX, floorY, index, resetSignal, totalTools])

  useEffect(() => {
    if (!shakeSignal) return
    const rigidBody = body.current
    if (!rigidBody) return
    const span = Math.max(1.2, (boundsX - 0.75) * 2)
    const t = totalTools > 1 ? index / (totalTools - 1) : 0.5
    const x = -span / 2 + t * span + (Math.random() - 0.5) * 0.5
    const y = floorY + 0.7 + (index % 2) * 0.5 + Math.random() * 0.2
    const z = (Math.random() - 0.5) * 0.35
    rigidBody.setBodyType(DYNAMIC, true)
    rigidBody.setTranslation({ x, y, z }, true)
    rigidBody.setLinvel(
      {
        x: (Math.random() - 0.5) * 2.2,
        y: -0.6,
        z: (Math.random() - 0.5) * 0.5,
      },
      true,
    )
    rigidBody.setAngvel({ x: 0, y: 0, z: (Math.random() - 0.5) * 3 }, true)
    rigidBody.wakeUp()
  }, [boundsX, floorY, index, shakeSignal, totalTools])

  const beginDrag = (event: ThreeEvent<PointerEvent>) => {
    const rigidBody = body.current
    if (!rigidBody) return
    event.stopPropagation()
    const position = rigidBody.translation()
    const dragState = drag.current
    dragState.offset.set(
      event.point.x - position.x,
      event.point.y - position.y,
      0,
    )
    dragState.target.set(position.x, position.y, 0)
    dragState.previous.copy(dragState.target)
    dragState.velocity.set(0, 0, 0)
    dragState.pointerId = event.pointerId
    dragState.startedAt = performance.now()
    dragState.startX = event.nativeEvent.clientX
    dragState.startY = event.nativeEvent.clientY
    dragState.lastTime = dragState.startedAt
    dragState.active = true

    const target = event.target as unknown as {
      setPointerCapture?: (pointerId: number) => void
      releasePointerCapture?: (pointerId: number) => void
    }
    dragState.capture = target
    target.setPointerCapture?.(event.pointerId)
    rigidBody.setBodyType(KINEMATIC_POSITION, true)
    rigidBody.setNextKinematicTranslation(position)
    document.body.style.cursor = "grabbing"
  }

  const finishDrag = (event?: ThreeEvent<PointerEvent>) => {
    const rigidBody = body.current
    const dragState = drag.current
    if (!rigidBody || !dragState.active) return
    dragState.active = false
    try {
      dragState.capture?.releasePointerCapture?.(dragState.pointerId)
    } catch {
      /* The browser may already have released capture. */
    }
    dragState.capture = null

    const elapsed = performance.now() - dragState.startedAt
    const moved = event
      ? Math.hypot(
          event.nativeEvent.clientX - dragState.startX,
          event.nativeEvent.clientY - dragState.startY,
        )
      : 100
    const isClick = moved < 6 && elapsed < 250
    if (isClick) onSelect(tool.slug)

    const maxSpeed = 14
    if (dragState.velocity.length() > maxSpeed)
      dragState.velocity.setLength(maxSpeed)
    rigidBody.setBodyType(DYNAMIC, true)
    rigidBody.setLinvel(
      { x: dragState.velocity.x, y: dragState.velocity.y, z: 0 },
      true,
    )
    if (isClick) {
      rigidBody.applyImpulse(
        { x: (Math.random() - 0.5) * 1.2, y: 4.5, z: 0 },
        true,
      )
    }
    document.body.style.cursor = "grab"
  }

  useEffect(() => {
    const release = () => finishDrag()
    window.addEventListener("pointerup", release)
    window.addEventListener("pointercancel", release)
    return () => {
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      document.body.style.cursor = ""
    }
    // The handler only reads refs and the stable callback props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const rigidBody = body.current
    if (!rigidBody) return
    if (capturedByClaw) {
      rigidBody.setBodyType(KINEMATIC_POSITION, true)
    } else {
      rigidBody.setBodyType(DYNAMIC, true)
      rigidBody.wakeUp()
    }
  }, [capturedByClaw])

  useFrame((state, delta) => {
    if (!body.current) return
    const currentPos = body.current.translation()
    onPositionUpdate?.(tool.slug, currentPos)

    if (capturedByClaw && clawAnchorRef?.current) {
      body.current.setNextKinematicTranslation({
        x: clawAnchorRef.current.x,
        y: clawAnchorRef.current.y - 0.56,
        z: 0,
      })
      return
    }

    if (!drag.current.active) {
      if (gravityMode === "zero") {
        driftClock.current += delta
        if (driftClock.current > 0.35) {
          driftClock.current = 0
          const angle = performance.now() * 0.001 + index * 2.4
          body.current.applyImpulse(
            { x: Math.cos(angle) * 0.025, y: Math.sin(angle) * 0.025, z: 0 },
            true,
          )
        }
      }
      return
    }
    const currentPosition = body.current.translation()
    state.raycaster.setFromCamera(state.pointer, state.camera)
    const hit = state.raycaster.ray.intersectPlane(
      dragPlane.current,
      planePoint.current,
    )
    if (!hit) return

    const now = performance.now()
    const dt = Math.max((now - drag.current.lastTime) / 1000, 0.001)
    drag.current.target.set(
      Math.max(-6, Math.min(6, hit.x - drag.current.offset.x)),
      Math.max(-3.2, Math.min(3.6, hit.y - drag.current.offset.y)),
      0,
    )
    drag.current.velocity
      .subVectors(drag.current.target, drag.current.previous)
      .divideScalar(dt)
    drag.current.previous.copy(drag.current.target)
    drag.current.lastTime = now
    body.current.setNextKinematicTranslation({
      x: drag.current.target.x,
      y: drag.current.target.y,
      z: currentPosition.z,
    })
  })

  return (
    <RigidBody
      ref={body}
      type="dynamic"
      position={[
        ((index % columns) - (columns - 1) / 2) * 1.32,
        0.72 + Math.floor(index / columns) * 1.08,
        0,
      ]}
      colliders={false}
      linearDamping={0.28}
      angularDamping={0.6}
      restitution={0.42}
      friction={0.65}
      ccd
      canSleep
      enabledTranslations={[true, true, false]}
      enabledRotations={[false, false, true]}
    >
      <BallCollider args={[SPHERE_RADIUS]} />
      <group
        onPointerDown={beginDrag}
        onPointerUp={(event) => finishDrag(event)}
        onPointerCancel={() => finishDrag()}
        onPointerOver={() => {
          document.body.style.cursor = "grab"
        }}
        onPointerOut={() => {
          if (!drag.current.active) document.body.style.cursor = ""
        }}
      >
        {/* Upper hemisphere: muted matte dove/slate with subtle frosted sheen */}
        <mesh castShadow receiveShadow>
          <sphereGeometry
            args={[SPHERE_RADIUS, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshPhysicalMaterial
            color="#7E8C99"
            roughness={0.35}
            metalness={0.04}
            clearcoat={0.22}
            clearcoatRoughness={0.4}
            transparent={dimmed}
            opacity={dimmed ? 0.58 : 1}
          />
        </mesh>

        {/* Lower hemisphere: warm matte off-white */}
        <mesh castShadow receiveShadow>
          <sphereGeometry
            args={[
              SPHERE_RADIUS,
              32,
              32,
              0,
              Math.PI * 2,
              Math.PI / 2,
              Math.PI / 2,
            ]}
          />
          <meshStandardMaterial
            color="#F2F0EA"
            roughness={0.48}
            metalness={0.02}
            transparent={dimmed}
            opacity={dimmed ? 0.58 : 1}
          />
        </mesh>

        {/* Equator seam ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[SPHERE_RADIUS + 0.004, 0.013, 12, 48]} />
          <meshStandardMaterial
            color="#363E45"
            roughness={0.6}
            metalness={0.1}
            transparent={dimmed}
            opacity={dimmed ? 0.58 : 1}
          />
        </mesh>

        {/* Selection highlight ring */}
        {selected && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[SPHERE_RADIUS + 0.035, 0.02, 12, 48]} />
            <meshStandardMaterial
              color={theme.accent}
              roughness={0.5}
              metalness={0.05}
            />
          </mesh>
        )}

        {/* Always upright, camera-facing logo decal */}
        <Billboard follow lockX={false} lockY={false} lockZ={false}>
          <mesh position={[0, 0, SPHERE_RADIUS + 0.04]}>
            <planeGeometry args={[0.7, 0.7]} />
            <meshBasicMaterial
              map={decalTexture}
              transparent
              toneMapped={false}
              opacity={dimmed ? 0.62 : 1}
              depthWrite={false}
            />
          </mesh>
        </Billboard>
      </group>
    </RigidBody>
  )
}
