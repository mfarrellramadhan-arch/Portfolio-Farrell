import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { asset } from "../lib/asset"
import { CASSETTE_TRACKS } from "../data/tracks"
import { createSynthTape, type SynthTapeEngine } from "../lib/synthTape"
import type { AudioApi, AudioState } from "../hooks/useAudioPlayer"

export const AudioPlayerContext = createContext<AudioApi | null>(null)

const initialVolume = 0.7

function readMutedPreference() {
  try {
    return localStorage.getItem("farrell-audio-muted") === "true"
  } catch {
    return false
  }
}

export default function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const synthRef = useRef<SynthTapeEngine | null>(null)
  const trackIndexRef = useRef(0)
  const lastTimeUpdateRef = useRef(0)
  const [ready, setReady] = useState(false)
  const [state, setState] = useState<AudioState>(() => ({
    trackIndex: 0,
    source: "file",
    isPlaying: false,
    isBuffering: false,
    currentTime: 0,
    duration: 0,
    volume: initialVolume,
    muted: readMutedPreference(),
    error: null,
  }))
  const stateRef = useRef(state)
  stateRef.current = state

  const patchState = useCallback((patch: Partial<AudioState>) => {
    setState((current) => ({ ...current, ...patch }))
  }, [])

  const setOutputLevel = useCallback((volume: number, muted: boolean) => {
    const audio = audioRef.current
    const output = muted ? 0 : volume
    if (audio) {
      audio.volume = volume
      audio.muted = muted
    }
    if (gainRef.current) gainRef.current.gain.value = output
  }, [])

  const ensureAudioGraph = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return

    const AudioContextConstructor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioContextConstructor) return

    let context = audioContextRef.current
    if (!context) {
      context = new AudioContextConstructor()
      const source = context.createMediaElementSource(audio)
      const gain = context.createGain()
      const analyser = context.createAnalyser()
      analyser.fftSize = 256
      source.connect(gain)
      gain.connect(analyser)
      analyser.connect(context.destination)
      audioContextRef.current = context
      sourceRef.current = source
      gainRef.current = gain
      analyserRef.current = analyser
      setOutputLevel(stateRef.current.volume, stateRef.current.muted)
    }

    if (context.state === "suspended") await context.resume()
  }, [setOutputLevel])

  const loadTrack = useCallback(
    (index: number) => {
      const audio = audioRef.current
      if (!audio || CASSETTE_TRACKS.length === 0) return
      const nextIndex =
        (index + CASSETTE_TRACKS.length) % CASSETTE_TRACKS.length
      const track = CASSETTE_TRACKS[nextIndex]
      trackIndexRef.current = nextIndex
      audio.pause()
      audio.preload = "none"
      audio.src = asset(track.src)
      audio.load()
      patchState({
        trackIndex: nextIndex,
        isPlaying: false,
        isBuffering: false,
        currentTime: 0,
        duration: 0,
        error: null,
      })
    },
    [patchState],
  )

  const startSynthFallback = useCallback(async () => {
    try {
      await ensureAudioGraph()
      setOutputLevel(stateRef.current.volume, stateRef.current.muted)
      if (!synthRef.current && audioContextRef.current && gainRef.current) {
        synthRef.current = createSynthTape(
          audioContextRef.current,
          gainRef.current,
        )
      }
      synthRef.current?.start()
      patchState({
        source: "synth",
        isPlaying: true,
        isBuffering: false,
        error: null,
      })
    } catch {
      patchState({
        isPlaying: false,
        isBuffering: false,
        error: "Audio playback is unavailable in this browser.",
      })
    }
  }, [ensureAudioGraph, patchState, setOutputLevel])

  const play = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    const track = CASSETTE_TRACKS[trackIndexRef.current]
    if (!track) return

    if (stateRef.current.source === "synth") {
      await startSynthFallback()
      return
    }

    if (!audio.src) {
      audio.preload = "none"
      audio.src = asset(track.src)
      audio.load()
    }

    patchState({ error: null })
    try {
      await ensureAudioGraph()
      setOutputLevel(stateRef.current.volume, stateRef.current.muted)
      await audio.play()
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        patchState({
          isPlaying: false,
          isBuffering: false,
          error: "Playback was blocked. Press play to try again.",
        })
      } else {
        await startSynthFallback()
      }
    }
  }, [ensureAudioGraph, patchState, setOutputLevel, startSynthFallback])

  const pause = useCallback(() => {
    synthRef.current?.stop()
    audioRef.current?.pause()
    patchState({ isPlaying: false, isBuffering: false })
  }, [patchState])

  const toggle = useCallback(() => {
    if (!stateRef.current.isPlaying) void play()
    else pause()
  }, [pause, play])

  const select = useCallback(
    (index: number) => {
      if (CASSETTE_TRACKS.length === 0) return
      const wasPlaying = Boolean(audioRef.current && !audioRef.current.paused)
      loadTrack(index)
      if (wasPlaying) {
        // Let React commit the selected index before play reads its metadata.
        trackIndexRef.current =
          (index + CASSETTE_TRACKS.length) % CASSETTE_TRACKS.length
        void play()
      }
    },
    [loadTrack, play],
  )

  const next = useCallback(() => {
    select(trackIndexRef.current + 1)
  }, [select])

  const prev = useCallback(() => {
    const audio = audioRef.current
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      patchState({ currentTime: 0 })
      return
    }
    select(trackIndexRef.current - 1)
  }, [patchState, select])

  const seek = useCallback(
    (time: number) => {
      const audio = audioRef.current
      if (!audio || !Number.isFinite(audio.duration)) return
      const nextTime = Math.max(0, Math.min(time, audio.duration))
      audio.currentTime = nextTime
      patchState({ currentTime: nextTime })
    },
    [patchState],
  )

  const setVolume = useCallback(
    (volume: number) => {
      const nextVolume = Math.max(0, Math.min(1, volume))
      patchState({ volume: nextVolume })
      setOutputLevel(nextVolume, stateRef.current.muted)
    },
    [patchState, setOutputLevel],
  )

  const toggleMute = useCallback(() => {
    const muted = !stateRef.current.muted
    patchState({ muted })
    setOutputLevel(stateRef.current.volume, muted)
    try {
      localStorage.setItem("farrell-audio-muted", String(muted))
    } catch {
      /* Playback still works if browser storage is unavailable. */
    }
  }, [patchState, setOutputLevel])

  const getAnalyser = useCallback(() => analyserRef.current, [])

  useEffect(() => {
    if (!state.isPlaying || state.source !== "synth") return
    const timer = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        currentTime: prev.currentTime + 1,
      }))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [state.isPlaying, state.source])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => {
      const now = performance.now()
      if (now - lastTimeUpdateRef.current < 250) return
      lastTimeUpdateRef.current = now
      patchState({ currentTime: audio.currentTime })
    }
    const onLoadedMetadata = () =>
      patchState({
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      })
    const onPlay = () =>
      patchState({ isPlaying: true, isBuffering: false, error: null })
    const onPause = () => patchState({ isPlaying: false, isBuffering: false })
    const onWaiting = () => patchState({ isBuffering: true })
    const onCanPlay = () => patchState({ isBuffering: false })
    const onEnded = () => {
      patchState({ currentTime: 0 })
      loadTrack(trackIndexRef.current + 1)
      void play()
    }
    const onError = () => {
      void startSynthFallback()
    }

    audio.addEventListener("timeupdate", updateTime)
    audio.addEventListener("durationchange", onLoadedMetadata)
    audio.addEventListener("loadedmetadata", onLoadedMetadata)
    audio.addEventListener("play", onPlay)
    audio.addEventListener("pause", onPause)
    audio.addEventListener("waiting", onWaiting)
    audio.addEventListener("stalled", onWaiting)
    audio.addEventListener("canplay", onCanPlay)
    audio.addEventListener("playing", onCanPlay)
    audio.addEventListener("ended", onEnded)
    audio.addEventListener("error", onError)
    audio.volume = stateRef.current.volume
    audio.muted = stateRef.current.muted
    setReady(true)

    return () => {
      audio.removeEventListener("timeupdate", updateTime)
      audio.removeEventListener("durationchange", onLoadedMetadata)
      audio.removeEventListener("loadedmetadata", onLoadedMetadata)
      audio.removeEventListener("play", onPlay)
      audio.removeEventListener("pause", onPause)
      audio.removeEventListener("waiting", onWaiting)
      audio.removeEventListener("stalled", onWaiting)
      audio.removeEventListener("canplay", onCanPlay)
      audio.removeEventListener("playing", onCanPlay)
      audio.removeEventListener("ended", onEnded)
      audio.removeEventListener("error", onError)
    }
  }, [loadTrack, patchState, play])

  useEffect(() => {
    if (!ready || !("mediaSession" in navigator)) return
    const track = CASSETTE_TRACKS[state.trackIndex]
    if ("MediaMetadata" in window) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: state.source === "synth" ? "Generated tape" : track.mood,
        album: "Portfolio Tape",
      })
    }

    const handlers: Array<[MediaSessionAction, MediaSessionActionHandler]> = [
      ["play", () => void play()],
      ["pause", pause],
      ["previoustrack", prev],
      ["nexttrack", next],
      [
        "seekto",
        (event) => {
          if (event.seekTime !== undefined) seek(event.seekTime)
        },
      ],
    ]
    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler)
      } catch {
        /* Unsupported Media Session actions are optional. */
      }
    }
    navigator.mediaSession.playbackState = state.isPlaying
      ? "playing"
      : "paused"

    return () => {
      for (const [action] of handlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null)
        } catch {
          /* Ignore unsupported actions during cleanup. */
        }
      }
    }
  }, [next, pause, play, prev, ready, seek, state.isPlaying, state.trackIndex])

  useEffect(
    () => () => {
      audioRef.current?.pause()
      audioContextRef.current?.close().catch(() => undefined)
      audioContextRef.current = null
      sourceRef.current = null
      gainRef.current = null
      analyserRef.current = null
    },
    [],
  )

  const api = useMemo<AudioApi>(
    () => ({
      state,
      element: audioRef.current,
      play,
      pause,
      toggle,
      next,
      prev,
      select,
      seek,
      setVolume,
      toggleMute,
      getAnalyser,
    }),
    [
      getAnalyser,
      ready,
      next,
      pause,
      play,
      prev,
      seek,
      select,
      setVolume,
      state,
      toggle,
      toggleMute,
    ],
  )

  return (
    <AudioPlayerContext.Provider value={api}>
      {children}
      <audio
        ref={audioRef}
        className="audio-element"
        preload="none"
        playsInline
        aria-hidden="true"
      />
    </AudioPlayerContext.Provider>
  )
}
