import { m } from "motion/react"
import type { CassetteTrack } from "../data/tracks"

export default function CassetteFallback({
  track,
  playing,
  reducedMotion,
}: {
  track: CassetteTrack
  playing: boolean
  reducedMotion: boolean
}) {
  return (
    <m.div
      key={track.id}
      className={`cassette-fallback${
        playing && !reducedMotion ? " is-playing" : ""
      }`}
      initial={reducedMotion ? false : { opacity: 0, y: 8, rotate: -4 }}
      animate={{ opacity: 1, y: 0, rotate: -4 }}
      transition={{ duration: reducedMotion ? 0 : 0.28, ease: "easeOut" }}
      aria-hidden="true"
    >
      <div className="cassette-fallback-label">
        <div className="cassette-fallback-title">
          <span>{track.title}</span>
          <span>90</span>
        </div>
        <div
          className="cassette-fallback-stripe"
          style={{ backgroundColor: track.labelColor }}
        />
        <div className="cassette-fallback-window">
          <m.span
            className="cassette-fallback-reel"
            animate={
              playing && !reducedMotion ? { rotate: 360 } : { rotate: 0 }
            }
            transition={{
              duration: 4,
              repeat: playing && !reducedMotion ? Infinity : 0,
              ease: "linear",
            }}
          />
          <i />
          <m.span
            className="cassette-fallback-reel"
            animate={
              playing && !reducedMotion ? { rotate: -360 } : { rotate: 0 }
            }
            transition={{
              duration: 4,
              repeat: playing && !reducedMotion ? Infinity : 0,
              ease: "linear",
            }}
          />
        </div>
        <div className="cassette-fallback-caption">
          <span>{track.mood}</span>
          <span>STEREO / SIDE A</span>
        </div>
      </div>
    </m.div>
  )
}
