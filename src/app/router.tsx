import { createBrowserRouter, redirect } from "react-router-dom"
import AppLayout from "./AppLayout"
import HomePage from "../pages/HomePage"

const base = import.meta.env.BASE_URL.replace(/\/+$/, "")
const basename = base || "/"

const LEGACY_HASH_ROUTES: Record<string, string> = {
  projects: "/projects",
  tools: "/skills",
  about: "/about",
  contact: "/contact",
}

/** Turns the old single-page hash links into route navigations once. */
function legacyHashRedirect() {
  if (typeof window === "undefined") return null
  const hash = window.location.hash.replace(/^#/, "").toLowerCase()
  if (!hash) return null

  if (hash === "cassette") {
    try {
      localStorage.setItem("farrell-dock", "expanded")
    } catch {
      /* The dock opens on the next user interaction without storage. */
    }
    // Drop the legacy hash without a same-path redirect (which could re-enter
    // this loader); the home page renders immediately.
    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      )
    }
    return null
  }

  const target = LEGACY_HASH_ROUTES[hash]
  return target ? redirect(target) : null
}

export const router = createBrowserRouter(
  [
    {
      path: "/",
      Component: AppLayout,
      children: [
        {
          index: true,
          loader: legacyHashRedirect,
          Component: HomePage,
        },
        {
          path: "projects",
          lazy: async () => {
            const module = await import("../pages/ProjectsPage")
            return { Component: module.default }
          },
        },
        {
          path: "skills",
          lazy: async () => {
            const module = await import("../pages/SkillsPage")
            return { Component: module.default }
          },
        },
        {
          path: "playground",
          loader: () => redirect("/skills"),
        },
        {
          path: "about",
          lazy: async () => {
            const module = await import("../pages/AboutPage")
            return { Component: module.default }
          },
        },
        {
          path: "contact",
          lazy: async () => {
            const module = await import("../pages/ContactPage")
            return { Component: module.default }
          },
        },
        {
          path: "*",
          lazy: async () => {
            const module = await import("../pages/NotFoundPage")
            return { Component: module.default }
          },
        },
      ],
    },
  ],
  { basename },
)
