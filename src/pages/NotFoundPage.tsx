import { Link } from "react-router-dom"
import Arrow from "../components/Arrow"

export default function NotFoundPage() {
  return (
    <section className="container section not-found-page" aria-labelledby="not-found-title">
      <p className="eyebrow">404</p>
      <h1 id="not-found-title">This page does not exist.</h1>
      <p>The link may be old, or the address may have a typo.</p>
      <Link className="button primary" to="/">
        Back home <Arrow diagonal />
      </Link>
    </section>
  )
}
