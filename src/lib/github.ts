import type { GithubTreeItem } from '../types/tree';

interface RepoInfo {
  owner: string;
  repo: string;
  branch?: string;
}

export function parseGithubUrl(url: string): RepoInfo {
  const trimmed = url.trim().replace(/\/$/, '');
  const match = trimmed.match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/tree\/([^/]+(?:\/[^/]+)*))?$/
  );
  if (!match) {
    throw new Error('Invalid GitHub URL. Expected format: https://github.com/{owner}/{repo}');
  }
  return { owner: match[1], repo: match[2], branch: match[3] };
}

async function apiFetch(url: string, token?: string) {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = (body as { message?: string }).message || res.statusText;
    throw new Error(`GitHub API error ${res.status}: ${msg}`);
  }
  return res.json();
}

export async function fetchDefaultBranch(owner: string, repo: string, token?: string): Promise<string> {
  const data = await apiFetch(`https://api.github.com/repos/${owner}/${repo}`, token);
  return data.default_branch as string;
}

export async function fetchTree(
  owner: string,
  repo: string,
  branch: string,
  token?: string
): Promise<GithubTreeItem[]> {
  const data = await apiFetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
    token
  );
  if (data.truncated) {
    console.warn('GitHub API response truncated (repo too large, >7MB)');
  }
  return data.tree as GithubTreeItem[];
}

export async function fetchRepoTree(
  url: string,
  token?: string,
  branchOverride?: string
): Promise<{ items: GithubTreeItem[]; repoName: string; truncated: boolean }> {
  const { owner, repo, branch } = parseGithubUrl(url);
  const resolvedBranch = branchOverride || branch || (await fetchDefaultBranch(owner, repo, token));
  const data = await apiFetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${resolvedBranch}?recursive=1`,
    token
  );
  return {
    items: data.tree as GithubTreeItem[],
    repoName: repo,
    truncated: !!data.truncated,
  };
}
