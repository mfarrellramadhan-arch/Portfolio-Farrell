import { useState } from "react"
import { Link } from "react-router-dom"
import HeroSection from "../sections/HeroSection"
import Arrow from "../components/Arrow"
import CvPreviewModal from "../components/CvPreviewModal"
import ProjectVisual from "../components/ProjectVisual"
import { projects } from "../data/projects"

const featured = projects.slice(0, 2)

export default function HomePage() {
  const [cvOpen, setCvOpen] = useState(false)

  return (
    <>
      <HeroSection />

      <section className="container section home-about" aria-labelledby="home-about-title">
        <div className="home-about-grid">
          <div className="home-about-copy">
            <h2 id="home-about-title">About.</h2>
            <p>
              I&apos;m Farrell, an Informatics undergraduate at UPN &ldquo;Veteran&rdquo;
              Yogyakarta and a full-stack web developer focused on building
              practical, well-structured web applications.
            </p>
            <p>
              I enjoy working across the full stack — from designing clean,
              responsive user interfaces to structuring relational databases and
              backend logic that support real-world workflows.
            </p>
          </div>
          <div className="home-about-card">
            <ul className="home-about-list">
              <li>
                <strong>Frontend Interfaces</strong>
                <span>React, TypeScript, and accessible UI systems</span>
              </li>
              <li>
                <strong>Backend &amp; Relational Databases</strong>
                <span>Structured APIs, auth flows, and SQL schemas</span>
              </li>
              <li>
                <strong>UI/UX Implementation</strong>
                <span>Responsive layouts with tactile, intentional motion</span>
              </li>
            </ul>
            <Link className="text-link home-about-link" to="/about">
              More about me <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className="container section home-featured" aria-labelledby="home-work-title">
        <div className="section-top">
          <div>
            <h2 id="home-work-title">Selected work.</h2>
          </div>
          <Link className="text-link" to="/projects">
            View all projects <Arrow />
          </Link>
        </div>
        <div className="home-featured-grid">
          {featured.map((project) => (
            <Link
              key={project.id}
              className="home-project-card"
              to="/projects"
              aria-label={`View ${project.title} in the project catalog`}
            >
              <div className="home-project-visual">
                <ProjectVisual
                  kind={project.visual}
                  images={project.images}
                  image={project.image}
                  title={project.title}
                />
              </div>
              <div className="home-project-meta">
                <span>{project.category}</span>
                <span>{project.year}</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section home-playground-cta">
        <div>
          <h2>Looking for a full-stack developer?</h2>
          <p>
            I&apos;m open to internships, freelance projects, and full-time
            opportunities.
          </p>
        </div>
        <div className="hero-ctas">
          <Link className="button primary" to="/contact">
            Get in touch <Arrow diagonal />
          </Link>
          <button
            type="button"
            className="button secondary"
            onClick={() => setCvOpen(true)}
          >
            Download CV <Arrow />
          </button>
        </div>
      </section>

      <CvPreviewModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </>
  )
}
