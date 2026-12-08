import { m, useReducedMotion } from "motion/react"
import type { ToolItem } from "../../../data/tools"

export interface ToolChipsProps {
  tools: ToolItem[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  matchCount: (id: string) => number
}

export default function ToolChips({
  tools,
  selectedId,
  onSelect,
  matchCount,
}: ToolChipsProps) {
  const reducedMotion = useReducedMotion()

  return (
    <ul
      className="tool-chip-list"
      aria-label="Choose a technology to filter projects"
    >
      {tools.map((tool) => {
        const selected = selectedId === tool.slug
        const count = matchCount(tool.slug)
        return (
          <li key={tool.slug}>
            <m.button
              type="button"
              className={`tool-chip tool-chip-${tool.color}${
                selected ? " selected" : ""
              }`}
              aria-pressed={selected}
              onClick={() => onSelect(selected ? null : tool.slug)}
              title={tool.note}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: reducedMotion ? 0 : 0.16 }}
            >
              <span className="tool-chip-name">{tool.name}</span>
              <span className="tool-chip-count">{count}</span>
            </m.button>
          </li>
        )
      })}
    </ul>
  )
}
