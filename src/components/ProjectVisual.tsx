export default function ProjectVisual({
  kind,
  images = [],
}: {
  kind: string
  images?: string[]
}) {
  return (
    <div className={`project-visual visual-${kind}`} aria-hidden="true">
      {images.length > 0 ? (
        <div className="project-gallery">
          {images.map((image) => (
            <img key={image} src={image} alt="" />
          ))}
        </div>
      ) : kind === "radio" ? (
        <div className="mock-radio">
          <span>
            CITY POP RADIO <small>ON AIR</small>
          </span>
          <div className="record">
            <div />
          </div>
          <h4>Somewhere in Tokyo.</h4>
          <p>A soundtrack for the long way home.</p>
          <div className="radio-controls">01:24 ━━━━━━━━ 04:36</div>
        </div>
      ) : (
        <div className="mock-cms">
          <div className="cms-nav">
            tokyowave<span>Save draft &nbsp; Publish ↗</span>
          </div>
          <small>STORIES / NEW ARTICLE</small>
          <h4>
            A city that never
            <br />
            stops creating.
          </h4>
          <div className="cms-photo" />
          <p>Culture, design, and the spaces in between.</p>
        </div>
      )}
    </div>
  )
}
