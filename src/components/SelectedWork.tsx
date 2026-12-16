import { useState } from "react";
import { loomfield, projects } from "../data/projects";
import { ArrowUpRight, TerminalWindow } from "./icons";

const targets = {
  Python: {
    LangGraph: "langgraph",
    LangChain: "langchain",
    CrewAI: "crewai",
    "OpenAI Agents SDK": "openai_agents",
    "Google ADK": "google_adk",
    "Pydantic AI": "pydantic_ai",
    Agno: "agno",
    "Microsoft AutoGen": "autogen",
    LlamaIndex: "llamaindex",
  },
  TypeScript: {
    LangGraph: "langgraph_ts",
    LangChain: "langchain_ts",
    "OpenAI Agents SDK": "openai_agents_ts",
    "Vercel AI SDK": "vercel_ai_sdk",
  },
  Go: { "Google ADK": "google_adk_go" },
};
type Language = keyof typeof targets;

function Command({ backend }: { backend: string }) {
  const prefix = "loomfield new my-project --backend ";
  const [result, setResult] = useState<"idle" | "copied" | "manual">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(prefix + backend);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }

  return (
    <>
      <div className="command">
        <code aria-live="polite">
          {prefix}
          <b>{backend}</b>
        </code>
        <button type="button" onClick={copy} aria-label="Copy command">
          {result === "copied" ? "Copied" : "Copy"}
        </button>
      </div>
      <p aria-live="polite">
        {result === "manual"
          ? "Clipboard unavailable. Select the command and copy it manually."
          : result === "copied"
            ? "Command copied. Run it locally after installing Loomfield."
            : "Run this command locally after installing Loomfield."}
      </p>
    </>
  );
}

function TargetExplorer() {
  const [language, setLanguage] = useState<Language>("Python");
  const [backend, setBackend] = useState("langgraph");

  return (
    <div className="explorer">
      <h3>
        <TerminalWindow size={28} weight="duotone" aria-hidden />
        Create a Loomfield project
      </h3>
      <div className="languages" role="group" aria-label="Target language">
        {(Object.keys(targets) as Language[]).map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={name === language}
            onClick={() => {
              if (name === language) return;
              setLanguage(name);
              setBackend(Object.values(targets[name])[0]);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <label>
        Framework
        <select value={backend} onChange={(e) => setBackend(e.target.value)}>
          {Object.entries(targets[language]).map(([name, id]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <Command key={backend} backend={backend} />
    </div>
  );
}

function ProjectLinks({ project }: { project: typeof loomfield }) {
  return (
    <div className="project-links">
      {[{ label: "View source", url: project.repository }, project.link].map(
        (link) =>
          link && (
            <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
              {link.label} <ArrowUpRight size={17} aria-hidden />
            </a>
          ),
      )}
    </div>
  );
}

export default function SelectedWork() {
  return (
    <section
      className="selected container"
      id="work"
      aria-labelledby="work-heading"
    >
      <article className="flagship">
        <div>
          <p className="eyebrow">Featured project / {loomfield.status}</p>
          <h2 id="work-heading">{loomfield.name}</h2>
          <p className="lead">Build an agent visually. Keep the native code.</p>
          <p>{loomfield.summary}</p>
          <ProjectLinks project={loomfield} />
        </div>
        <TargetExplorer />
      </article>
      <div className="related">
        {projects
          .filter(({ id }) => id === "sift-agent" || id === "kilo-models")
          .map((project) => (
            <article key={project.id}>
              <p className="eyebrow">{project.label}</p>
              <h3>{project.name}</h3>
              <p>{project.summary}</p>
              <ProjectLinks project={project} />
            </article>
          ))}
      </div>
    </section>
  );
}
