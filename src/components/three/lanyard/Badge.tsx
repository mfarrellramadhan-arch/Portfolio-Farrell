import { useEffect, useMemo, useRef, useState } from "react"
import { RoundedBox } from "@react-three/drei"
import { useThree, type ThreeEvent } from "@react-three/fiber"
import { Color, MeshStandardMaterial, type Texture } from "three"
import useThreeTheme from "../../../hooks/useThreeTheme"
import { asset } from "../../../lib/asset"
import MatteMaterial from "../materials"
import {
  loadAvatar,
  makeBadgeBackTexture,
  makeBadgeTexture,
} from "../textures"

export interface BadgeProps {
  name: string
  role: string
  idNumber: string
  avatarSrc?: string
  onPointerDown: (event: ThreeEvent<PointerEvent>) => void
  onPointerMove?: (event: ThreeEvent<PointerEvent>) => void
  onPointerUp: (event: ThreeEvent<PointerEvent>) => void
  onPointerCancel: (event: ThreeEvent<PointerEvent>) => void
}

interface BadgeTextures {
  front: Texture
  back: Texture
}

export default function Badge({
  name,
  role,
  idNumber,
  avatarSrc,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: BadgeProps) {
  const theme = useThreeTheme()
  const maxAnisotropy = useThree((s) => s.gl.capabilities.getMaxAnisotropy())
  const [textures, setTextures] = useState<BadgeTextures | null>(null)
  const cacheRef = useRef<{ light?: BadgeTextures; dark?: BadgeTextures }>({})
  const avatarRef = useRef<HTMLImageElement | null | undefined>(undefined)

  const avatarUrl = useMemo(
    () => (avatarSrc ? asset(avatarSrc.replace(/^\/+/, "")) : undefined),
    [avatarSrc],
  )

  // Clear cache if identity props change
  useEffect(() => {
    const prev = cacheRef.current
    prev.light?.front.dispose()
    prev.light?.back.dispose()
    prev.dark?.front.dispose()
    prev.dark?.back.dispose()
    cacheRef.current = {}
    avatarRef.current = undefined
  }, [avatarUrl, idNumber, name, role])

  useEffect(() => {
    let cancelled = false

    async function draw() {
      try {
        await Promise.all([
          document.fonts.ready,
          document.fonts.load('600 48px "Space Grotesk"'),
        ])
      } catch {
        /* proceed with fallback fonts */
      }
      if (avatarRef.current === undefined) {
        avatarRef.current = await loadAvatar(avatarUrl)
      }
      if (cancelled) return

      if (!cacheRef.current.light) {
        const lightShared = {
          name,
          role,
          idNumber,
          isDark: false,
          paper: new Color("#F7F7F5"),
          ink: new Color("#141414"),
          accent: new Color("#C86D51"),
          surface: new Color("#E5E5E0"),
          muted: new Color("#6F7378"),
          avatar: avatarRef.current,
          maxAnisotropy,
        }
        cacheRef.current.light = {
          front: makeBadgeTexture(lightShared),
          back: makeBadgeBackTexture(lightShared),
        }
      }

      if (!cacheRef.current.dark) {
        const darkShared = {
          name,
          role,
          idNumber,
          isDark: true,
          paper: new Color("#1E1F22"),
          ink: new Color("#F4F4F2"),
          accent: new Color("#D97A5C"),
          surface: new Color("#34363B"),
          muted: new Color("#9AA0A6"),
          avatar: avatarRef.current,
          maxAnisotropy,
        }
        cacheRef.current.dark = {
          front: makeBadgeTexture(darkShared),
          back: makeBadgeBackTexture(darkShared),
        }
      }

      const key = theme.isDark ? "dark" : "light"
      setTextures(cacheRef.current[key] ?? null)
    }

    void draw()
    return () => {
      cancelled = true
    }
  }, [avatarUrl, idNumber, name, role, theme.isDark])

  useEffect(
    () => () => {
      const prev = cacheRef.current
      prev.light?.front.dispose()
      prev.light?.back.dispose()
      prev.dark?.front.dispose()
      prev.dark?.back.dispose()
      cacheRef.current = {}
    },
    [],
  )

  const faceMaterial = useMemo(() => {
    const material = new MeshStandardMaterial({
      roughness: 0.62,
      metalness: 0.08,
      envMapIntensity: 0.42,
    })
    return material
  }, [])

  useEffect(() => () => faceMaterial.dispose(), [faceMaterial])
  useEffect(() => {
    faceMaterial.map = textures?.front ?? null
    faceMaterial.needsUpdate = true
  }, [faceMaterial, textures])

  const backMaterial = useMemo(() => {
    const material = new MeshStandardMaterial({
      roughness: 0.62,
      metalness: 0.08,
      envMapIntensity: 0.42,
    })
    return material
  }, [])

  useEffect(() => () => backMaterial.dispose(), [backMaterial])
  useEffect(() => {
    backMaterial.map = textures?.back ?? null
    backMaterial.needsUpdate = true
  }, [backMaterial, textures])

  return (
    <group
      scale={1.35}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = "grab"
      }}
      onPointerOut={() => {
        document.body.style.cursor = ""
      }}
    >
      <RoundedBox args={[1.4, 2.2, 0.04]} radius={0.06} smoothness={4}>
        <MatteMaterial preset="softPlastic" color={theme.badge} />
      </RoundedBox>

      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[1.3, 1.95]} />
        <primitive object={faceMaterial} attach="material" />
      </mesh>

      <mesh position={[0, 0, -0.021]} rotation-y={Math.PI}>
        <planeGeometry args={[1.3, 1.95]} />
        <primitive object={backMaterial} attach="material" />
      </mesh>

      {/* Brushed clip + ring at the top edge. */}
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[0.42, 0.08, 0.07]} />
        <MatteMaterial preset="brushedMetal" color={theme.line} />
      </mesh>
      <mesh position={[0, 1.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.028, 14, 28]} />
        <MatteMaterial preset="brushedMetal" color={theme.line} />
      </mesh>

      {/* Punched hole detail on the face. */}
      <mesh position={[0, 0.92, 0.024]}>
        <circleGeometry args={[0.035, 20]} />
        <MatteMaterial preset="rubber" color={theme.ink} />
      </mesh>
    </group>
  )
}
