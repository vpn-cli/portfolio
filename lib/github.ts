// Server only: the public GitHub activity shown on the home page, refreshed a few times a day.

export interface Repo {
  name: string;
  language: string | null;
  url: string;
  pushedAt: string;
}

export interface GithubActivity {
  total: number;
  // One entry per day, oldest first: the date and GitHub's own 0 to 4 activity level.
  days: { date: string; level: number }[];
  repos: Repo[];
}

const REVALIDATE_SECONDS = 6 * 60 * 60;
const HEADERS = { "User-Agent": "portfolio-site" };

async function getContributions(handle: string) {
  // GitHub has no keyless API for this, so read the same public calendar its profile page loads.
  const res = await fetch(`https://github.com/users/${handle}/contributions`, {
    headers: HEADERS,
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new Error(`GitHub contributions: ${res.status}`);
  const html = await res.text();
  const days = [...html.matchAll(/data-date="([\d-]+)"[^>]*?data-level="(\d)"/g)]
    .map(([, date, level]) => ({ date, level: Number(level) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const total = Number(html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1].replace(/,/g, ""));
  if (!days.length || !Number.isFinite(total)) throw new Error("GitHub contributions: unexpected markup");
  return { days, total };
}

async function getRepos(handle: string): Promise<Repo[]> {
  const res = await fetch(`https://api.github.com/users/${handle}/repos?sort=pushed&per_page=12`, {
    headers: HEADERS,
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new Error(`GitHub repos: ${res.status}`);
  const repos = (await res.json()) as {
    name: string;
    language: string | null;
    html_url: string;
    pushed_at: string;
    fork: boolean;
  }[];
  return repos
    .filter((repo) => !repo.fork && repo.name !== handle)
    .slice(0, 3)
    .map((repo) => ({
      name: repo.name,
      language: repo.language,
      url: repo.html_url,
      pushedAt: repo.pushed_at,
    }));
}

// Null when GitHub can't be read: the card then shows only the link.
export async function getGithubActivity(handle: string): Promise<GithubActivity | null> {
  try {
    const [contributions, repos] = await Promise.all([getContributions(handle), getRepos(handle)]);
    return { ...contributions, repos };
  } catch (error) {
    console.error("[github]", error instanceof Error ? error.message : error);
    return null;
  }
}
