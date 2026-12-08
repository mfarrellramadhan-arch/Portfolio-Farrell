import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowUpRight, Sparkles } from "lucide-react"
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
import CaptureRewardModal from "../components/CaptureRewardModal"
import ToolsPlayground from "../components/three/tools/ToolsPlayground"
import { TOOLS_DATA } from "../data/tools"
import { projects } from "../data/projects"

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

const matchCount = (id: string) =>
  projects.filter((project) => project.toolIds.includes(id)).length

export default function SkillsPage() {
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState<string | null>(
    TOOLS_DATA[0]?.slug ?? null,
  )
  const [capturedByClaw, setCapturedByClaw] = useState(false)
  const [rewardOpen, setRewardOpen] = useState(false)
  const [releaseTrigger, setReleaseTrigger] = useState(0)

  const selectedTool =
    TOOLS_DATA.find(
      (tool) => tool.slug === selectedId || tool.name === selectedId,
    ) ??
    TOOLS_DATA[0] ??
    null
  const matchingProjects = selectedTool
    ? projects.filter((p) => p.toolIds.includes(selectedTool.slug))
    : []

  return (
    <section
      className="container section skills-page"
      aria-labelledby="skills-title"
    >
      <div className="section-top">
        <div>
          <h2 id="skills-title">
            Skills &amp; Tools<span className="accent">.</span>
          </h2>
        </div>
        <p>
          Frontend (React, Next.js, TypeScript, Tailwind CSS), Backend &amp;
          Database (PHP, Node.js, MySQL, Supabase), and workflow tools. Click any
          3D pill to inspect its usage and filter matching projects.
        </p>
      </div>

      <div className="skills-arena-grid">
        <ToolsPlayground
          tools={TOOLS_DATA}
          selectedId={selectedId}
          onSelect={(id, viaClaw = false) => {
            setSelectedId(id)
            const isClaw = Boolean(viaClaw && id)
            setCapturedByClaw(isClaw)
            if (isClaw) {
              setRewardOpen(true)
            }
          }}
          matchCount={matchCount}
          releaseTrigger={releaseTrigger}
        />

        {selectedTool && (() => {
          const icon = TOOL_ICONS[selectedTool.slug]
          return (
            <aside
              className="flex flex-col items-start rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6"
              aria-label="Skill inspector"
            >
              <span className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surface-muted)] px-[10px] py-[4px] text-[12px] font-medium text-[var(--ink-muted)]">
                {capturedByClaw ? "Captured" : "Selected"}
              </span>

              <div className="mt-4 flex items-center gap-3">
                <div
                  className="flex h-[42px] w-[42px] flex-shrink-0 items-center justify-center rounded-[11px]"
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
                      width={20}
                      height={20}
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d={icon.path} />
                    </svg>
                  ) : (
                    <Sparkles size={20} aria-hidden="true" />
                  )}
                </div>
                <h3 className="text-[24px] font-semibold leading-tight text-[var(--ink)]">
                  {selectedTool.name}
                </h3>
              </div>

              <p className="mt-3 text-[14.5px] leading-[1.6] text-[var(--ink-muted)]">
                {selectedTool.note}
              </p>

              <Link
                to={`/projects?tool=${encodeURIComponent(selectedTool.slug)}`}
                className="btn-primary-matte mt-5 h-[42px] w-fit self-start px-[18px] text-[14px] active:scale-[0.98]"
              >
                <span>
                  View Related Projects ({matchingProjects.length})
                </span>
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </aside>
          )
        })()}
      </div>

      <CaptureRewardModal
        open={rewardOpen}
        tool={selectedTool}
        matchingProjects={matchingProjects}
        onClose={() => {
          setRewardOpen(false)
          setReleaseTrigger((v) => v + 1)
        }}
        onViewProjects={(slug) => {
          setRewardOpen(false)
          navigate(`/projects?tool=${encodeURIComponent(slug)}`)
        }}
      />
    </section>
  )
}
