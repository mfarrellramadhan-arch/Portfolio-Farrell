export interface CassetteTrack {
  id: string
  title: string
  src: string
  mood: string
  /** Muted matte accent color for the cassette tape label */
  labelColor: string
}

export const CASSETTE_TRACKS: CassetteTrack[] = [
  {
    id: "track-01",
    title: "Late Night Vibe",
    src: "/audio/bgm1.mp3",
    mood: "Focus / Lo-Fi",
    labelColor: "#C86D51", // Muted terracotta
  },
  {
    id: "track-02",
    title: "Slow Jazz Vibe",
    src: "/audio/bgm2.mp3",
    mood: "Relaxing / Lo-Fi",
    labelColor: "#6B8E78", // Muted sage
  },
  {
    id: "track-03",
    title: "Rainy Chill Vibe",
    src: "/audio/bgm3.mp3",
    mood: "Chill Synth / Lo-Fi",
    labelColor: "#64748B", // Muted dove slate
  },
]
