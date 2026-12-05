# Portfolio source structure

`App.tsx` composes the page in its existing order. Global styles and font wiring
remain in `index.css`, imported by `main.tsx`.

## Sections

- `sections/Header.tsx`: navigation, mobile menu, and theme toggle.
- `sections/HeroSection.tsx`: hero content and interactive cassette.
- `sections/AboutSection.tsx`: profile, bio, expertise, and statistics.
- `sections/ProjectsSection.tsx`: project filtering and selected case study.
- `sections/ToolsSection.tsx`: tools grid.
- `sections/ContactSection.tsx`: contact form, email draft, and clipboard action.
- `sections/Footer.tsx`: footer and live Tokyo clock.

Each section owns its local interaction state. Header receives shared theme
and active-section state from App through typed props.

## Shared components

`components/` contains `Arrow`, `Cassette`, `ProjectVisual`, and
`CaseStudyDialog`. All components use default exports.

## Hooks

- `hooks/useTheme.ts`: theme persistence and alternating viewport wave direction.
  Every toggle updates the entire page, with no scroll-triggered theme changes.
- `hooks/useActiveSection.ts`: active section tracking, using document order
  and the reading position below the header. Section IDs and the `main > section`
  structure must remain consistent with navigation.

## Data

`data/projects.ts`, `data/tools.ts`, and `data/links.ts` hold the repeated content.
The `Project` type is derived from project data and shared with the dialog.
Profile and editorial copy remain in their respective sections.

## Theme animation

`lib/themeReveal.ts` handles the circular View Transition. The first toggle
reveals the new theme from the center outward; the next shrinks the old theme
from the edges inward. Direction alternates per click during the session.
`styles/theme-reveal.css` controls snapshot stacking. Browsers without the
View Transition API use the existing theme change behavior. Reduced-motion
users receive a full-page theme update without the wave.

## Verification

Run `pnpm run build` after structural changes. Format edited TypeScript files
with `pnpm run format <paths>`. The development server is managed by Figma Make;
do not start a second server.
