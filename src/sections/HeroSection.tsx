import { useRef, useState } from "react"
import Cassette from "../components/Cassette"
import Arrow from "../components/Arrow"

export default function HeroSection() {
  const [flipped, setFlipped] = useState(false)
  const artwork = useRef<HTMLButtonElement>(null)
  return (
    <section id="home" className="hero container">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="status-dot" /> DESIGNER & DEVELOPER · Yogyakarya, IDN
        </div>
        <h1>
          Thoughtful design.
          <br />
          Built to <span>feel right.</span>
        </h1>
        <p className="hero-description">
          I’m Farrell, a designer and developer turning complex ideas into clear,
          considered digital experiences.
        </p>
        <div className="hero-ctas">
          <a className="button primary" href="#projects">
            Explore my work <Arrow diagonal />
          </a>
          <a className="text-link" href="#contact">
            Let’s talk <Arrow />
          </a>
        </div>
        <div className="hero-note">
          <span className="status-dot" /> Available for select collaborations{" "}
          <span className="jp">よろしく。</span>
        </div>
      </div>
      <div className="hero-art">
        <div className="art-meta">
          <span>OBJECT NO. 001</span>
          <span>少し懐かしく。</span>
        </div>
        <div className="art-stage">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <button
            ref={artwork}
            className={`cassette-object ${flipped ? "is-flipped" : ""}`}
            aria-label="Rotate the 3D cassette"
            aria-pressed={flipped}
            onClick={() => setFlipped(!flipped)}
            onPointerMove={(event) => {
              if (
                event.pointerType !== "mouse" ||
                window.matchMedia("(prefers-reduced-motion: reduce)").matches
              )
                return
              const rect = event.currentTarget.getBoundingClientRect()
              event.currentTarget.style.setProperty(
                "--tilt-x",
                `${(event.clientY - rect.top - rect.height / 2) / 30}deg`,
              )
              event.currentTarget.style.setProperty(
                "--tilt-y",
                `${(event.clientX - rect.left - rect.width / 2) / 25}deg`,
              )
            }}
            onPointerLeave={() => {
              artwork.current?.style.setProperty("--tilt-x", "0deg")
              artwork.current?.style.setProperty("--tilt-y", "0deg")
            }}
          >
            <Cassette />
          </button>
          <span className="art-coordinate">35°40′ N &nbsp; 139°45′ E</span>
        </div>
        <div className="art-caption">
          <span>HOVER TO EXPLORE · CLICK TO ROTATE</span>
        </div>
      </div>
    </section>
  )
}
