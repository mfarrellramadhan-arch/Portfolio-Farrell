import { tools } from "../data/tools"
import Arrow from "../components/Arrow"

export default function ToolsSection() {
  return (
    <section id="tools" className="tools-section">
      <div className="container section">
        <div className="section-top">
          <div>
            <div className="eyebrow">
              02 / MY TOOLKIT <span className="jp">ツール</span>
            </div>
            <h2>Good tools. Better outcomes.</h2>
          </div>
        </div>
        <div className="tools-grid">
          {tools.map(([name, category, icon]) => (
            <div key={name} className="tool-card" tabIndex={0}>
              <span className="tool-icon">{icon}</span>
              <div>
                <strong>{name}</strong>
                <span>{category}</span>
              </div>
              <Arrow diagonal />
            </div>
          ))}
        </div>
        <div className="tool-footnote">
          <span>Always learning. Always refining.</span>
          <span>つくる、を楽しむ。</span>
        </div>
      </div>
    </section>
  )
}
