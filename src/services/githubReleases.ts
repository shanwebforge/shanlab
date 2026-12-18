export interface GitHubReleaseAsset {
  name: string;
  size: number;
  download_count: number;
  browser_download_url: string;
  content_type?: string;
}

export interface GitHubReleaseData {
  repo: string;
  status: 'live' | 'unavailable';
  version?: string;
  releaseName?: string;
  description?: string;
  apkDownloadUrl?: string;
  apkFileName?: string;
  fileSize?: string;
  downloadsCount?: string;
  releaseDate?: string;
  year?: string;
  releaseRepoUrl?: string;
  sha256?: string;
  changelog?: string[];
  fetchedAt: number;
}

const CACHE_KEY = 'shanlab-gh-releases-v2';
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes so newly published APK updates appear promptly

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

export function formatDownloadCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return '';
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return String(count);
}

function parseChangelogFromBody(body: string): string[] {
  if (!body) return [];
  const cleaned = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^#{1,6}\s/.test(line)) return false;
      if (line.toLowerCase().includes('sha-256')) return false;
      if (line.toLowerCase().startsWith('**sha-256')) return false;
      if (line.toLowerCase().startsWith('- manifest:')) return false;
      return true;
    })
    .map((line) =>
      line
        .replace(/^[-*•]\s+/, '')
        .replace(/\*\*/g, '')
        .replace(/`/g, '')
        .trim(),
    )
    .filter((line) => line.length >= 4 && line.length <= 220);

  return cleaned.slice(0, 6);
}

function parseSha256FromBody(body: string): string | undefined {
  if (!body) return undefined;
  const match = body.match(/\b([a-f0-9]{64})\b/i);
  return match ? match[1] : undefined;
}

function readCache(): Record<string, GitHubReleaseData> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, GitHubReleaseData>;
  } catch {
    return {};
  }
}

function writeCache(cache: Record<string, GitHubReleaseData>): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota errors
  }
}

interface RawRelease {
  tag_name?: string;
  name?: string;
  body?: string;
  published_at?: string;
  html_url?: string;
  assets?: GitHubReleaseAsset[];
}

export async function fetchGitHubRepoRelease(
  repo: string,
  forceRefresh = false,
): Promise<GitHubReleaseData> {
  const normalizedRepo = repo
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\/+$/, '');
  const now = Date.now();

  if (!forceRefresh) {
    const cached = readCache()[normalizedRepo];
    if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
      return cached;
    }
  }

  try {
    // Fetch repo metadata + latest official release in parallel
    const [repoRes, latestRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${normalizedRepo}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`https://api.github.com/repos/${normalizedRepo}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    if (!repoRes.ok) {
      const result: GitHubReleaseData = {
        repo: normalizedRepo,
        status: 'unavailable',
        releaseRepoUrl: `https://github.com/${normalizedRepo}`,
        fetchedAt: now,
      };
      const cache = readCache();
      cache[normalizedRepo] = result;
      writeCache(cache);
      return result;
    }

    const repoJson = (await repoRes.json()) as {
      description?: string;
      html_url?: string;
    };

    let latest: RawRelease | undefined;
    if (latestRes.ok) {
      latest = (await latestRes.json()) as RawRelease;
    } else {
      // Fallback to most recent release entry (e.g. if latest is a prerelease)
      const listRes = await fetch(
        `https://api.github.com/repos/${normalizedRepo}/releases?per_page=1`,
        { headers: { Accept: 'application/vnd.github+json' } },
      );
      if (listRes.ok) {
        const list = (await listRes.json()) as RawRelease[];
        latest = list[0];
      }
    }

    const apkAsset = latest?.assets?.find((a) =>
      a.name.toLowerCase().endsWith('.apk'),
    );
    const body = latest?.body || '';
    const publishedDate = latest?.published_at
      ? new Date(latest.published_at)
      : null;

    const result: GitHubReleaseData = {
      repo: normalizedRepo,
      status: apkAsset ? 'live' : 'unavailable',
      version: latest?.tag_name || undefined,
      releaseName: latest?.name || undefined,
      description: repoJson.description || undefined,
      apkDownloadUrl: apkAsset?.browser_download_url || undefined,
      apkFileName: apkAsset?.name || undefined,
      fileSize: apkAsset ? formatBytes(apkAsset.size) : undefined,
      downloadsCount:
        apkAsset && apkAsset.download_count > 0
          ? `${formatDownloadCount(apkAsset.download_count)} downloads`
          : undefined,
      releaseDate:
        publishedDate && !Number.isNaN(publishedDate.getTime())
          ? publishedDate.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })
          : undefined,
      year:
        publishedDate && !Number.isNaN(publishedDate.getTime())
          ? String(publishedDate.getFullYear())
          : undefined,
      releaseRepoUrl:
        latest?.html_url ||
        `${repoJson.html_url || `https://github.com/${normalizedRepo}`}/releases`,
      sha256: parseSha256FromBody(body),
      changelog: parseChangelogFromBody(body),
      fetchedAt: now,
    };

    const cache = readCache();
    cache[normalizedRepo] = result;
    writeCache(cache);
    return result;
  } catch {
    const stale = readCache()[normalizedRepo];
    if (stale) return stale;
    return {
      repo: normalizedRepo,
      status: 'unavailable',
      releaseRepoUrl: `https://github.com/${normalizedRepo}`,
      fetchedAt: now,
    };
  }
}

export async function fetchAllGitHubReleases(
  repos: string[],
  forceRefresh = false,
): Promise<Record<string, GitHubReleaseData>> {
  const uniqueRepos = Array.from(new Set(repos.filter(Boolean)));
  const entries = await Promise.all(
    uniqueRepos.map(async (repo) => {
      const data = await fetchGitHubRepoRelease(repo, forceRefresh);
      return [repo, data] as const;
    }),
  );
  return Object.fromEntries(entries);
}
