export interface PullFile {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  patch?: string;
}

export interface Pull {
  title: string;
  author: string;
  state: string;
  url: string;
  additions: number;
  deletions: number;
  changedFiles: number;
  files: PullFile[];
}

/** Accepts a pull request link or owner/repo#12. */
export function parsePull(text: string): { repo: string; number: number } | null {
  const match = text.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+\/[\w.-]+)\/pull\/(\d+)/i) ?? text.trim().match(/^([\w.-]+\/[\w.-]+)#(\d+)$/);
  return match && { repo: match[1], number: Number(match[2]) };
}

async function read(path: string) {
  const response = await fetch(`https://api.github.com/repos/${path}`, { headers: { Accept: "application/vnd.github+json" } });
  if (response.ok) return response.json();
  if (response.status === 403 || response.status === 429) throw new Error("GitHub allows 60 lookups an hour from one network, and they're used up. Try again later.");
  if (response.status === 404) throw new Error("GitHub can't find this pull request. Check the link, and that the repository is public.");
  throw new Error(`GitHub answered ${response.status}. Try again in a minute.`);
}

const cache = new Map<string, Promise<Pull>>();

/** Reads a public pull request straight from GitHub. Lookups are limited, so each one is kept until reload. */
export function loadPull(repo: string, number: number): Promise<Pull> {
  const key = `${repo}#${number}`;
  let pull = cache.get(key);
  if (!pull) {
    pull = Promise.all([read(`${repo}/pulls/${number}`), read(`${repo}/pulls/${number}/files?per_page=100`)]).then(([info, files]) => ({
      title: info.title, author: info.user?.login ?? "ghost", state: info.merged ? "merged" : info.state, url: info.html_url,
      additions: info.additions, deletions: info.deletions, changedFiles: info.changed_files, files,
    }));
    pull.catch(() => cache.delete(key));
    cache.set(key, pull);
  }
  return pull;
}
