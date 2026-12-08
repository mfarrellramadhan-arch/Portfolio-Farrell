import { useState } from "react"
import { ArrowUpRight, Check, Copy, FileDown } from "lucide-react"
import Arrow from "../components/Arrow"

function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  )
}

function LinkedinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}
import {
  AVAILABILITY,
  CITY,
  CONTACT_EMAIL,
  CV_PDF_FILENAME,
  CV_PDF_PATH,
  SOCIAL_LINKS,
} from "../data/site"

export default function ContactSection() {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", message: "" })
  const [draftReady, setDraftReady] = useState(false)
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Project enquiry from ${form.name}`)}&body=${encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`)}`
  return (
    <section id="contact" className="container section contact-grid">
      <div>
        <h2>
          Contact<span className="accent">.</span>
        </h2>
        <p className="contact-description">
          Have a project in mind, or a question about my work?
          <br />
          Send a message or email me directly.
        </p>
        <a className="email-link" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL} <Arrow diagonal />
        </a>
        <button
          className="copy-button"
          onClick={copyEmail}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? "Email copied" : "Copy email address"}</span>
        </button>
        <div
          className="hero-note"
          style={{
            marginTop: "20px",
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <a
            className="text-link"
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "6px 10px",
              borderRadius: "8px",
              border: "1px solid var(--line)",
              background: "var(--surface-muted)",
            }}
          >
            <GithubIcon size={16} />
            <span>GitHub</span>
            <ArrowUpRight size={14} />
          </a>
          <a
            className="text-link"
            href={SOCIAL_LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "6px 10px",
              borderRadius: "8px",
              border: "1px solid var(--line)",
              background: "var(--surface-muted)",
            }}
          >
            <LinkedinIcon size={16} />
            <span>LinkedIn</span>
            <ArrowUpRight size={14} />
          </a>
          <a
            className="text-link"
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "6px 10px",
              borderRadius: "8px",
              border: "1px solid var(--line)",
              background: "var(--surface-muted)",
            }}
          >
            <InstagramIcon size={16} />
            <span>Instagram</span>
            <ArrowUpRight size={14} />
          </a>
          <a
            className="text-link"
            href={CV_PDF_PATH}
            download={CV_PDF_FILENAME}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "6px 10px",
              borderRadius: "8px",
              border: "1px solid var(--line)",
              background: "var(--surface-muted)",
            }}
          >
            <FileDown size={16} />
            <span>Download CV</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
        {copyError && (
          <p role="status">Please copy the email address above manually.</p>
        )}
        <div className="contact-availability">
          {AVAILABILITY ? (
            <>
              <span className="status-dot" />
              <span>
                {AVAILABILITY}
                <br />
                <small>Based in {CITY}</small>
              </span>
            </>
          ) : (
            <span>
              <small>Based in {CITY}</small>
            </span>
          )}
        </div>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setDraftReady(true)
          window.location.href = mailto
        }}
      >
        <div className="form-intro">
          <span>Tell me a little about your idea.</span>
          <Arrow diagonal />
        </div>
        <div className="form-row">
          <div className="float-label-group">
            <input
              id="name"
              autoComplete="name"
              placeholder=" "
              required
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
            />
            <label htmlFor="name">Your name</label>
          </div>
          <div className="float-label-group">
            <input
              id="email"
              autoComplete="email"
              type="email"
              placeholder=" "
              required
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
            />
            <label htmlFor="email">Email address</label>
          </div>
        </div>
        <div className="float-label-group">
          <textarea
            id="message"
            placeholder=" "
            rows={5}
            required
            value={form.message}
            onChange={(event) =>
              setForm({ ...form, message: event.target.value })
            }
          />
          <label htmlFor="message">What are you thinking?</label>
        </div>
        <div className="form-bottom">
          <button className="button primary" type="submit">
            Let’s connect <Arrow diagonal />
          </button>
        </div>
        {draftReady && (
          <p role="status" className="form-status">
            Your email draft is ready. Send it from your email app, or{" "}
            <a href={mailto}>open the draft again</a>.
          </p>
        )}
      </form>
    </section>
  )
}
