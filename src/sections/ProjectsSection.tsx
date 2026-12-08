import { X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  AnimatePresence,
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import type { PointerEvent, KeyboardEvent, FocusEvent } from "react"
import { projects, type Project } from "../data/projects"
import { TOOLS_DATA } from "../data/tools"
import ProjectVisual, { projectViewCount } from "../components/ProjectVisual"
import CaseStudyDialog from "../components/CaseStudyDialog"
import Arrow from "../components/Arrow"
import { springs } from "../lib/springs"
import { asset } from "../lib/asset"

const hasMultipleCategories =
  new Set(projects.map((project) => project.category)).size > 1
const categories = hasMultipleCategories
  ? (["All work", "Development"] as const)
  : (["All work"] as const)

interface PointerStart {
  x: number
  y: number
}

function ProjectCard({
  project,
  onOpen,
  priority,
}: {
  project: Project
  onOpen: (project: Project, viewIndex: number) => void
  priority: boolean
}) {
  const reducedMotion = useReducedMotion()
  const [viewIndex, setViewIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [finePointer, setFinePointer] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const start = useRef<PointerStart | null>(null)
  const suppressClick = useRef(false)
  const resetTimer = useRef<number | undefined>(undefined)
  const viewCount = projectViewCount(project.images, project.image)
  const imageCount = project.images?.length ?? (project.image ? 1 : 0)
  const activePreviewLabel =
    imageCount > viewIndex
      ? (project.images?.[viewIndex]?.label ?? "Preview")
      : viewIndex === 0
        ? "Interface preview"
        : "Interface detail"
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const glare = useMotionValue(
    "radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--bg) 42%, transparent), transparent 58%)",
  )
  const rotateY = useSpring(useTransform(x, [0, 1], [-8, 8]), springs.tilt)
  const rotateX = useSpring(useTransform(y, [0, 1], [8, -8]), springs.tilt)

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)")
    const update = () => setFinePointer(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (!hovered || focused || reducedMotion || !finePointer || viewCount < 2)
      return
    let interval: number | undefined
    const dwell = window.setTimeout(() => {
      interval = window.setInterval(() => {
        setViewIndex((current) => (current + 1) % viewCount)
      }, 1400)
    }, 250)
    return () => {
      window.clearTimeout(dwell)
      if (interval !== undefined) window.clearInterval(interval)
    }
  }, [finePointer, focused, hovered, reducedMotion, viewCount])

  useEffect(
    () => () => {
      if (resetTimer.current !== undefined)
        window.clearTimeout(resetTimer.current)
    },
    [],
  )

  const preloadViews = () => {
    project.images?.forEach((preview, index) => {
      if (index === viewIndex) return
      const image = new Image()
      image.src = preview.src.startsWith("http")
        ? preview.src
        : asset(preview.src)
    })
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse" || !wrapper.current)
      return
    const rect = wrapper.current.getBoundingClientRect()
    const pointerX = Math.min(
      1,
      Math.max(0, (event.clientX - rect.left) / rect.width),
    )
    const pointerY = Math.min(
      1,
      Math.max(0, (event.clientY - rect.top) / rect.height),
    )
    x.set(pointerX)
    y.set(pointerY)
    glare.set(
      `radial-gradient(circle at ${pointerX * 100}% ${pointerY * 100}%, color-mix(in srgb, var(--bg) 42%, transparent), transparent 58%)`,
    )
  }

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") {
      start.current = { x: event.clientX, y: event.clientY }
      suppressClick.current = false
    }
  }

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "touch" || !start.current) return
    const deltaX = event.clientX - start.current.x
    const deltaY = event.clientY - start.current.y
    start.current = null
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      setViewIndex(
        (current) => (current + (deltaX < 0 ? 1 : viewCount - 1)) % viewCount,
      )
      suppressClick.current = true
      window.setTimeout(() => {
        suppressClick.current = false
      }, 0)
    }
  }

  const handleLeave = () => {
    setHovered(false)
    x.set(0.5)
    y.set(0.5)
    resetTimer.current = window.setTimeout(() => setViewIndex(0), 600)
  }

  const handleEnter = () => {
    if (resetTimer.current !== undefined)
      window.clearTimeout(resetTimer.current)
    setHovered(true)
    preloadViews()
  }

  const handleKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault()
      setViewIndex(
        (current) =>
          (current + (event.key === "ArrowRight" ? 1 : viewCount - 1)) %
          viewCount,
      )
    }
  }

  return (
    <m.article
      className="project-card"
      layout
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: reducedMotion ? 0.12 : 0.35 }}
    >
      <div
        ref={wrapper}
        className="project-visual-wrap"
        onPointerMove={handlePointerMove}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
        onFocusCapture={() => {
          setFocused(true)
          preloadViews()
        }}
        onBlurCapture={(event: FocusEvent<HTMLDivElement>) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setFocused(false)
          }
        }}
        onKeyDown={handleKeys}
      >
        <button
          className="visual-button"
          aria-label={`Open case study: ${project.title}. Preview ${viewIndex + 1} of ${viewCount}. Use left and right arrow keys to change preview.`}
          aria-keyshortcuts="ArrowLeft ArrowRight"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onClick={() => {
            if (suppressClick.current) return
            onOpen(project, viewIndex)
          }}
        >
          <m.div
            className="project-tilt-layer"
            style={
              reducedMotion
                ? undefined
                : {
                    rotateX,
                    rotateY,
                    transformPerspective: 900,
                    transformStyle: "preserve-3d",
                  }
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={`${project.id}-${viewIndex}`}
                className="project-preview-frame"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                transition={{
                  duration: reducedMotion ? 0.12 : 0.22,
                  ease: "easeOut",
                }}
              >
                <ProjectVisual
                  kind={project.visual}
                  images={project.images}
                  image={project.image}
                  title={project.title}
                  viewIndex={viewIndex}
                  priority={priority && viewIndex === 0}
                />
              </m.div>
            </AnimatePresence>
            <span className="project-preview-label" aria-hidden="true">
              {activePreviewLabel}
            </span>
            <m.span
              className="visual-open"
              aria-hidden="true"
              initial={false}
              animate={{
                opacity: hovered ? 1 : 0,
                y: hovered && !reducedMotion ? 0 : 5,
              }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
            >
              <Arrow diagonal />
            </m.span>
            <m.span
              className="project-glare"
              aria-hidden="true"
              style={{ background: glare }}
              initial={false}
              animate={{
                opacity: hovered && finePointer && !reducedMotion ? 1 : 0,
              }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
            />
          </m.div>
        </button>
        <div
          className="project-view-controls"
          aria-label={`${project.title} preview selection`}
        >
          {Array.from({ length: viewCount }, (_, index) => (
            <button
              key={index}
              className={index === viewIndex ? "active" : ""}
              type="button"
              aria-label={`Show ${project.title} preview ${index + 1}`}
              aria-pressed={index === viewIndex}
              onClick={() => setViewIndex(index)}
            >
              <m.span
                animate={{
                  width: index === viewIndex ? 15 : 6,
                  backgroundColor:
                    index === viewIndex
                      ? "var(--ink)"
                      : "color-mix(in srgb, var(--ink) 35%, transparent)",
                }}
                transition={{ duration: reducedMotion ? 0 : 0.18 }}
              />
            </button>
          ))}
        </div>
        <span className="sr-only" aria-live="polite">
          Preview {viewIndex + 1} of {viewCount}
        </span>
      </div>
      <div className="project-meta">
        <span>{project.category}</span>
        <span>{project.year}</span>
      </div>
      <div className="project-title">
        <h3>{project.title}</h3>
        <button
          aria-label={`View ${project.title} case study`}
          className="icon-button"
          onClick={() => onOpen(project, viewIndex)}
        >
          <Arrow diagonal />
        </button>
      </div>
      <p>{project.desc}</p>
      <div className="project-card-tools" aria-label="Project tools">
        {project.toolIds.slice(0, 4).map((id) => (
          <span key={id}>
            {TOOLS_DATA.find((tool) => tool.slug === id)?.name ?? id}
          </span>
        ))}
      </div>
      <button className="case-link" onClick={() => onOpen(project, viewIndex)}>
        View case study <Arrow />
      </button>
    </m.article>
  )
}

export default function ProjectsSection() {
  const [category, setCategory] =
    useState<typeof categories[number]>("All work")
  const [selected, setSelected] = useState<{
    project: Project
    viewIndex: number
  } | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const toolParam = searchParams.get("tool")
  const selectedTool =
    toolParam && TOOLS_DATA.some((tool) => tool.slug === toolParam)
      ? toolParam
      : null
  const setSelectedTool = (id: string | null) => {
    const next = new URLSearchParams(searchParams)
    if (id) next.set("tool", id)
    else next.delete("tool")
    setSearchParams(next, { replace: true })
  }
  const activeTool = TOOLS_DATA.find((tool) => tool.slug === selectedTool)
  const filteredProjects = projects.filter((project) => {
    const matchesCategory = category === "All work" || project.type === category
    const matchesTool = !selectedTool || project.toolIds.includes(selectedTool)
    return matchesCategory && matchesTool
  })

  useEffect(() => {
    if (!selectedTool) return
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setSelectedTool(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [selectedTool, setSelectedTool])

  const openProject = (project: Project, viewIndex: number) => {
    setSelected({ project, viewIndex })
  }

  return (
    <>
      <section id="projects" className="section container">
        <div className="section-top">
          <div>
            <h2>Selected Work.</h2>
          </div>
        </div>
        <div className="filter-bar">
          <div
            className="filters"
            role="group"
            aria-label="Filter projects by type"
          >
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "selected" : ""}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
                {item === "All work" && (
                  <span>{projects.length.toString().padStart(2, "0")}</span>
                )}
              </button>
            ))}
          </div>
          <span className="small-note">2025 — 2026</span>
        </div>
        {activeTool && (
          <div className="project-filter-banner" role="status">
            <span>
              Showing projects using <strong>{activeTool.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => setSelectedTool(null)}
              aria-label="Clear tool filter"
            >
              Clear <X size={14} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}
        <m.div className="project-grid" layout>
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                priority={index === 0}
                onOpen={openProject}
              />
            ))}
          </AnimatePresence>
        </m.div>
        {filteredProjects.length === 0 && (
          <div className="project-empty-state" role="status">
            <p>No projects match these filters yet.</p>
            <button
              type="button"
              className="case-link"
              onClick={() => {
                setCategory("All work")
                setSelectedTool(null)
              }}
            >
              Reset filters <Arrow />
            </button>
          </div>
        )}
      </section>
      <CaseStudyDialog
        selected={selected?.project ?? null}
        initialView={selected?.viewIndex ?? 0}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
