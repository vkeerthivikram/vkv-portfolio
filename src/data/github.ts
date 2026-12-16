import { githubUser, projects, repository, type Project } from "./projects";

interface PublicRepo {
  name: string;
  private: boolean;
  fork: boolean;
  archived: boolean;
  description: string | null;
  language: string | null;
  topics: string[];
}

function fromGitHub(repo: PublicRepo): Project {
  const description = repo.description || `View ${repo.name} on GitHub.`;
  return {
    id: `github:${repo.name}`,
    name: repo.name,
    description,
    summary: description,
    repository: repository(repo.name),
    category: repo.fork ? "Forks" : "Other",
    label: repo.fork ? "Fork" : repo.language || "GitHub",
    status: [
      repo.archived && "Archived",
      repo.fork ? "Fork" : "Public repository",
    ]
      .filter(Boolean)
      .join(" · "),
    technologies: [
      ...new Set([...(repo.language ? [repo.language] : []), ...repo.topics]),
    ],
    features: [],
  };
}

export async function fetchProjects(signal: AbortSignal): Promise<Project[]> {
  const repos = new Map<string, PublicRepo>();
  for (let page = 1; ; page++) {
    const response = await fetch(
      `https://api.github.com/users/${githubUser}/repos?per_page=100&page=${page}`,
      { signal, cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer" },
    );
    if (!response.ok) throw new Error(`GitHub: ${response.status}`);
    const batch: PublicRepo[] = await response.json();
    if (!Array.isArray(batch)) throw new Error("Invalid GitHub response");
    for (const repo of batch) {
      if (repo.private === false)
        repos.set(repository(repo.name).toLowerCase(), repo);
    }
    if (batch.length < 100) break;
  }

  // GitHub determines membership. Preserve local ordering and rich descriptions
  // only for repositories that are still public after the entire sync.
  const curated = projects.filter((p) =>
    repos.delete(p.repository.toLowerCase()),
  );
  return [...curated, ...Array.from(repos.values(), fromGitHub)];
}
