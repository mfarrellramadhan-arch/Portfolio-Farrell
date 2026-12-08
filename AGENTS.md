# Project Context: Portfolio Farrell (`portfolio-farrell`)

Personal interactive developer portfolio built with **React 19, TypeScript 5.7, Vite 8, and Tailwind CSS v4**.
Core Vision: **Tactile 3D & Kinetic Minimalism** — blending interactive WebGL 3D objects, physics simulations, and inertial smooth scrolling with clean, matte surfaces.

---

## 1. Approved Tech Stack & Libraries

- **Routing & Core:** `react-router-dom`, `motion` (`motion/react`), `lenis`
- **3D Rendering & Physics:** `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`
- **UI Primitives & Micro-UI:** `@radix-ui/react-dialog`, `cmdk`, `lucide-react`, `@number-flow/react`, `canvas-confetti`
- **Package Manager:** `pnpm` ONLY (`pnpm-lock.yaml`). Never run `npm` or generate `package-lock.json`.

### Strict Engine & UI Separation Rules
- **WebGL / 3D Canvas:** Handled exclusively inside React Three Fiber `<Canvas>` components. Maximum **1 active `<Canvas>` per route**.
- **HTML / CSS DOM:** Handled exclusively by `motion` and CSS tokens in `src/index.css`. Never animate the same element with both R3F and `motion` simultaneously.
- **Modals & Overlays:** Use `@radix-ui/react-dialog` for all modals (`CvPreviewModal`, `CaseStudyDialog`) and `cmdk` for `CommandPalette`. Never build custom portal/focus-trap modals from scratch.

---

## 2. Repository & Asset Architecture

- `src/main.tsx` — Entrypoint mounting `RouterProvider` from `src/app/router.tsx`.
- `src/app/` — `router.tsx` (5-route config + `/playground` redirect to `/skills`) and `AppLayout.tsx` (persistent shell: `Header`, `Footer`, `AudioProvider`, `CassetteDock`, `CommandPalette`, `Preloader`, root `SmoothScroll`).
- `src/pages/` — `HomePage.tsx` (`/`), `ProjectsPage.tsx` (`/projects`), `SkillsPage.tsx` (`/skills`), `AboutPage.tsx` (`/about`), `ContactPage.tsx` (`/contact`), `NotFoundPage.tsx` (`*`).
- `src/components/` — `Header.tsx`, `Footer.tsx`, `CassetteDock.tsx`, `CvPreviewModal.tsx`, `CaseStudyDialog.tsx`, `CommandPalette.tsx`, `Preloader.tsx`, `RouteScroll.tsx`, and 3D scenes under `src/components/three/`.
- `src/data/` — Single source of truth: `site.ts`, `cv.ts`, `projects.ts`, `tools.ts`, `links.ts`, `tracks.ts`, `commands.ts`.
- `src/lib/` — `themeStore.ts`, `themeSpread.ts`, `synthTape.ts`, `scroll.ts`.
- `public/` — All static assets live strictly in root `public/` (`public/audio/`, `public/cv/`, `public/pfp/`, `public/projects/`), NEVER `src/public/`.

---

## 3. Aesthetic, Layout & Anti-Regression Guardrails (Strict)

1. **Tactile Studio Aesthetic:**
   - Style 3D meshes like physical industrial design objects using `<Environment>` and matte/anodized materials.
   - Use matte CSS surface tokens (`var(--bg)`, `var(--surface)`, `var(--ink)`, `var(--line)`).
   - **STRICTLY FORBIDDEN:** Neon wireframes, glowing cyber grids, heavy blue-and-purple gradients, decorative Japanese text, or `®` trademark symbols.
2. **Never Split Text Into Per-Word `<span>` Elements:**
   - Do NOT create or use text animation components that split strings into individual word `<span>` tags (this causes collapsed spaces between words). Animate text only at the block level (`motion.h1`, `motion.p`, `motion.div`).
3. **Standardized Modal Layout & Scroll Lock:**
   - Render all dialogs via `@radix-ui/react-dialog` Portal to `document.body` with a centered viewport backdrop (`inset: 0; display: grid; place-items: center`), a sticky top header (`flex-shrink: 0`), and an internally scrollable body (`overflow-y: auto; overscroll-behavior: contain`) marked with `data-lenis-prevent`.
   - Always restore `lenis.start()` and clear `html` overflow locks on dialog close or unmount.
4. **Atomic Theme Sync & Radial Spread:**
   - `src/lib/themeStore.ts` (`useSyncExternalStore`) is the sole writer of `<html class="dark">` (persisted under `"farrell-theme"`).
   - `src/lib/themeSpread.ts` animates the radial `clip-path` expansion from the toggle button (`750ms`).
   - Pre-bake both light and dark 3D textures (e.g., `Badge.tsx`) and lighting presets once on mount and swap by reference. Never rebuild `PMREMGenerator` or `CanvasTexture` during a theme toggle.
5. **Truthful Content Policy:**
   - Read all identity and contact details from `src/data/site.ts` (`mfarrellramadhan@gmail.com`). Never use template addresses (`haru@harustudio.jp`).
   - Never invent projects, client stats, years of experience, or unverified tools (do NOT include `Laravel`).

---

## 4. Build, Styling & Performance Rules

- **Styling:** Tailwind CSS v4 is configured via `@tailwindcss/vite` in `vite.config.ts` and imported via `@import 'tailwindcss';` at the top of `src/index.css`. Path alias `@` maps to `src/`.
- **Canvas Lifecycle:** Unmount `<Canvas>` cleanly on route exit. On `/` (`HomePage`), pause off-screen rendering (`frameloop="never"` + `<Physics paused>`) when scrolled past the hero. Cap pixel ratio at `dpr={[1, 2]}`.
- **Code Quality & Verification:** Escape apostrophes properly in strings, ensure valid JSX/TypeScript types, and run `pnpm build` (`tsc --noEmit && vite build`) after every task to confirm zero errors.