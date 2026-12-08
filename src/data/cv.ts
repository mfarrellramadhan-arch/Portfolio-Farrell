import { CITY, CONTACT_EMAIL, NAME, ROLE } from "./site"

export interface CvProject {
  title: string
  year: string
  role: string
  stack: string[]
  summary: string
  highlights: string[]
}

export interface CvSkillGroup {
  category: string
  items: string[]
}

export const CV_DATA = {
  name: NAME,
  role: ROLE,
  location: CITY,
  email: CONTACT_EMAIL,
  github: "https://github.com/mfarrellramadhan",
  linkedin: "https://www.linkedin.com/in/mfarrellramadhan",
  pdfUrl: "/cv/Muhammad-Farrell-Ramadhan-CV.pdf",
  summary:
    "Informatics undergraduate and full-stack web developer focused on building clear, reliable web applications — from database schema and backend APIs to responsive, accessible interfaces.",
  education: [
    {
      institution: 'Universitas Pembangunan Nasional "Veteran" Yogyakarta',
      degree: "B.Sc. in Informatics (Informatika)",
      period: "2023 — Present",
      location: "Yogyakarta, Indonesia",
    },
  ],
  projects: [
    {
      title: "Wisma Melati — Boarding House Management",
      year: "2025",
      role: "Full-Stack Developer",
      stack: ["PHP", "MySQL", "Tailwind CSS", "JavaScript"],
      summary:
        "End-to-end property management web application handling room availability, tenant records, monthly billing, and payment tracking.",
      highlights: [
        "Designed relational MySQL schema for rooms, tenants, contracts, and monthly invoices.",
        "Built role-based admin dashboard with automated payment status tracking and receipt generation.",
      ],
    },
    {
      title: "Interactive Developer Portfolio",
      year: "2026",
      role: "Frontend & Creative Developer",
      stack: ["React", "TypeScript", "Three.js", "Rapier", "Motion", "Tailwind CSS"],
      summary:
        "Recruiter-first personal portfolio combining tactile 3D physics interactions, accessible light/dark theming, and fast client-side routing.",
      highlights: [
        "Built custom 3D physics lanyard and interactive stack arena with WebGL context-loss recovery.",
        "Engineered synchronous light/dark theme switching with View Transitions API and reduced-motion fallbacks.",
      ],
    },
  ] as CvProject[],
  skills: [
    {
      category: "Frontend",
      items: ["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
    },
    {
      category: "Backend & Database",
      items: ["PHP", "Node.js", "MySQL", "Supabase", "REST APIs"],
    },
    {
      category: "Tools & Workflow",
      items: ["Git", "Vite", "Figma", "Linux / CLI"],
    },
  ] as CvSkillGroup[],
}
