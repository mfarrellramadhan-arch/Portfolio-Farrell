import { useState } from "react"
import { Link } from "react-router-dom"
import Arrow from "../components/Arrow"
import CvPreviewModal from "../components/CvPreviewModal"
import { asset } from "../lib/asset"
import { CITY, NAME, ROLE } from "../data/site"

export default function AboutSection() {
  const [cvOpen, setCvOpen] = useState(false)

  return (
    <section
      id="about"
      className="profile-section container"
      aria-labelledby="about-title"
    >
      <div className="profile-intro">
        <h2 id="about-title">
          About<span className="accent">.</span>
        </h2>
        <p>
          Building practical web applications with clear interfaces and
          reliable engineering.
        </p>
        <div className="hero-ctas">
          <button
            type="button"
            className="button primary"
            onClick={() => setCvOpen(true)}
          >
            View CV <Arrow />
          </button>
          <a
            className="button"
            href="/cv/Muhammad-Farrell-Ramadhan-CV.pdf"
            download="Muhammad-Farrell-Ramadhan-CV.pdf"
          >
            Download CV <Arrow diagonal />
          </a>
        </div>
        <Link className="text-link" to="/contact">
          Work with me <Arrow diagonal />
        </Link>
      </div>
      <div className="profile-details">
        <div className="profile-identity">
          <img src={asset("pfp/pfp.png")} alt={`${NAME} portrait`} />
          <div>
            <h3>{NAME}</h3>
            <span>{ROLE}</span>
            <small>
              Informatika — UPN &quot;Veteran&quot; Yogyakarta · {CITY}
            </small>
          </div>
        </div>
        <div className="profile-bio">
          <p>
            I&apos;m an informatics undergraduate at UPN &quot;Veteran&quot;
            Yogyakarta and a full-stack web developer based in {CITY}. I focus
            on building clean, maintainable web applications — from database
            schemas and backend logic to responsive frontend interfaces.
          </p>
          <p>
            My work spans React, TypeScript, Next.js, Node.js, PHP, and MySQL,
            with a focus on real-world workflows, accessible UI, and reliable
            production code.
          </p>
        </div>
      </div>

      <CvPreviewModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </section>
  )
}
