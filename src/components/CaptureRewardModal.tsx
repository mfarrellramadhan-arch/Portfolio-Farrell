import { useEffect, useMemo, useRef } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { m } from "motion/react"
import { ArrowRight, ArrowUpRight, RotateCcw, Sparkles, X } from "lucide-react"
import {
  siCss,
  siFigma,
  siHtml5,
  siJavascript,
  siMysql,
  siPhp,
  siReact,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from "simple-icons"
import type { Project } from "../data/projects"
import type { ToolItem } from "../data/tools"

const CONFETTI_COLORS = ["#f8f7f3", "#8f98a3", "#C86D51"]

const TOOL_ICONS: Record<string, SimpleIcon> = {
  typescript: siTypescript,
  javascript: siJavascript,
  react: siReact,
  html: siHtml5,
  css: siCss,
  tailwind: siTailwindcss,
  php: siPhp,
  mysql: siMysql,
  figma: siFigma,
}

export interface CaptureRewardModalProps {
  open: boolean
  tool: ToolItem | null
  matchingProjects: Project[]
  onClose: () => void
  onViewProjects: (slug: string) => void
}

export default function CaptureRewardModal({
  open,
  tool,
  matchingProjects,
  onClose,
  onViewProjects,
}: CaptureRewardModalProps) {
  const keepPlayingRef = useRef<HTMLButtonElement>(null)

  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2 + ((i % 3) - 1) * 0.14
        const distance = 75 + (i % 5) * 28
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 24,
          rotate: (i % 2 === 0 ? 1 : -1) * (120 + (i % 4) * 65),
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          w: i % 2 === 0 ? 8 : 6,
          h: i % 3 === 0 ? 5 : 4,
        }
      }),
    [],
  )

  useEffect(() => {
    const html = document.documentElement
    if (open) {
      html.style.overflow = "hidden"
    } else {
      html.style.overflow = ""
    }
    return () => {
      html.style.overflow = ""
    }
  }, [open])

  if (!tool) return null

  const icon = TOOL_ICONS[tool.slug]

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-xs">
          {/* Lightweight 28-particle confetti burst */}
          {open && (
            <div
              className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
              aria-hidden="true"
            >
              {particles.map((p) => (
                <m.span
                  key={p.id}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.7, rotate: 0 }}
                  animate={{
                    x: p.x,
                    y: p.y + 42,
                    opacity: 0,
                    scale: 1,
                    rotate: p.rotate,
                  }}
                  transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    position: "absolute",
                    width: p.w,
                    height: p.h,
                    borderRadius: 1.5,
                    backgroundColor: p.color,
                  }}
                />
              ))}
            </div>
          )}

          <Dialog.Content
            onOpenAutoFocus={(e) => {
              e.preventDefault()
              keepPlayingRef.current?.focus()
            }}
            className="relative z-50 flex max-h-[85vh] w-[min(calc(100vw-2rem),420px)] flex-col overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-xl"
          >
            <m.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex flex-col overflow-hidden p-6"
            >
              <div className="mb-5 flex flex-shrink-0 items-center justify-between">
                <span className="text-[13px] font-medium text-[var(--ink-muted)]">
                  Captured Skill
                </span>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface-muted)] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>

              <div
                className="overflow-y-auto overscroll-contain"
                data-lenis-prevent
              >
                <div>
                  <div className="flex items-center gap-[14px]">
                    <div
                      className="flex h-[46px] w-[46px] flex-shrink-0 items-center justify-center rounded-[12px]"
                      style={
                        icon
                          ? {
                              backgroundColor: `#${icon.hex}1A`,
                              border: `1px solid #${icon.hex}38`,
                              color: `#${icon.hex}`,
                            }
                          : {
                              backgroundColor: "rgba(217, 119, 87, 0.14)",
                              border: "1px solid rgba(217, 119, 87, 0.32)",
                              color: "#D97757",
                            }
                      }
                      aria-hidden="true"
                    >
                      {icon ? (
                        <svg
                          viewBox="0 0 24 24"
                          width={22}
                          height={22}
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d={icon.path} />
                        </svg>
                      ) : (
                        <Sparkles size={20} aria-hidden="true" />
                      )}
                    </div>
                    <Dialog.Title className="text-[22px] font-semibold leading-tight text-[var(--ink)]">
                      {tool.name}
                    </Dialog.Title>
                  </div>
                  {tool.note && (
                    <Dialog.Description className="mt-[14px] text-sm leading-[1.6] text-[var(--ink-muted)]">
                      {tool.note}
                    </Dialog.Description>
                  )}
                </div>

                {matchingProjects.length > 0 && (
                  <div className="mt-[22px]">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[13px] font-medium text-[var(--ink-muted)]">
                        Related Projects
                      </p>
                      <button
                        type="button"
                        onClick={() => onViewProjects(tool.slug)}
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ink)] hover:underline"
                      >
                        <span>View all ({matchingProjects.length})</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex flex-col gap-[10px]">
                      {matchingProjects.map((project) => (
                        <button
                          key={project.id}
                          type="button"
                          onClick={() => onViewProjects(tool.slug)}
                          className="flex w-full items-center justify-between rounded-[10px] border border-[var(--line)] bg-[var(--surface-muted)] px-4 py-[13px] text-left text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink-muted)]"
                        >
                          <span className="truncate">{project.title}</span>
                          <ArrowUpRight
                            size={16}
                            className="ml-2 flex-shrink-0 text-[var(--ink-muted)]"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  ref={keepPlayingRef}
                  type="button"
                  onClick={onClose}
                  className="capture-keep-playing-btn mt-[22px]"
                >
                  <RotateCcw size={16} strokeWidth={2.2} aria-hidden="true" />
                  <span>Keep Playing</span>
                </button>
              </div>
            </m.div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
