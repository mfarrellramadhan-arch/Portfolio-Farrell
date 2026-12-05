import { useEffect, useRef } from "react"
import type { Project } from "../data/projects"
import Arrow from "./Arrow"
import ProjectVisual from "./ProjectVisual"

export default function CaseStudyDialog({
  selected,
  onClose,
}: {
  selected: Project | null
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (selected) dialog.current?.showModal()
    else dialog.current?.close()
  }, [selected])
  return (
    <dialog
      ref={dialog}
      className="case-dialog"
      onCancel={() => onClose()}
      onClose={() => onClose()}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {selected && (
        <div>
          <div className="dialog-heading">
            <span className="eyebrow">PROJECT NOTES / {selected.year}</span>
            <button
              className="icon-button"
              onClick={() => onClose()}
              aria-label="Close case study"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="m6 6 12 12M6 18 18 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </button>
          </div>
          <ProjectVisual kind={selected.visual} images={selected.images} />
          <h2>{selected.title}</h2>
          <p>{selected.desc}</p>
          <h3>The approach</h3>
          <p>{selected.detail}</p>
          <div className="project-tags">
            {selected.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <p className="small-note">
            Concept preview · Interface mockups are illustrative.
          </p>
          <button
            className="button primary"
            onClick={() => {
              onClose()
              document
                .getElementById("contact")
                ?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            Discuss a similar project <Arrow />
          </button>
        </div>
      )}
    </dialog>
  )
}
