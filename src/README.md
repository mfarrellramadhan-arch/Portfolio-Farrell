# farrell's / space — Interactive Developer Portfolio

A tactile and kinetic minimalist developer portfolio built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **React Three Fiber**, and the **Web Audio API**. Designed around a crisp Matte Dove & Warm Neutral palette (`#F6F5F1` / `#141413`), the application pairs functional engineering clarity with interactive 3D and audio craftsmanship.

**Author:** Muhammad Farrell Ramadhan Al Farabi  
**Location:** Yogyakarta, Indonesia  
**Education:** B.Sc. in Informatics (Cohort IF 26) — UPN "Veteran" Yogyakarta  

---

## ✨ Key Features

- **5-Route Single-Page Application (`/`, `/projects`, `/skills`, `/about`, `/contact`):** Smooth client-side routing powered by `react-router-dom` with a global `⌘K` / `Ctrl+K` Command Palette for instant navigation and quick actions.
- **Interactive 3D Lanyard & Stage Lighting (`/`):** Real-time physics-driven 3D studio ID pass built with `@react-three/fiber` and `@react-three/rapier`, illuminated by dual cursor-tracking stage spotlights—gracefully falling back to a lightweight 2D Matte Studio ID Badge on mobile (`< 768px`) viewports.
- **Playable 3D Claw Machine Skill Arena (`/skills`):** An interactive 2-directional arcade claw machine populated with 3D skill capsules (`simple-icons` vectors), Smart-Grab physics, an interactive Skill Inspector, and lightweight reward celebrations.
- **Synthesized Web Audio `CassetteDock`:** A zero-dependency procedural lo-fi audio deck using the native Web Audio API. Features footer collision auto-lift, free desktop drag morphing into a spinning vinyl record, iOS-style edge-docked collapsible tabs, and a compact mobile player bar.
- **Interactive Credentials & Resume Viewer (`/about` & `View CV`):** Clickable certification cards with a photo & credential detail modal (`CertificateModal`), plus a responsive, print-ready Curriculum Vitae preview modal (`CvPreviewModal`) with sticky identity headers and direct PDF download.
- **Dual Light & Dark Themes:** Precision-calibrated Matte Dove (Light) and Matte Charcoal (Dark) themes with persistent state and high-contrast accessibility.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Core Framework** | React 19, TypeScript 5.7, Vite |
| **Styling & Motion** | Tailwind CSS v4, Motion (`motion/react`), Lenis Smooth Scroll |
| **3D Graphics & Physics** | Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier` |
| **Audio & Icons** | Native Web Audio API (procedural synthesis), `lucide-react`, `simple-icons` |
| **UI Primitives & Routing** | `react-router-dom`, `@radix-ui/react-dialog` |
| **Deployment & Security** | Vercel SPA Rewrites, Custom CSP & HTTP Security Headers |

---

## 📂 Project Structure

```text
portfolio-farrell/
├── public/
│   ├── certificates/        # Certification preview images (.jpg)
│   ├── cv/                  # Static downloadable CV (CV_Farrell.pdf)
│   └── og-image.png         # Open Graph social preview card
├── src/
│   ├── components/          # Reusable UI, 3D Lanyard, CassetteDock, Modals
│   ├── data/                # Structured projects, skills, tools & certifications
│   ├── pages/               # HomePage, ProjectsPage, SkillsPage, AboutPage, ContactPage
│   ├── styles/              # Matte Dove design tokens & Tailwind v4 utilities
│   ├── App.tsx              # Route definitions & lazy-loaded route boundaries
│   └── main.tsx             # Application entry point
├── index.html               # SEO & Open Graph metadata
├── vercel.json              # SPA rewrites, caching & security headers
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `>= 20.x`
- **pnpm** `>= 9.x`

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mfarrellramadhan-arch/portfolio-farrell.git
   cd portfolio-farrell
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Start the development server:**
   ```bash
   pnpm dev
   ```

4. **Build and preview production bundle:**
   ```bash
   pnpm build
   pnpm preview
   ```

---

## 📬 Connect

- **Email:** [mfarrellramadhan@gmail.com](mailto:mfarrellramadhan@gmail.com)
- **GitHub:** [github.com/mfarrellramadhan-arch](https://github.com/mfarrellramadhan-arch)
- **LinkedIn:** [linkedin.com/in/farrell-ramadhan-al-farabi-071b003bb](https://www.linkedin.com/in/farrell-ramadhan-al-farabi-071b003bb)
- **Instagram:** [@flerstilljobless](https://www.instagram.com/flerstilljobless/)