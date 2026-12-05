import Arrow from "../components/Arrow"
import profilePhoto from "../public/pfp/pfp.png"

export default function AboutSection() {
  return (
    <section
      id="about"
      className="profile-section container"
      aria-labelledby="about-title"
    >
      <div className="profile-intro">
        <div className="eyebrow">
          THE PERSON BEHIND THE WORK <span className="jp">自己紹介</span>
        </div>
        <h2 id="about-title">
          Design-minded.
          <br />
          Engineering at heart.
        </h2>
        <p>
          Equal parts design thinking and engineering craft. Inspired by the
          city, focused on the people using it.
        </p>
        <a className="text-link" href="#contact">
          Work with me <Arrow diagonal />
        </a>
      </div>
      <div className="profile-details">
        <div className="profile-identity">
          <img src={profilePhoto} alt="Farrell Ramadhan portrait" />
          <div>
            <h3>
              Farrell Ramadhan <span className="jp">ファレル・ラマダン</span>
            </h3>
            <span>Independent designer & full-stack developer</span>
            <small>Yogyakarta, Indonesia · Available worldwide</small>
          </div>
        </div>
        <div className="profile-bio">
          <p>
            I bridge the space between how a product looks and how it works.
            Over seven years of design and development, I’ve turned complex
            briefs into thoughtful interfaces and shipped digital products.
          </p>
          <p>
            My work pairs clear information architecture, considered typography,
            and reliable frontend engineering. A little City Pop influence adds
            character—but clarity and usability always come first.
          </p>
        </div>
        <div className="profile-expertise">
          <div>
            <span className="eyebrow">WHAT I DO</span>
            <h4>From concept to interface.</h4>
            <p>
              Product & interface design.
              <br />
              Design systems & prototyping.
              <br />
              Full-stack web development.
            </p>
          </div>
          <div>
            <span className="eyebrow">HOW I WORK</span>
            <h4>Clarity, then craft.</h4>
            <p>
              Understand the brief. Shape the experience. <br />
              Build, refine, and deliver with attention to <br />
              the details that matter.
            </p>
          </div>
        </div>
        <div className="about-stats">
          <div>
            <strong>7+</strong>
            <span>Years of craft</span>
          </div>
          <div>
            <strong>48</strong>
            <span>Projects shipped</span>
          </div>
          <div>
            <strong>12</strong>
            <span>Happy clients</span>
          </div>
        </div>
      </div>
    </section>
  )
}
