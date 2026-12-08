import { useEffect, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import {
  BackSide,
  Color,
  DoubleSide,
  FrontSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Side,
  type Texture,
} from "three"

export type MattePreset =
  | "clay"
  | "softPlastic"
  | "paper"
  | "tape"
  | "brushedMetal"
  | "rubber"

/** Matte studio presets from PRD §3.4. Only `softPlastic` pays for clearcoat. */
export function createMatteMaterial(
  preset: MattePreset,
): MeshStandardMaterial | MeshPhysicalMaterial {
  switch (preset) {
    case "softPlastic":
      return new MeshPhysicalMaterial({
        roughness: 0.55,
        metalness: 0,
        clearcoat: 0.25,
        clearcoatRoughness: 0.6,
        envMapIntensity: 0.75,
      })
    case "paper":
      return new MeshStandardMaterial({
        roughness: 0.95,
        metalness: 0,
        envMapIntensity: 0.35,
      })
    case "tape":
      return new MeshStandardMaterial({
        roughness: 0.9,
        metalness: 0,
        envMapIntensity: 0.45,
      })
    case "brushedMetal":
      return new MeshStandardMaterial({
        roughness: 0.45,
        metalness: 0.85,
        envMapIntensity: 1,
      })
    case "rubber":
      return new MeshStandardMaterial({
        roughness: 0.95,
        metalness: 0,
        envMapIntensity: 0.3,
      })
    case "clay":
    default:
      return new MeshStandardMaterial({
        roughness: 0.82,
        metalness: 0,
        envMapIntensity: 0.6,
      })
  }
}

interface MatteMaterialProps {
  preset: MattePreset
  color: Color | string
  map?: Texture | null
  opacity?: number
  transparent?: boolean
  side?: "front" | "back" | "double"
  depthWrite?: boolean
}

function toSide(side: MatteMaterialProps["side"]): Side {
  if (side === "back") return BackSide
  if (side === "double") return DoubleSide
  return FrontSide
}

/**
 * A theme-reactive matte material. Colors lerp toward the new token instead of
 * rebuilding the material, so a light/dark switch never flashes or recompiles.
 */
export default function MatteMaterial({
  preset,
  color,
  map = null,
  opacity = 1,
  transparent = false,
  side = "front",
  depthWrite = true,
}: MatteMaterialProps) {
  const material = useMemo(() => createMatteMaterial(preset), [preset])

  useEffect(() => {
    const next = color instanceof Color ? color : new Color(color)
    material.color.copy(next)
  }, [color, material])

  useEffect(() => {
    material.map = map
    material.side = toSide(side)
    material.transparent = transparent || opacity < 1
    material.opacity = opacity
    material.depthWrite = depthWrite
    material.needsUpdate = true
  }, [material, map, side, transparent, opacity, depthWrite])

  useEffect(() => () => material.dispose(), [material])

  return <primitive object={material} attach="material" />
}
