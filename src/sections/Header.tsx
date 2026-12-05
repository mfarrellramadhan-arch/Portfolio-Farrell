import { useState } from "react"
import { links } from "../data/links"
import Cassette from "../components/Cassette"
import Arrow from "../components/Arrow"

export default function Header({
  dark,
  onToggleTheme,
  active,
}: {
  dark: boolean
  onToggleTheme: () => void
  active: string
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header>
      <div className="container header-inner">
        <a className="logo" href="#home">
          farrell's<span> / </span>space<sup>®</sup>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <a
              className={active === link ? "active" : ""}
              key={link}
              href={`#${link.toLowerCase()}`}
              aria-current={active === link ? "location" : undefined}
            >
              {link}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={dark}
          >
            <Cassette small dark={dark} />
            <span>{dark ? "Dark" : "Light"}</span>
          </button>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle navigation"
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav
          id="mobile-menu"
          className="mobile-menu"
          aria-label="Mobile navigation"
        >
          {links.map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className={active === link ? "active" : ""}
              aria-current={active === link ? "location" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {link}
              <Arrow />
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
