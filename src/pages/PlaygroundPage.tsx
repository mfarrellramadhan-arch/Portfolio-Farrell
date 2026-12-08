import { useNavigate } from "react-router-dom"
import ToolsPlayground from "../components/three/tools/ToolsPlayground"
import { TOOLS_DATA } from "../data/tools"
import { projects } from "../data/projects"

const matchCount = (id: string) =>
  projects.filter((project) => project.toolIds.includes(id)).length

export default function PlaygroundPage() {
  const navigate = useNavigate()

  const selectTool = (id: string | null) => {
    navigate(id ? `/projects?tool=${encodeURIComponent(id)}` : "/projects")
  }

  return (
    <section
      className="container playground-page"
      aria-labelledby="playground-title"
    >
      <div className="section-top">
        <div>
          <h2 id="playground-title">Tools &amp; Stack.</h2>
        </div>
        <p>Pick up a tool, give it a nudge, then open the projects that use it.</p>
      </div>
      <ToolsPlayground
        tools={TOOLS_DATA}
        selectedId={null}
        onSelect={selectTool}
        matchCount={matchCount}
      />
    </section>
  )
}
