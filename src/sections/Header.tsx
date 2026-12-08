import { useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { links } from "../data/links"
import { Moon, Search, Sun } from "lucide-react"
import Arrow from "../components/Arrow"
import { useThemeContext } from "../app/ThemeProvider"

export default function Header() {
  const { dark, toggleTheme } = useThemeContext()
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header>
      <div className="container header-inner">
        <Link className="logo" to="/">
          farrell's<span> / </span>space
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="cmdk-trigger"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("open-command-palette"))
            }
            aria-label="Open command palette"
            title="Command Palette (Ctrl/Cmd + K)"
          >
            <Search size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Search</span>
            <kbd>⌘K</kbd>
          </button>
          <button
            className="theme-toggle"
            onClick={(e) => toggleTheme(e.currentTarget)}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={dark}
          >
            {dark ? (
              <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
            )}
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
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) => (isActive ? "active" : "")}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
              <Arrow />
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
