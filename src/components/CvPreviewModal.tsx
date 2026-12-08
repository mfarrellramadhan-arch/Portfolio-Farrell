import { useEffect } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { useLenis } from "lenis/react"
import { Download, Printer, X } from "lucide-react"
import {
  CONTACT_EMAIL,
  CV_PDF_FILENAME,
  CV_PDF_PATH,
  EDUCATION,
  NAME,
  ORGANIZATION,
  ROLE,
  CITY,
  SOCIAL_LINKS,
} from "../data/site"
import { projects } from "../data/projects"

interface CvPreviewModalProps {
  open: boolean
  onClose: () => void
}

const TECHNICAL_SKILLS = [
  {
    category: "Frontend",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "HTML",
      "CSS",
      "Three.js",
      "Web Audio",
    ],
  },
  {
    category: "Backend & Database",
    items: ["PHP", "MySQL (3NF)", "Supabase", "REST APIs"],
  },
  {
    category: "Tools & Workflow",
    items: ["Git", "GitHub", "Figma", "Google Search Console", "Vite"],
  },
] as const

const CERTIFICATIONS = [
  {
    title: "Introduction to LLM Models",
    issuer: "IBM",
    year: "2026",
  },
  {
    title: "Aplikasi Tools IBM Bob",
    issuer: "IBM",
    year: "2026",
  },
  {
    title: "Python & Web Development Coursework",
    issuer: "Dicoding Indonesia",
  },
  {
    title: "Cloud & AI Skills Labs",
    issuer: "Google Skills Arcade",
  },
  {
    title: "Verified Student Developer Pack",
    issuer: "GitHub",
  },
  {
    title: "Electrical Shockwave Robotic Competition",
    issuer: "UMY",
  },
] as const

