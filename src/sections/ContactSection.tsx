import { useState } from "react"
import Arrow from "../components/Arrow"

export default function ContactSection() {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", message: "" })
  const [draftReady, setDraftReady] = useState(false)
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("haru@harustudio.jp")
      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }
  const mailto = `mailto:haru@harustudio.jp?subject=${encodeURIComponent(`Project enquiry from ${form.name}`)}&body=${encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`)}`
  return (
    <section id="contact" className="container section contact-grid">
      <div>
        <div className="eyebrow">
          03 / GET IN TOUCH <span className="jp">連絡</span>
        </div>
        <h2>
          Good things start
          <br />
          with a conversation<span className="accent">.</span>
        </h2>
        <p className="contact-description">
          Have a project in mind, or just a good question?
          <br />
          I’d love to hear from you.
        </p>
        <a className="email-link" href="mailto:mfarrellramadhan@gmail.com">
          mfarrellramadhan@gmail.com <Arrow diagonal />
        </a>
        <button className="copy-button" onClick={copyEmail}>
          {copied ? "Email copied" : "Copy email address"}
        </button>
        {copyError && (
          <p role="status">Please copy the email address above manually.</p>
        )}
        <div className="contact-availability">
          <span className="status-dot" />
          <span>
            Open for Q4 2026 projects
            <br />
            <small>Based in Yogyakarta · Working worldwide</small>
          </span>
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
