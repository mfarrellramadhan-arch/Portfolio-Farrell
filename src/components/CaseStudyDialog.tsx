import { useNavigate } from "react-router-dom"
import type { Project } from "../data/projects"
import Arrow from "./Arrow"
import ModalShell from "./ModalShell"
import ProjectVisual from "./ProjectVisual"

export default function CaseStudyDialog({
  selected,
  initialView = 0,
  onClose,
}: {
  selected: Project | null
  initialView?: number
  onClose: () => void
}) {
  const navigate = useNavigate()

  return (
    <ModalShell
      open={Boolean(selected)}
      onClose={onClose}
      title={selected ? selected.title : "Case Study"}
      description={selected ? `Details · ${selected.year}` : undefined}
    >
      {selected && (
        <div className="case-study-body">
          <ProjectVisual
            kind={selected.visual}
            images={selected.images}
            image={selected.image}
            title={selected.title}
            viewIndex={initialView}
          />
          <h2>{selected.title}</h2>
          <p>{selected.desc}</p>
          <h3>Details</h3>
          <p>{selected.detail}</p>
          <div className="project-tags">
            {selected.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <button
            className="button primary"
            onClick={() => {
              onClose()
              navigate("/about#contact")
            }}
          >
            Contact <Arrow />
          </button>
        </div>
      )}
    </ModalShell>
  )
}
