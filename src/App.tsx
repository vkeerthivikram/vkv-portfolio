import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  GithubLogo,
  LinkedinLogo,
} from "./components/icons";
import SelectedWork from "./components/SelectedWork";
import ProjectArchive from "./components/ProjectArchive";
import ThemeToggle from "./components/ThemeToggle";

const github = "https://github.com/vkeerthivikram";
const linkedin = "https://www.linkedin.com/in/v-keerthi-vikram/";

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header container" id="top">
        <nav aria-label="Main navigation">
          <a href="#work">AI work</a>
          <a href="#projects">All projects</a>
          <a href="#about">About</a>
          <a className="nav-contact" href="#contact">
            Contact <ArrowUpRight aria-hidden size={18} />
          </a>
          <ThemeToggle />
        </nav>
      </header>
      <main id="main">
        <section className="hero container" aria-labelledby="intro-heading">
          <div className="hero-copy">
            <strong className="specialty">Agentic &amp; generative AI</strong>
            <h1 id="intro-heading">
              V Keerthi <br />
              <span>Vikram</span>
            </h1>
            <p>
              I build tools for designing AI agents, testing their decisions,
              and choosing the right model for the job.
            </p>
            <div className="hero-actions">
              <a className="button" href="#work">
                Explore Loomfield <ArrowDown size={20} aria-hidden />
              </a>
              <a
                className="text-link"
                href={github}
                target="_blank"
                rel="noreferrer"
              >
                GitHub <ArrowUpRight size={20} aria-hidden />
              </a>
            </div>
          </div>
          <figure className="hero-figure" aria-hidden="true">
            <svg viewBox="-325 -245 650 490" fill="none">
              <defs>
                <linearGradient id="thread" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="var(--accent)" />
                  <stop offset=".55" stopColor="var(--rose)" />
                  <stop offset="1" stopColor="var(--cool)" />
                </linearGradient>
              </defs>
              <g
                transform="rotate(-22)"
                stroke="url(#thread)"
                strokeWidth="1.4"
              >
                {Array.from({ length: 96 }, (_, i) => (
                  <ellipse
                    key={i}
                    cx={i * 3 - 142.5}
                    rx="95"
                    ry="166"
                    transform={`rotate(${i * 2 - 96} ${i * 3 - 142.5} 0)`}
                  />
                ))}
              </g>
            </svg>
          </figure>
        </section>
        <SelectedWork />
        <ProjectArchive />
        <section
          className="about container"
          id="about"
          aria-labelledby="about-heading"
        >
          <h2 id="about-heading">About me</h2>
          <div className="about-copy">
            <p className="lead">
              I’m a software developer interested in what happens between a
              model’s answer and a working application.
            </p>
            <p>
              I work mostly in Python and TypeScript on agent workflows, data
              analysis, and model tooling. I also build Android apps, terminal
              tools, and Linux desktop utilities in Kotlin, Go, and Rust.
            </p>
          </div>
        </section>
        <section
          className="contact container"
          id="contact"
          aria-labelledby="contact-heading"
        >
          <div className="contact-inner">
            <div>
              <h2 id="contact-heading">Contact</h2>
              <p>Working on an AI application or agent framework?</p>
            </div>
            <a
              className="button"
              href={linkedin}
              target="_blank"
              rel="noreferrer"
            >
              Connect on LinkedIn <ArrowUpRight size={20} aria-hidden />
            </a>
          </div>
        </section>
      </main>
      <footer className="footer container">
        <p>© 2026 V Keerthi Vikram</p>
        <div className="footer-links">
          <a href={github} target="_blank" rel="noreferrer">
            <GithubLogo size={18} aria-hidden />
            GitHub
          </a>
          <a href={linkedin} target="_blank" rel="noreferrer">
            <LinkedinLogo size={18} aria-hidden />
            LinkedIn
          </a>
          <a href="#top">
            Back to top <ArrowUp size={16} aria-hidden />
          </a>
        </div>
      </footer>
    </>
  );
}
