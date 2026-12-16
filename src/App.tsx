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
import ThreadKnot from "./components/ThreadKnot";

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
                <GithubLogo size={21} aria-hidden /> GitHub
              </a>
            </div>
          </div>
          <ThreadKnot />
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
            <svg className="contact-threads" aria-hidden="true" viewBox="0 0 500 240">
              <use href="#weave" x="250" y="120" />
            </svg>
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
