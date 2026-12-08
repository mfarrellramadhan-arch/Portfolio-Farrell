@AGENTS.md
# Project Context: Portfolio Farrell (`portfolio-farrell`)

Personal interactive developer portfolio built with **React, TypeScript, Vite, and Tailwind CSS**.
Current objective: Upgrade the site from a static layout into a **Tactile & Kinetic Minimalist** experience featuring physics-based micro-interactions, smooth scrolling, a functional audio cassette player, and a developer command palette.

---

## 1. Repository & Asset Architecture

- `src/sections/` — Page sections (`HeroSection.tsx`, `ProjectsSection.tsx`, `ToolsSection.tsx`, `AboutSection.tsx`, `ContactSection.tsx`, `Header.tsx`, `Footer.tsx`).
- `src/components/` — Reusable UI & interactive widgets (`CaseStudyDialog.tsx`, `Cassette.tsx`, `ProjectVisual.tsx`, `Arrow.tsx`, plus new `CommandPalette.tsx`).
- `src/hooks/` — Custom hooks (`useActiveSection.ts`, `useTheme.ts`, plus new `useAudioPlayer.ts`).
- `src/lib/` — Utilities (`themeReveal.ts`).
- `src/data/` — Decoupled static datasets (`projects.ts`, `tools.ts`, `links.ts`, `tracks.ts`, `commands.ts`).

### Critical Asset Path Rule
- Existing static assets are currently located inside `src/public/` (`pfp/pfp.png`, `projects/wisma-melati/`).
- Before adding new audio (`/audio/*.mp3`) or project preview images, verify `publicDir` in `vite.config.ts` or standardize static assets under root `public/` so production builds resolve paths without 404 errors.

---

## 2. Design & Aesthetic Guardrails (Strict)

1. **Tactile & Kinetic Minimalism:** Create excitement through physical responsiveness (spring physics, magnetic pull, 3D card tilt, draggable elements) rather than visual clutter.
2. **Color & Surface Discipline:**
   - Use clean, matte, and neutral/muted dove surface tokens defined in `src/index.css`.
   - **STRICTLY FORBIDDEN:** Loud neon glows, heavy blue-and-purple gradients, over-saturated drop shadows, or cramped card layouts.
3. **Theme Synchronization:**
   - Every new component (`CommandPalette`, floating `Cassette` dock, physics pills) must dynamically adapt to both light and dark modes via `src/hooks/useTheme.ts` and preserve the circular view-transition behavior in `src/lib/themeReveal.ts`.

---

## 3. Motion, Physics & Accessibility Rules

- **GPU-Only Animations:** Animate only `transform`, `opacity`, and `clip-path`. Never animate `width`, `height`, `top`, or `left` directly.
- **Standard Spring Tokens:**
  - Tactile UI / Buttons: `{ type: "spring", stiffness: 380, damping: 28 }`
  - Cards / Tilt Recovery: `{ type: "spring", stiffness: 220, damping: 24 }`
  - Floating Dock / Modals: `{ type: "spring", stiffness: 300, damping: 30 }`
- **Mobile & Touch Fallbacks:** Disable cursor-tracking 3D tilt and restrict physics container overflow on viewports `< 768px` so touch gestures never block vertical page scrolling.
- **Reduced Motion:** Respect `useReducedMotion()` from `motion/react` by disabling continuous loops, auto-parallax, and physics simulations when reduced motion is enabled.

---

## 4. Coding & Verification Standards

- Use strict TypeScript with explicit interfaces in `src/data/`; avoid `any`.
- Keep all copywriting, project descriptions, and terminal easter eggs decoupled in `src/data/` rather than hardcoded inside JSX.
- Run `npm run build` (or `pnpm build`) after completing each feature milestone to verify zero TypeScript or Vite bundling errors.
