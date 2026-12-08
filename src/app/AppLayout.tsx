import { Outlet } from "react-router-dom"
import MotionProvider from "../components/MotionProvider"
import SmoothScroll from "../components/SmoothScroll"
import AudioProvider from "../components/AudioProvider"
import RouteScroll from "../components/RouteScroll"
import CassetteDock from "../components/CassetteDock"
import Header from "../sections/Header"
import Footer from "../sections/Footer"
import ThemeProvider from "./ThemeProvider"
import Preloader from "../components/Preloader"
import CommandPalette from "../components/CommandPalette"
import "../styles/theme-spread.css"

/**
 * The persistent shell. Audio, theme, scrolling and the dock live outside the
 * routed `<Outlet />`, so navigation never resets playback or scroll state.
 */
export default function AppLayout() {
  return (
    <MotionProvider>
      <ThemeProvider>
        <SmoothScroll>
          <AudioProvider>
            <RouteScroll />
            <Preloader />
            <div className="app">
              <a className="skip-link" href="#main-content">
                Skip to content
              </a>
              <Header />
              <main id="main-content">
                <Outlet />
              </main>
              <Footer />
            </div>
            <CassetteDock />
            <CommandPalette />
          </AudioProvider>
        </SmoothScroll>
      </ThemeProvider>
    </MotionProvider>
  )
}
