import { useState } from "react"
import { projects, type Project } from "../data/projects"
import ProjectVisual from "../components/ProjectVisual"
import CaseStudyDialog from "../components/CaseStudyDialog"
import Arrow from "../components/Arrow"

export default function ProjectsSection() {
  const [filter, setFilter] = useState("All work")
  const [selected, setSelected] = useState<Project | null>(null)
  return (
    <>
      <section id="projects" className="section container">
        <div className="section-top">
          <div>
            <div className="eyebrow">
              01 / SELECTED WORK <span className="jp">作品</span>
            </div>
            <h2>A few things I’ve made.</h2>
          </div>
        </div>
        <div className="filter-bar">
          <div className="filters" aria-label="Filter projects">
            {["All work", "Design", "Development"].map((item) => (
              <button
                key={item}
                className={filter === item ? "selected" : ""}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
                {item === "All work" && <span>04</span>}
              </button>
            ))}
          </div>
          <span className="small-note">2023 — 2024</span>
        </div>
        <div className="project-grid">
          {projects
            .filter(
              (project) => filter === "All work" || project.type === filter,
            )
            .map((project) => (
              <article className="project-card" key={project.title}>
                <button
                  className="visual-button"
                  aria-label={`View ${project.title} case study`}
                  onClick={() => setSelected(project)}
                >
                  <ProjectVisual kind={project.visual} images={project.images} />
                  <span className="visual-open">
                    <Arrow diagonal />
                  </span>
                </button>
                <div className="project-meta">
                  <span>{project.category}</span>
                  <span>{project.year}</span>
                </div>
                <div className="project-title">
                  <h3>{project.title}</h3>
                  <button
                    aria-label={`View ${project.title} case study`}
                    className="icon-button"
                    onClick={() => setSelected(project)}
                  >
                    <Arrow diagonal />
                  </button>
                </div>
                <p>{project.desc}</p>
                <button
                  className="case-link"
                  onClick={() => setSelected(project)}
                >
                  View case study <Arrow />
                </button>
              </article>
            ))}
        </div>
      </section>
      <CaseStudyDialog selected={selected} onClose={() => setSelected(null)} />
    </>
  )
}
