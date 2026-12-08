import { LazyMotion, MotionConfig } from "motion/react"

const loadFeatures = () =>
  import("./motionFeatures").then((module) => module.default)

/**
 * Global Motion setup.
 *
 * - `LazyMotion` + `strict` keeps the animation engine out of the entry bundle
 *   and forces `m.*` components (a stray `motion.*` import fails loudly).
 * - `MotionConfig reducedMotion="user"` makes every Motion animation respect
 *   the OS `prefers-reduced-motion` setting by default, in one place.
 *
 * See `AGENTS.md` and PRD §4.0 / §2.5.
 */
export default function MotionProvider({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  )
}
