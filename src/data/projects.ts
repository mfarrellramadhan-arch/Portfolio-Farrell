export interface ProjectImage {
  src: string
  alt: string
  label: string
  width: number
  height: number
}

export interface Project {
  id: string
  title: string
  type: "Development"
  category: string
  year: string
  desc: string
  tags: string[]
  visual: string
  /** New multi-view previews. */
  images?: ProjectImage[]
  /** Legacy single-image field retained for older project entries. */
  image?: string
  /** Must match `slug` values in src/data/tools.ts. */
  toolIds: string[]
  detail: string
  liveUrl?: string
  repoUrl?: string
}

export const projects: Project[] = [
  {
    id: "wisma-landing",
    title: "Landing Page Kos Putri Wisma Melati",
    type: "Development",
    category: "Full-Stack / Web Landing Page",
    year: "2026",
    desc: "Promotional web platform and local SEO integration for a boarding house in Yogyakarta, complete with room showcase and direct inquiry flow.",
    tags: ["HTML", "CSS", "JavaScript"],
    toolIds: ["html", "css", "javascript"],
    visual: "landing-page",
    images: [
      {
        src: "projects/wisma-melati/landingpage.png",
        alt: "Wisma Melati accommodation landing page preview",
        label: "Landing page",
        width: 1920,
        height: 1200,
      },
    ],
    detail:
      "Designed the UI/UX, built a responsive static landing page, and configured Google Search Console and Google Business Profile SEO for local visibility in Yogyakarta.",
    liveUrl: "https://wismamelati.vercel.app",
    repoUrl: "https://github.com/mfarrellramadhan-arch/wismamelati-landing-page",
  },
  {
    id: "wisma-dashboard",
    title: "Sistem Informasi & Dashboard Admin Kos Wisma Melati",
    type: "Development",
    category: "Database & Admin Dashboard",
    year: "2026",
    desc: "3NF-normalized relational database and administrative dashboard for managing room occupancy, tenant records, and boarding house operations.",
    tags: ["PHP", "MySQL", "Tailwind CSS", "JavaScript"],
    toolIds: ["php", "mysql", "tailwind", "javascript"],
    visual: "dashboard",
    images: [
      {
        src: "projects/wisma-melati/dashboard-admin.png",
        alt: "Dashboard administrasi Wisma Melati showing occupancy and payment summaries",
        label: "Dashboard",
        width: 1855,
        height: 987,
      },
    ],
    detail:
      "Designed a 3NF-normalized MySQL relational database (ERD & RAT) and developed a full-CRUD PHP/Tailwind administrative dashboard for room and tenant management.",
    liveUrl: "https://wismamelati-dashboard.site.je",
    repoUrl: "https://github.com/mfarrellramadhan-arch/wisma_melati_dashboard",
  },
  {
    id: "portfolio-space",
    title: "Personal Portfolio Space",
    type: "Development",
    category: "Interactive Frontend & 3D Web",
    year: "2026",
    desc: "Tactile minimalist developer portfolio featuring interactive 3D WebGL scenes, a playable claw-machine skill arena, and synthesized Web Audio tape deck.",
    tags: ["React", "TypeScript", "Tailwind CSS", "Three.js", "Web Audio"],
    toolIds: ["react", "typescript", "tailwind", "threejs", "webaudio"],
    visual: "landing-page",
    images: [
      {
        src: "/public/projects/portfolio/interactive-portfolio.png",
        alt: "Interactive personal portfolio",
        label: "Portfolio",
        width: 1855,
        height: 987,
      },
    ],
    detail:
      "Architected a 5-route React & TypeScript SPA with R3F/Rapier 3D physics scenes, synthesized Web Audio playback, and a custom Matte Dove design system.",
    repoUrl: "https://github.com/mfarrellramadhan-arch/portfolio-farrell",
  },
  {
    id: "undanganku",
    title: "Wedding Web Invitations (Undanganku)",
    type: "Development",
    category: "Full-Stack Web Platform",
    year: "2026",
    desc: "Digital wedding invitation web platform featuring customizable event themes, guest RSVP tracking, and real-time database persistence.",
    tags: ["Next.js", "Supabase", "TypeScript", "Tailwind CSS"],
    toolIds: ["nextjs", "supabase", "typescript", "tailwind"],
    visual: "landing-page",
    detail:
      "Built the full-stack Next.js frontend and Supabase backend schema to streamline invitation creation and guest management.",
    images: [
      {
        src: "/public/projects/undanganku/wedding-invitation.png",
        alt: "Undanganku Wedding Invitations Website",
        label: "Wedding Invitations",
        width: 1855,
        height: 987,
      },
    ],
    liveUrl: "https://undangankujogja.vercel.app/",
    repoUrl:
      "https://github.com/mfarrellramadhan-arch/undanganku-wedding-invitation-web",
  },
  {
    id: "hadi-tour-travel",
    title: "Hadi Tour Travel Indonesia",
    type: "Development",
    category: "Full-Stack Booking Platform",
    year: "2026",
    desc: "Tour and travel booking web application showcasing curated travel packages, itinerary details, and customer reservation workflows.",
    tags: ["Next.js", "Supabase", "TypeScript", "Tailwind CSS"],
    toolIds: ["nextjs", "supabase", "typescript", "tailwind"],
    visual: "landing-page",
    detail:
      "Developed responsive Next.js interfaces integrated with Supabase for package management and customer booking inquiries.",
    images: [
      {
        src: "/public/projects/haditourindonesia/haditour.png",
        alt: "Hadi Tour & Travel Indonesia Website",
        label: "Tour & Travel Website",
        width: 1855,
        height: 987,
      },
    ],
    liveUrl: "https://haditourindonesia.vercel.app/",
    repoUrl: "https://github.com/mfarrellramadhan-arch/hadi-trip-tour"
    },
]
