import { useContext } from "react"
import { AudioPlayerContext } from "../components/AudioProvider"

export interface AudioState {
  trackIndex: number
  source: "file" | "synth"
  isPlaying: boolean
  isBuffering: boolean
  currentTime: number
  duration: number
  volume: number
  muted: boolean
  error: string | null
}

export interface AudioApi {
  state: AudioState
  element: HTMLAudioElement | null
  play: () => Promise<void>
  pause: () => void
  toggle: () => void
  next: () => void
  prev: () => void
  select: (index: number) => void
  seek: (time: number) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  getAnalyser: () => AnalyserNode | null
}

export function useAudioPlayer() {
  const context = useContext(AudioPlayerContext)
  if (!context) {
    throw new Error("useAudioPlayer must be used inside AudioProvider")
  }
  return context
}
