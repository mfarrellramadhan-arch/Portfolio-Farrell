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
    title: "Late Night Commit",
    src: "public/audio/bgm1.mp3",
    mood: "Focus / Lo-Fi",
    labelColor: "#C86D51", // Muted terracotta
  },
  {
    id: "track-02",
    title: "Sleman Drizzle",
    src: "public/audio/bgm1.mp3",
    mood: "Ambient / Rain",
    labelColor: "#6B8E78", // Muted sage
  },
  {
    id: "track-03",
    title: "Localhost 3000",
    src: "public/audio/bgm1.mp3",
    mood: "Chill Synth",
    labelColor: "#64748B", // Muted dove slate
  },
]
