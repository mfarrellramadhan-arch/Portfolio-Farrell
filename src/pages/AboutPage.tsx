import { useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Code2,
  Database,
  FileText,
  GraduationCap,
  Layers,
  Users,
} from "lucide-react"
import CertificateModal from "../components/CertificateModal"
import CvPreviewModal from "../components/CvPreviewModal"
import { CERTIFICATIONS, type Certification } from "../data/certifications"
import { asset } from "../lib/asset"
import { CITY, NAME, ROLE } from "../data/site"

const FOCUS_AREAS = [
  {
    icon: Code2,
    title: "Full-Stack Web Engineering",
    description:
      "React, TypeScript, Next.js, Node.js, and PHP — building maintainable, end-to-end web applications.",
  },
  {
    icon: Database,
    title: "Database & System Architecture",
    description:
      "MySQL 3NF normalization, Supabase, REST APIs, and Cloudflare Security for reliable data workflows.",
  },
  {
    icon: Layers,
    title: "UI/UX & Tactile Frontend",
    description:
      "Figma prototyping, accessible design systems, and performance-conscious motion across viewports.",
  },
] as const

export default function AboutPage() {
  const [cvOpen, setCvOpen] = useState(false)
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null)

  return (
    <div className="page">
      <div className="container about-page">
        {/* 1. Recruiter Hook & Engineering Narrative */}
        <section className="about-hero" aria-labelledby="about-headline">
          <div className="about-hero-header">
            <div className="about-identity-pill">
              <img src={asset("pfp/pfp.png")} alt={`${NAME} portrait`} />
              <div>
                <strong>Muhammad Farrell Ramadhan Al Farabi</strong>
                <span>
                  {ROLE} · {CITY}
                </span>
              </div>
            </div>
            <h1 id="about-headline" className="about-headline">
              Bridging Informatics fundamentals with production-ready web
              systems.
            </h1>
          </div>

          <div className="about-narrative">
            <p>
              I&apos;m Muhammad Farrell Ramadhan Al Farabi, an Informatics
              undergraduate in Yogyakarta focused on shipping practical,
              end-to-end web applications. From 3NF relational database modeling
              and PHP/Node.js backends to responsive React and TypeScript
              interfaces, I build systems designed for clarity, reliability, and
              everyday use.
            </p>
            <p>
              My project work centers on real operational needs — including
              local business websites, travel platforms, and boarding house
              management systems — where clean data schemas, predictable APIs,
              and accessible interfaces directly improve how people work.
            </p>
          </div>

          <div
            className="about-focus-grid"
            aria-label="Core engineering focus areas"
          >
            {FOCUS_AREAS.map(({ icon: Icon, title, description }) => (
              <article key={title} className="about-matte-card">
                <div className="about-card-icon">
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h2>{title}</h2>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 2. Education & Organizational Experience */}
        <section
          className="about-section"
          aria-labelledby="about-background-title"
        >
          <div className="about-section-head">
            <h2 id="about-background-title">Education &amp; Experience</h2>
            <p>Academic foundation and early creative leadership.</p>
          </div>

          <div className="about-two-col">
            <article className="about-matte-card about-bg-card">
              <div className="about-card-header">
                <div className="about-card-icon">
                  <GraduationCap
                    size={20}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
                <span className="about-meta-tag">Cohort IF 26</span>
              </div>
              <h3>
                Universitas Pembangunan Negeri &ldquo;Veteran&rdquo; Yogyakarta
                (UPN &ldquo;Veteran&rdquo; Yogyakarta)
              </h3>
              <p className="about-card-subtitle">
                Bachelor of Informatics (<em>S1 Informatika — Cohort IF 26</em>)
                · {CITY}
              </p>
              <p className="about-card-body">
                Focusing on algorithms, discrete mathematics, relational database
                systems, and software engineering fundamentals while shipping
                live client web systems.
              </p>
            </article>

            <article className="about-matte-card about-bg-card">
              <div className="about-card-header">
                <div className="about-card-icon">
                  <Users size={20} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span className="about-meta-tag">Secondary School</span>
              </div>
              <h3>
                OSIS — Creative Media Division (
                <em>Anggota Divisi Media Kreatif</em>)
              </h3>
              <p className="about-card-subtitle">
                Organizational &amp; Leadership Experience
              </p>
              <p className="about-card-body">
                Produced visual communication assets, event publications, and
                digital media layouts, building early discipline in visual
                hierarchy, typography, and cross-team coordination.
              </p>
            </article>
          </div>
        </section>

        {/* 3. Certifications & Credentials */}
        <section
          className="about-section"
          aria-labelledby="about-certs-title"
        >
          <div className="about-section-head">
            <h2 id="about-certs-title">Certifications &amp; Credentials</h2>
            <p>
              Verified coursework, cloud labs, and developer tooling
              credentials.
            </p>
          </div>

          <div className="about-certs-grid">
            {CERTIFICATIONS.map((cert) => (
              <button
                type="button"
                key={cert.id}
                onClick={() => setSelectedCert(cert)}
                className="about-cert-card text-left w-full cursor-pointer transition-[border-color,transform] duration-[180ms] ease-out hover:border-[var(--ink-muted)]"
              >
                <div className="about-card-icon">
                  <Award size={18} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="about-cert-body">
                  <div className="about-cert-title-row">
                    <h3>{cert.title}</h3>
                    {cert.year && (
                      <span className="about-meta-tag">{cert.year}</span>
                    )}
                  </div>
                  <p className="about-cert-issuer">{cert.issuer}</p>
                  <p className="about-cert-scope">{cert.summary}</p>
                  <div className="mt-3 flex items-center justify-end gap-1 text-xs font-medium text-[var(--ink-muted)]">
                    <span>View certificate</span>
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Closing Recruiter Conversion CTA Banner */}
        <section className="about-cta-banner" aria-labelledby="about-cta-title">
          <div className="about-cta-copy">
            <h2 id="about-cta-title">Interested in working together?</h2>
            <p>
              Open to software engineering internships, freelance full-stack
              builds, and technical collaborations.
            </p>
          </div>
          <div className="about-cta-actions">
            <button
              type="button"
              className="button primary"
              onClick={() => setCvOpen(true)}
            >
              <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>View CV</span>
            </button>
            <Link className="button secondary" to="/contact">
              <span>Get in Touch</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      <CvPreviewModal open={cvOpen} onClose={() => setCvOpen(false)} />
      <CertificateModal
        cert={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
    </div>
  )
}
