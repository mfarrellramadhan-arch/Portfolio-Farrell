export type ToolCategory = "frontend" | "backend" | "design" | "workflow" | "language"
export type ToolColor = "accent" | "teal" | "sage" | "slate"

export interface ToolItem {
  slug: string
  name: string
  category: ToolCategory
  color: ToolColor
  /** Short tooltip shown when the physics pill is focused or hovered. */
  note?: string
  /** Whether this tool has matching projects to filter by. */
  showCount?: boolean
}

export const TOOLS_DATA: ToolItem[] = [
  {
    slug: "typescript",
    name: "TypeScript",
    category: "language",
    color: "teal",
    note: "Strict static typing for shared data models, API contracts, and UI state. Keeps complex React and 3D scenes predictable as the codebase scales.",
  },
  {
    slug: "javascript",
    name: "JavaScript",
    category: "language",
    color: "accent",
    note: "Core runtime logic powering interactive DOM behaviors, async data flows, and custom browser utilities across every project.",
  },
  {
    slug: "react",
    name: "React",
    category: "frontend",
    color: "teal",
    note: "Component-driven interfaces with hooks, Suspense boundaries, and declarative state management for responsive single-page applications.",
  },
  {
    slug: "html",
    name: "HTML",
    category: "frontend",
    color: "accent",
    note: "Accessible, semantic document markup with proper landmarks, ARIA attributes, and clean metadata for screen readers and SEO.",
  },
  {
    slug: "css",
    name: "CSS",
    category: "frontend",
    color: "sage",
    note: "Custom properties, fluid grid layouts, and theme-aware design tokens that power tactile surfaces and smooth transitions.",
  },
  {
    slug: "tailwind",
    name: "Tailwind CSS",
    category: "frontend",
    color: "teal",
    note: "Rapid, consistent layout composition and responsive spacing using utility classes paired with custom CSS design tokens.",
  },
  {
    slug: "php",
    name: "PHP",
    category: "backend",
    color: "slate",
    note: "Backend request handling, authentication flows, and server-rendered endpoints for full-stack web applications.",
  },
  {
    slug: "mysql",
    name: "MySQL",
    category: "backend",
    color: "teal",
    note: "Structured schema design, indexed queries, and relational data modeling for reliable persistence and fast lookups.",
  },
  {
    slug: "webaudio",
    name: "Web Audio",
    category: "frontend",
    color: "sage",
    note: "Real-time Web Audio API synthesis and playback scheduling for tactile UI feedback and interactive soundscapes.",
  },
  {
    slug: "nextjs",
    name: "Next.js",
    category: "frontend",
    color: "teal",
    note: "Full-stack React framework with App Router, server rendering, and API routes for production web platforms.",
  },
  {
    slug: "threejs",
    name: "Three.js",
    category: "frontend",
    color: "sage",
    note: "Interactive WebGL 3D scenes, custom materials, and physics-driven experiences via React Three Fiber.",
  },
  {
    slug: "supabase",
    name: "Supabase",
    category: "backend",
    color: "teal",
    note: "Managed PostgreSQL database, real-time subscriptions, and authentication for full-stack applications.",
  },
  {
    slug: "figma",
    name: "Figma",
    category: "design",
    color: "accent",
    note: "Interactive prototypes, component libraries, and token-aligned visual specs before writing a single line of production code.",
  },
]
