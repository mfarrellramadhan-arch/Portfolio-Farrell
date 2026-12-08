import { domMax } from "motion/react"

/**
 * Full-featured Motion bundle (`domMax`) loaded asynchronously by
 * `MotionProvider` via `LazyMotion`. Keeping it out of the entry chunk is what
 * lets us use layout animations and drag without paying for them up front.
 */
export default domMax
