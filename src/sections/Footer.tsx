import { useEffect, useState } from "react"
import Arrow from "../components/Arrow"

export default function Footer() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])
  return (
    <footer className="container">
      <div className="footer-top">
        <a className="logo" href="#home">
          farrell's<span> / </span>space<sup>®</sup>
        </a>

        <a className="text-link" href="#home">
          Back to top <Arrow diagonal />
        </a>
      </div>
      <div className="footer-bottom">
        <span>© {time.getFullYear()} Farrell Ramadhan</span>
        <span className="footer-jp">デザインとコードの間。</span>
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
