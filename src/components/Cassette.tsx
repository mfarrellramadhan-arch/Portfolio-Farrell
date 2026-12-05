export default function Cassette({
  small = false,
  dark = false,
}: {
  small?: boolean
  dark?: boolean
}) {
  return (
    <div
      className={`cassette ${small ? "cassette-small" : ""}`}
      aria-hidden="true"
    >
      <i className="screw screw-one" />
      <i className="screw screw-two" />
      <div className="cassette-label">
        <div className="tape-title">
          <span>
            {small ? (dark ? "SIDE B" : "SIDE A") : "TOKYO AFTER HOURS"}
          </span>
          <span>{small ? "" : "90"}</span>
        </div>
        <div className="tape-stripes" />
        <div className="tape-window">
          <div className="reel" />
          <span className="tape-line" />
          <div className="reel" />
        </div>
        {!small && (
          <div className="tape-caption">
            <span>シティ・ポップ</span>
            <span>STEREO / SIDE A</span>
          </div>
        )}
      </div>
      <div className="cassette-bottom">
        <i />
        <i />
      </div>
    </div>
  )
}
