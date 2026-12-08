export default function Cassette({ dark = false }: { dark?: boolean }) {
  return (
    <div className="cassette cassette-small" aria-hidden="true">
      <i className="screw screw-one" />
      <i className="screw screw-two" />
      <div className="cassette-label">
        <div className="tape-title">
          <span>{dark ? "SIDE B" : "SIDE A"}</span>
          <span />
        </div>
        <div className="tape-stripes" />
        <div className="tape-window">
          <div className="reel" />
          <span className="tape-line" />
          <div className="reel" />
        </div>
      </div>
      <div className="cassette-bottom">
        <i />
        <i />
      </div>
    </div>
  )
}
