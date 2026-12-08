import { Volume2, VolumeX } from "lucide-react"
import NumberFlow from "@number-flow/react"
import { m, useReducedMotion } from "motion/react"
import type { KeyboardEvent } from "react"
import { useAudioPlayer } from "../hooks/useAudioPlayer"

function formatPart(value: number, digits: number) {
  return String(Math.max(0, Math.floor(value))).padStart(digits, "0")
}

export default function AudioPlayerControls() {
  const { state, play, pause, next, prev, seek, setVolume, toggleMute } =
    useAudioPlayer()
  const reducedMotion = useReducedMotion()
  const duration = Number.isFinite(state.duration) ? state.duration : 0
  const elapsedMinutes = Math.floor(state.currentTime / 60)
  const elapsedSeconds = Math.floor(state.currentTime % 60)

  const handleShortcuts = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.key === " ") {
      event.preventDefault()
      if (state.isPlaying) pause()
      else void play()
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      seek(state.currentTime - 5)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      seek(state.currentTime + 5)
    }
  }

  return (
    <div
      className="cassette-player-controls"
      role="group"
      aria-label="Cassette audio controls"
      tabIndex={0}
      onKeyDown={handleShortcuts}
    >
      <div className="cassette-transport">
        <m.button
          type="button"
          className="cassette-control cassette-control-quiet"
          onClick={prev}
          aria-label="Previous track"
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
        >
          <span aria-hidden="true">|◀</span>
        </m.button>
        <m.button
          type="button"
          className="cassette-control cassette-control-play"
          onClick={() => (state.isPlaying ? pause() : void play())}
          aria-label={state.isPlaying ? "Pause playback" : "Start playback"}
          aria-pressed={state.isPlaying}
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
        >
          <span aria-hidden="true">
            {state.isBuffering ? "…" : state.isPlaying ? "Ⅱ" : "▶"}
          </span>
        </m.button>
        <m.button
          type="button"
          className="cassette-control cassette-control-quiet"
          onClick={next}
          aria-label="Next track"
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
        >
          <span aria-hidden="true">▶|</span>
        </m.button>
      </div>

      <div className="cassette-seek">
        <div className="cassette-time-readout" aria-label="Playback time">
          <span aria-label={`${formatPart(elapsedMinutes, 1)} minutes`}>
            <NumberFlow
              value={elapsedMinutes}
              format={{ minimumIntegerDigits: 1 }}
            />
          </span>
          <span aria-hidden="true">:</span>
          <span aria-label={`${formatPart(elapsedSeconds, 2)} seconds`}>
            <NumberFlow
              value={elapsedSeconds}
              format={{ minimumIntegerDigits: 2 }}
            />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(state.currentTime, duration || 0)}
          onChange={(event) => seek(Number(event.currentTarget.value))}
          aria-label="Seek through the track"
          aria-valuetext={`${formatPart(elapsedMinutes, 1)}:${formatPart(elapsedSeconds, 2)} of ${formatPart(Math.floor(duration / 60), 1)}:${formatPart(Math.floor(duration % 60), 2)}`}
          disabled={duration === 0}
        />
        <span
          className="cassette-duration"
          aria-label={
            duration > 0
              ? `Time remaining ${formatPart(Math.floor((duration - state.currentTime) / 60), 1)}:${formatPart(Math.floor((duration - state.currentTime) % 60), 2)}`
              : "Track duration unavailable"
          }
        >
          {duration > 0 ? "−" : ""}
          {duration > 0 ? (
            <>
              <NumberFlow
                value={Math.floor(
                  Math.max(0, duration - state.currentTime) / 60,
                )}
                format={{ minimumIntegerDigits: 1 }}
              />
              <span aria-hidden="true">:</span>
              <NumberFlow
                value={Math.floor(
                  Math.max(0, duration - state.currentTime) % 60,
                )}
                format={{ minimumIntegerDigits: 2 }}
              />
            </>
          ) : (
            "--:--"
          )}
        </span>
      </div>

      <div className="cassette-volume">
        <button
          type="button"
          className="cassette-control cassette-control-quiet cassette-mute"
          onClick={toggleMute}
          aria-label={state.muted ? "Unmute playback" : "Mute playback"}
          aria-pressed={state.muted}
        >
          {state.muted ? (
            <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={state.volume}
          onChange={(event) => setVolume(Number(event.currentTarget.value))}
          aria-label="Volume"
        />
      </div>
    </div>
  )
}
