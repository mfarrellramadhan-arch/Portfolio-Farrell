import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useLenis } from "lenis/react"
import Arrow from "../components/Arrow"

export default function Footer() {
  const lenis = useLenis()
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const backToTop = () => {
    if (lenis) lenis.scrollTo(0)
    else window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer className="container">
      <div className="footer-top">
        <Link className="logo" to="/">
          farrell's<span> / </span>space
        </Link>

        <a
          className="text-link"
          href="#main-content"
          onClick={(event) => {
            event.preventDefault()
            backToTop()
          }}
        >
          Back to top <Arrow diagonal />
        </a>
      </div>
      <div className="footer-bottom">
        <span>© {time.getFullYear()} Farrell Ramadhan</span>
        <div className="clock">
          <span className="status-dot" /> YOGYAKARTA{" "}
          <time>
            {time.toLocaleTimeString("en-GB", {
              timeZone: "Asia/Jakarta",
              hour12: false,
            })}
          </time>
          <span>WIB</span>
        </div>
      </div>
    </footer>
  )
}
