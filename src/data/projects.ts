import dashboardAdmin from "../public/projects/wisma-melati/dashboard-admin.png"
import landingPage from "../public/projects/wisma-melati/landingpage.png"

export const projects = [
  {
    title: "Dashboard Administrasi Kos",
    type: "Development",
    category: "Analytics · Web application",
    year: "2026",
    desc: "Sebuah dashboard website untuk pencatatan administrasi pada bisnis kos secara terstruktur dengan riwayat catatan yang tersimpan dengan baik",
    tags: ["PHP", "Javascript", "MySQL"],
    visual: "dashboard",
    images: [
      dashboardAdmin
    ],
    detail:
      "The focus was a clear information hierarchy: an overview of engagement, focused performance charts, and progressive disclosure for deeper insights.",
  },
  {
    title: "Landing Page Kos Wisma Melati",
    type: "Development",
    category: "Landing Page · Web Profile",
    year: "2025",
    desc: "Website landing page interaktif dan sesuai dengan profil bisnis Kos Putri Muslimah Wisma Melati",
    tags: ["HTML", "CSS", "Javascript"],
    visual: "landing-page",
    images: [
      landingPage
    ],
    detail:
      "The experience brings product discovery, editorial storytelling, and checkout into a consistent visual system, with multi-currency shopping and a custom CMS.",
  },
  {
    title: "City Pop Radio",
    type: "Design",
    category: "Music · Digital experience",
    year: "2023",
    desc: "A little nostalgia, a lot of discovery. An independent home for Japanese city pop and late-night listening.",
    tags: ["React", "Web Audio API", "Node.js"],
    visual: "radio",
    detail:
      "Curated playlists and collaborative listening rooms are organized around discovery. Waveform visualizations connect the interface to the listening experience.",
  },
  {
    title: "Tokyowave CMS",
    type: "Development",
    category: "Publishing · Content platform",
    year: "2023",
    desc: "Giving editorial teams the freedom to create. A flexible publishing system built around their workflow.",
    tags: ["TypeScript", "GraphQL", "Docker"],
    visual: "cms",
    detail:
      "A block-based editor and visual page builder help editors assemble stories without relying on developers. The headless architecture supports multiple publication frontends.",
  },
]

export type Project = typeof projects[number]