export default function CvPreviewModal({ open, onClose }: CvPreviewModalProps) {
  const lenis = useLenis()

  useEffect(() => {
    if (open) {
      lenis?.stop()
    } else {
      lenis?.start()
    }
    return () => {
      lenis?.start()
    }
  }, [lenis, open])

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <Dialog.Portal
        container={typeof document === "undefined" ? undefined : document.body}
      >
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content
          className="modal-content"
          data-lenis-prevent
          aria-describedby={undefined}
          style={{
            display: "flex",
            flexDirection: "column",
            maxHeight: "88vh",
            overflow: "hidden",
            padding: 0,
          }}
        >
          {/* Fixed Header & Action Toolbar */}
          <header
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between"
            style={{
              flexShrink: 0,
              padding: "20px 24px 18px",
              borderBottom: "1px solid var(--line)",
              background: "var(--surface)",
              gap: "12px",
            }}
          >
            {/* Title + Badge */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                minWidth: 0,
              }}
            >
              <Dialog.Title
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  color: "var(--ink)",
                }}
              >
                Curriculum Vitae
              </Dialog.Title>
              <span
                style={{
                  fontSize: "12px",
                  color: "var(--ink-muted)",
                  background: "var(--surface-muted)",
                  border: "1px solid var(--line)",
                  borderRadius: "999px",
                  padding: "2px 9px",
                  whiteSpace: "nowrap",
                }}
              >
                {CV_PDF_FILENAME}
              </span>
            </div>

            {/* Action Buttons + Close */}
            <div
              className="mt-[14px] sm:mt-0"
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <a
                href={CV_PDF_PATH}
                download={CV_PDF_FILENAME}
                className="btn-primary-matte"
                style={{
                  height: "38px",
                  padding: "0 14px",
                  fontSize: "13.5px",
                  whiteSpace: "nowrap",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  textDecoration: "none",
                }}
              >
                <Download size={15} />
                <span>Download PDF</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                style={{
                  height: "38px",
                  padding: "0 14px",
                  borderRadius: "10px",
                  border: "1px solid var(--line)",
                  background: "var(--surface-muted)",
                  color: "var(--ink)",
                  fontSize: "13.5px",
                  fontWeight: 500,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                }}
              >
                <Printer size={15} />
                <span>Print CV</span>
              </button>

              <Dialog.Close
                aria-label="Close modal"
                style={{
                  width: "34px",
                  height: "34px",
                  flexShrink: 0,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "8px",
                  border: "1px solid var(--line)",
                  background: "var(--surface-muted)",
                  color: "var(--ink)",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </Dialog.Close>
            </div>
          </header>

          {/* Clean Resume Document Body */}
          <div
            data-lenis-prevent
            style={{
              flex: 1,
              overflowY: "auto",
              overscrollBehavior: "contain",
            }}
          >
            <article className="cv-sheet">
              {/* Sticky Resume Identity Header */}
              <header
                className="px-[20px] py-[16px] sm:px-[28px] sm:pt-[26px] sm:pb-[24px]"
                style={{
                  position: "sticky",
                  top: 0,
                  zIndex: 10,
                  background: "var(--surface)",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <h2
                  style={{
                    margin: "0 0 10px",
                    fontSize: "clamp(1.45rem, 2.8vw, 1.85rem)",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    lineHeight: 1.25,
                    color: "var(--ink)",
                  }}
                >
                  {NAME}
                </h2>
                <p
                  style={{
                    margin: "0 0 16px",
                    fontSize: "14.5px",
                    lineHeight: 1.5,
                    color: "var(--ink-muted)",
                  }}
                >
                  {ROLE} · {CITY}
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "10px 18px",
                    fontSize: "13.5px",
                  }}
                >
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                  <a
                    href={SOCIAL_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram
                  </a>
                </div>
              </header>

              {/* Scrollable Resume Sections */}
              <div className="px-[20px] pt-[26px] pb-[32px] sm:px-[28px]">
                {/* Summary */}
                <section>
                  <h3 style={{ marginBottom: "14px" }}>Summary</h3>
                  <p>
                    Informatics undergraduate at UPN &ldquo;Veteran&rdquo;
                    Yogyakarta and full-stack web developer focused on building
                    practical, end-to-end web applications. Experienced in
                    designing 3NF-normalized relational databases, responsive
                    React/Next.js interfaces, and production web systems.
                  </p>
                </section>

              {/* Selected Projects */}
              <section
                style={{
                  marginTop: "26px",
                  paddingTop: "22px",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <h3 style={{ marginBottom: "14px" }}>Selected Projects</h3>
                {projects.map((proj, index) => {
                  const isLast = index === projects.length - 1
                  return (
                    <div
                      key={proj.id}
                      className="cv-entry"
                      style={{
                        paddingBottom: isLast ? 0 : "16px",
                        marginBottom: isLast ? 0 : "16px",
                        borderBottom: isLast ? "none" : "1px solid var(--line)",
                      }}
                    >
                      <div
                        className="cv-entry-head"
                        style={{
                          gap: "12px",
                          alignItems: "baseline",
                          marginBottom: "4px",
                        }}
                      >
                        <strong>{proj.title}</strong>
                        <span style={{ flexShrink: 0 }}>{proj.year}</span>
                      </div>
                      <p
                        className="cv-entry-meta"
                        style={{
                          fontSize: "12.5px",
                          color: "var(--ink-muted)",
                          marginBottom: "6px",
                        }}
                      >
                        {proj.category} · {proj.tags.join(", ")}
                      </p>
                      <p style={{ fontSize: "13.5px", lineHeight: 1.55 }}>
                        {proj.detail}
                      </p>
                    </div>
                  )
                })}
              </section>

              {/* Education & Organization */}
              <section
                style={{
                  marginTop: "26px",
                  paddingTop: "22px",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <h3 style={{ marginBottom: "14px" }}>
                  Education &amp; Organization
                </h3>
                <div className="cv-entry">
                  <div
                    className="cv-entry-head"
                    style={{ gap: "12px", alignItems: "baseline" }}
                  >
                    <strong>{EDUCATION.institution}</strong>
                    <span style={{ flexShrink: 0 }}>{EDUCATION.period}</span>
                  </div>
                  <p>{EDUCATION.program}</p>
                </div>
                <div className="cv-entry">
                  <div
                    className="cv-entry-head"
                    style={{ gap: "12px", alignItems: "baseline" }}
                  >
                    <strong>
                      {ORGANIZATION.role} ({ORGANIZATION.localRole})
                    </strong>
                    <span style={{ flexShrink: 0 }}>{ORGANIZATION.period}</span>
                  </div>
                </div>
              </section>

              {/* Technical Skills */}
              <section
                style={{
                  marginTop: "26px",
                  paddingTop: "22px",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <h3 style={{ marginBottom: "14px" }}>Technical Skills</h3>
                <div className="cv-skills-list">
                  {TECHNICAL_SKILLS.map((group) => (
                    <p key={group.category}>
                      <strong>{group.category}:</strong>{" "}
                      {group.items.join(", ")}
                    </p>
                  ))}
                </div>
              </section>

              {/* Certifications & Achievements */}
              <section
                style={{
                  marginTop: "26px",
                  paddingTop: "22px",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <h3 style={{ marginBottom: "14px" }}>
                  Certifications &amp; Achievements
                </h3>
                <ul className="cv-bullets">
                  {CERTIFICATIONS.map((cert) => (
                    <li key={cert.title}>
                      <strong>{cert.title}</strong> — {cert.issuer}
                      {"year" in cert && cert.year ? ` (${cert.year})` : ""}
                    </li>
                  ))}
                </ul>
              </section>
              </div>
            </article>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
