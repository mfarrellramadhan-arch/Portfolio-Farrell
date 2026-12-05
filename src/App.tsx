import Header from "./sections/Header"
import HeroSection from "./sections/HeroSection"
import AboutSection from "./sections/AboutSection"
import ProjectsSection from "./sections/ProjectsSection"
import ToolsSection from "./sections/ToolsSection"
import ContactSection from "./sections/ContactSection"
import Footer from "./sections/Footer"
import useTheme from "./hooks/useTheme"
import useActiveSection from "./hooks/useActiveSection"
import "./styles/theme-reveal.css"

export default function App() {
  const { dark, toggleTheme } = useTheme()
  const active = useActiveSection()
  return (
    <div className="app">
      <a className="skip-link" href="#home">
        Skip to content
      </a>
      <Header dark={dark} onToggleTheme={toggleTheme} active={active} />
      <main>
        <HeroSection />
        <AboutSection />
        <ProjectsSection />
        <ToolsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  )
}
