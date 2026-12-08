import { Environment, Lightformer } from "@react-three/drei"
import useThreeTheme from "../../hooks/useThreeTheme"

/**
 * Procedural softbox rig — no remote HDR fetch (offline / CSP friendly).
 * Key softbox upper-left, neutral fill right, cool rim strip behind.
 */
export default function StudioLighting({
  resolution = 256,
}: {
  resolution?: number
}) {
  const theme = useThreeTheme()
  const { isDark } = theme

  return (
    <>
      <Environment
        resolution={resolution}
        frames={1}
        environmentIntensity={isDark ? 0.55 : 1}
      >
        <Lightformer
          form="rect"
          intensity={isDark ? 1.4 : 2.4}
          color="#fff3e6"
          position={[-4, 5, 3]}
          scale={[6, 4, 1]}
          rotation-x={-0.6}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#ffffff"
          position={[5, 1, 2]}
          scale={[3, 5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={isDark ? 2 : 1.2}
          color="#dfe8f2"
          position={[0, 2, -5]}
          scale={4}
        />
      </Environment>
      <ambientLight intensity={isDark ? 0.22 : 0.55} />
      {/* Soft frontal key so paper faces read as paper, not grey. */}
      <directionalLight
        position={[2, 3.5, 6]}
        intensity={isDark ? 0.9 : 1.15}
        color="#fff8ee"
      />
      <directionalLight
        position={[-3.5, -1, 4]}
        intensity={isDark ? 0.25 : 0.4}
        color="#e7f0f2"
      />
    </>
  )
}
