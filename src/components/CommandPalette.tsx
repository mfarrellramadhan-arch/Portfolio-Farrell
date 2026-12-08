import { useContext, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Command } from "cmdk"
import {
  Compass,
  FileText,
  Home,
  Mail,
  Moon,
  Music,
  Search,
  Sparkles,
  Sun,
  Terminal,
  User,
  Wrench,
} from "lucide-react"
import confetti from "canvas-confetti"
import { COMMAND_ITEMS, type CommandItem } from "../data/commands"
import { useThemeContext } from "../app/ThemeProvider"
import { AudioPlayerContext } from "./AudioProvider"
import CvPreviewModal from "./CvPreviewModal"

const ROUTE_ITEMS: CommandItem[] = [
  {
    id: "nav-home",
    label: "Go to Home",
    description: "Return to the overview & 3D lanyard hero",
    category: "navigation",
    shortcut: "G H",
    keywords: ["home", "index", "start"],
    action: { type: "navigate", to: "/" },
  },
  {
    id: "nav-about",
    label: "Go to About",
    description: "Read background, education, and experience",
    category: "navigation",
    shortcut: "G A",
    keywords: ["about", "bio", "education", "experience"],
    action: { type: "navigate", to: "/about" },
  },
]

const ALL_COMMANDS: CommandItem[] = [...ROUTE_ITEMS, ...COMMAND_ITEMS]

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [cvOpen, setCvOpen] = useState(false)
  const [terminalOutput, setTerminalOutput] = useState<string[] | null>(null)
  const navigate = useNavigate()
  const { dark, toggleTheme } = useThemeContext()
  const audio = useContext(AudioPlayerContext)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    const onOpenEvent = () => setOpen(true)

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("open-command-palette", onOpenEvent)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("open-command-palette", onOpenEvent)
    }
  }, [])

  useEffect(() => {
    if (!open) {
      setTerminalOutput(null)
    }
  }, [open])

  const runAction = (item: CommandItem) => {
    switch (item.action.type) {
      case "navigate":
        navigate(item.action.to)
        setOpen(false)
        break
      case "toggle-theme":
        toggleTheme()
        setOpen(false)
        break
      case "toggle-audio":
        audio?.toggle()
        setOpen(false)
        break
      case "trigger-confetti":
        void confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } })
        setOpen(false)
        break
      case "terminal-reply":
        setTerminalOutput(item.action.output)
        break
      case "external-link":
        window.open(item.action.url, "_blank", "noopener,noreferrer")
        setOpen(false)
        break
    }
  }

  const iconFor = (item: CommandItem) => {
    if (item.id === "nav-home") return <Home size={14} aria-hidden="true" />
    if (item.id === "nav-about") return <User size={14} aria-hidden="true" />
    if (item.id === "nav-projects")
      return <Compass size={14} aria-hidden="true" />
    if (item.id === "nav-tools") return <Wrench size={14} aria-hidden="true" />
    if (item.id === "nav-contact") return <Mail size={14} aria-hidden="true" />
    if (item.id === "sys-theme")
      return dark ? (
        <Sun size={14} aria-hidden="true" />
      ) : (
        <Moon size={14} aria-hidden="true" />
      )
    if (item.id === "sys-cassette")
      return <Music size={14} aria-hidden="true" />
    if (item.id === "cmd-party")
      return <Sparkles size={14} aria-hidden="true" />
    return <Terminal size={14} aria-hidden="true" />
  }

  const navItems = ALL_COMMANDS.filter((c) => c.category === "navigation")
  const sysItems = ALL_COMMANDS.filter((c) => c.category === "theme")
  const termItems = ALL_COMMANDS.filter((c) => c.category === "terminal")

  return (
    <>
      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        label="Command Palette"
        className="cmdk-dialog"
        data-lenis-prevent
      >
        <div className="cmdk-input-wrap">
          <Search size={15} className="cmdk-search-icon" aria-hidden="true" />
          <Command.Input
            placeholder="Type a command or search..."
            className="cmdk-input"
          />
          <kbd className="cmdk-kbd">ESC</kbd>
        </div>

        <Command.List className="cmdk-list" data-lenis-prevent>
          <Command.Empty className="cmdk-empty">
            No matching commands found.
          </Command.Empty>

          {terminalOutput && (
            <div className="cmdk-terminal-output" role="status">
              {terminalOutput.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          )}

          <Command.Group heading="Navigation" className="cmdk-group">
            {navItems.map((item) => (
              <Command.Item
                key={item.id}
                value={`${item.label} ${item.keywords.join(" ")}`}
                onSelect={() => runAction(item)}
                className="cmdk-item"
              >
                <span className="cmdk-item-icon">{iconFor(item)}</span>
                <span className="cmdk-item-text">
                  <strong>{item.label}</strong>
                  <span>{item.description}</span>
                </span>
                {item.shortcut && (
                  <kbd className="cmdk-kbd">{item.shortcut}</kbd>
                )}
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading="Controls & Actions" className="cmdk-group">
            {sysItems.map((item) => (
              <Command.Item
                key={item.id}
                value={`${item.label} ${item.keywords.join(" ")}`}
                onSelect={() => runAction(item)}
                className="cmdk-item"
              >
                <span className="cmdk-item-icon">{iconFor(item)}</span>
                <span className="cmdk-item-text">
                  <strong>{item.label}</strong>
                  <span>{item.description}</span>
                </span>
                {item.shortcut && (
                  <kbd className="cmdk-kbd">{item.shortcut}</kbd>
                )}
              </Command.Item>
            ))}
            <Command.Item
              value="Open CV Preview Resume Download"
              onSelect={() => {
                setOpen(false)
                setCvOpen(true)
              }}
              className="cmdk-item"
            >
              <span className="cmdk-item-icon">
                <FileText size={14} aria-hidden="true" />
              </span>
              <span className="cmdk-item-text">
                <strong>Preview &amp; Download CV</strong>
                <span>Open the interactive curriculum vitae modal</span>
              </span>
              <kbd className="cmdk-kbd">CV</kbd>
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Terminal" className="cmdk-group">
            {termItems.map((item) => (
              <Command.Item
                key={item.id}
                value={`${item.label} ${item.keywords.join(" ")}`}
                onSelect={() => runAction(item)}
                className="cmdk-item"
              >
                <span className="cmdk-item-icon">{iconFor(item)}</span>
                <span className="cmdk-item-text">
                  <strong>{item.label}</strong>
                  <span>{item.description}</span>
                </span>
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command.Dialog>

      <CvPreviewModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </>
  )
}
