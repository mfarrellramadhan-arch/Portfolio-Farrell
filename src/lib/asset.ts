/**
 * Resolves a path inside the Vite `public/` directory against the configured
 * `base`, so assets keep working in dev, in production at `/`, and when the app
 * is deployed under a sub-path such as `/portfolio/`.
 *
 * Always pass a path relative to `public/` (no leading slash):
 *   asset("pfp/pfp.png")
 *   asset("projects/wisma-melati/landingpage.png")
 *   asset("audio/late-night-commit.mp3")
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "")
  return `${base}/${path.replace(/^\/+/, "")}`
}
