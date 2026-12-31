import type { Workspace } from "./types";

/** What a first visit shows, so every page has something to try. */
export function samples(): Workspace {
  const now = new Date();
  const at = (minutesAgo: number) => {
    const iso = new Date(now.getTime() - minutesAgo * 60_000).toISOString();
    return { id: crypto.randomUUID(), createdAt: iso, updatedAt: iso };
  };
  const inDays = (days: number) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
  };
  const site = { ...at(90), name: "Weather app" };
  return {
    projects: [site],
    tasks: [
      { ...at(80), projectId: site.id, title: "Cache the forecast for ten minutes", note: "The free plan allows 1,000 calls a day.", status: "doing", priority: "high", due: inDays(1) },
      { ...at(70), projectId: site.id, title: "Show an offline message", note: "", status: "todo", priority: "normal", due: inDays(4) },
      { ...at(60), projectId: site.id, title: "Pick a better rain icon", note: "", status: "todo", priority: "low", due: "" },
      { ...at(50), projectId: site.id, title: "Search by city", note: "", status: "done", priority: "normal", due: "" },
    ],
    snippets: [
      {
        ...at(40), title: "Fetch with a timeout", language: "typescript", tags: ["http"],
        code: `export async function getJson<T>(url: string, ms = 5000): Promise<T> {\n  const response = await fetch(url, { signal: AbortSignal.timeout(ms) });\n  if (!response.ok) throw new Error(\`\${response.status} from \${url}\`);\n  return response.json();\n}`,
      },
      {
        ...at(30), title: "Files that changed most", language: "bash", tags: ["git"],
        code: `git log --since="6 months ago" --name-only --format= \\\n  | sort | uniq -c | sort -rn | head -20`,
      },
      {
        ...at(20), title: "Latest row per group", language: "sql", tags: ["postgres"],
        code: `SELECT DISTINCT ON (city) city, temperature, measured_at\nFROM readings\nORDER BY city, measured_at DESC;`,
      },
    ],
    ideas: [
      { ...at(15), title: "Tell me when to leave to stay dry", note: "Compare the hourly rain with my usual walk home.", stage: "exploring" },
      { ...at(12), title: "Weather on the lock screen", note: "", stage: "new" },
      { ...at(10), title: "Compare two cities side by side", note: "Useful before a trip.", stage: "new" },
    ],
    reviews: [
      { ...at(5), repo: "Aspect022/TaskForge", number: 1, title: "Add workers, API gateway, live updates and a Docker Compose stack", author: "Aspect022", status: "open", notes: { "": "Start with the outbox publisher, then the worker." } },
    ],
  };
}
