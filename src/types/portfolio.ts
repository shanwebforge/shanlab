export type WorkCategory = 'web' | 'app' | 'graphics';
export type WorkVisibility = 'public' | 'private';

export interface PortfolioWork {
  id: string;
  title: string;
  category: WorkCategory;
  summary: string;
  description: string;
  client: string;
  year: string;
  liveUrl: string;
  repoOrStoreUrl: string;
  imageUrl: string;
  logoUrl: string;
  tools: string[];
  featured: boolean;
  visibility: WorkVisibility;
  ownerId: string;
  isStarterSample?: boolean;
  version?: string;
  fileSize?: string;
  apkDownloadUrl?: string;
  apkFileName?: string;
  releaseRepoUrl?: string;
  githubRepo?: string; // e.g. "shanzfy/sacloud-apk"
  releaseDate?: string;
  repoStatus?: 'live' | 'unavailable' | 'loading';
  changelog?: string[];
  minAndroid?: string;
  packageName?: string;
  sha256?: string;
  rating?: string;
  downloadsCount?: string;
}

export interface StudioProfile {
  studioName: string;
  headline: string;
  subheadline: string;
  location: string;
  availabilityLabel: string;
  contactEmail: string;
  whatsappUrl: string;
  telegramUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  behanceUrl: string;
  dribbbleUrl: string;
  messengerUrl?: string;
  isPublic: boolean;
  ownerId: string;
}

export const BLUEPRINT_LIMITS = {
  PROJECT_TITLE_MIN: 2,
  PROJECT_TITLE_MAX: 100,
  PROJECT_SUMMARY_MIN: 5,
  PROJECT_SUMMARY_MAX: 240,
  PROJECT_DESC_MIN: 5,
  PROJECT_DESC_MAX: 2000,
  PROJECT_CLIENT_MIN: 1,
  PROJECT_CLIENT_MAX: 80,
  PROJECT_YEAR_REGEX: /^[0-9]{4}$/,
  PROJECT_URL_MAX: 500,
  PROJECT_TOOLS_MAX_COUNT: 8,
  PROJECT_TOOL_MAX_LEN: 40,
  PROFILE_NAME_MIN: 2,
  PROFILE_NAME_MAX: 60,
  PROFILE_HEADLINE_MIN: 4,
  PROFILE_HEADLINE_MAX: 140,
  PROFILE_SUBHEADLINE_MIN: 4,
  PROFILE_SUBHEADLINE_MAX: 320,
  PROFILE_LOCATION_MIN: 2,
  PROFILE_LOCATION_MAX: 80,
  PROFILE_AVAILABILITY_MIN: 2,
  PROFILE_AVAILABILITY_MAX: 80,
  PROFILE_EMAIL_REGEX: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  PROFILE_EMAIL_MAX: 120,
  PROFILE_URL_MAX: 300,
  DOC_ID_REGEX: /^[a-zA-Z0-9_\-]+$/,
} as const;

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    if (!trimmed.includes('://') && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return '';
  }
}

export function isDirectApkUrl(raw?: string): boolean {
  if (!raw) return false;
  const url = sanitizeExternalUrl(raw).toLowerCase();
  if (!url) return false;
  return url.endsWith('.apk') || url.includes('.apk?') || url.includes('/releases/download/');
}

/**
 * Initiates a direct browser file download for an APK asset URL without
 * redirecting the current tab or opening the GitHub releases web page.
 */
export function triggerDirectApkDownload(url: string, fileName?: string): boolean {
  const safeUrl = sanitizeExternalUrl(url);
  if (!safeUrl || !isDirectApkUrl(safeUrl)) return false;

  const anchor = document.createElement('a');
  anchor.href = safeUrl;
  anchor.setAttribute('download', fileName || safeUrl.split('/').pop() || 'app-release.apk');
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  return true;
}

export function categoryLabel(category: WorkCategory): string {
  switch (category) {
    case 'web':
      return 'Web';
    case 'app':
      return 'APK';
    case 'graphics':
      return 'Design';
  }
}

export function validateProjectPayload(input: {
  title: string;
  category: WorkCategory;
  summary: string;
  description: string;
  client: string;
  year: string;
  liveUrl: string;
  repoOrStoreUrl: string;
  imageUrl: string;
  logoUrl: string;
  tools: string[];
}): string | null {
  const title = input.title.trim();
  const summary = input.summary.trim();
  const description = input.description.trim();
  const client = input.client.trim();
  const year = input.year.trim();

  if (title.length < BLUEPRINT_LIMITS.PROJECT_TITLE_MIN || title.length > BLUEPRINT_LIMITS.PROJECT_TITLE_MAX) {
    return `Title must be between ${BLUEPRINT_LIMITS.PROJECT_TITLE_MIN} and ${BLUEPRINT_LIMITS.PROJECT_TITLE_MAX} characters.`;
  }
  if (summary.length < BLUEPRINT_LIMITS.PROJECT_SUMMARY_MIN || summary.length > BLUEPRINT_LIMITS.PROJECT_SUMMARY_MAX) {
    return `Summary must be between ${BLUEPRINT_LIMITS.PROJECT_SUMMARY_MIN} and ${BLUEPRINT_LIMITS.PROJECT_SUMMARY_MAX} characters.`;
  }
  if (description.length < BLUEPRINT_LIMITS.PROJECT_DESC_MIN || description.length > BLUEPRINT_LIMITS.PROJECT_DESC_MAX) {
    return `Description must be between ${BLUEPRINT_LIMITS.PROJECT_DESC_MIN} and ${BLUEPRINT_LIMITS.PROJECT_DESC_MAX} characters.`;
  }
  if (client.length < BLUEPRINT_LIMITS.PROJECT_CLIENT_MIN || client.length > BLUEPRINT_LIMITS.PROJECT_CLIENT_MAX) {
    return `Client name must be between ${BLUEPRINT_LIMITS.PROJECT_CLIENT_MIN} and ${BLUEPRINT_LIMITS.PROJECT_CLIENT_MAX} characters.`;
  }
  if (!BLUEPRINT_LIMITS.PROJECT_YEAR_REGEX.test(year)) {
    return 'Year must be a 4-digit number (e.g. 2026).';
  }
  if (input.liveUrl.trim().length > BLUEPRINT_LIMITS.PROJECT_URL_MAX) {
    return `Live URL must be at most ${BLUEPRINT_LIMITS.PROJECT_URL_MAX} characters.`;
  }
  if (input.repoOrStoreUrl.trim().length > BLUEPRINT_LIMITS.PROJECT_URL_MAX) {
    return `Secondary URL must be at most ${BLUEPRINT_LIMITS.PROJECT_URL_MAX} characters.`;
  }
  if (input.imageUrl.trim().length > BLUEPRINT_LIMITS.PROJECT_URL_MAX) {
    return `Image URL must be at most ${BLUEPRINT_LIMITS.PROJECT_URL_MAX} characters.`;
  }
  if (input.logoUrl.trim().length > BLUEPRINT_LIMITS.PROJECT_URL_MAX) {
    return `Logo URL must be at most ${BLUEPRINT_LIMITS.PROJECT_URL_MAX} characters.`;
  }
  if (input.tools.length > BLUEPRINT_LIMITS.PROJECT_TOOLS_MAX_COUNT) {
    return `You can add up to ${BLUEPRINT_LIMITS.PROJECT_TOOLS_MAX_COUNT} tools.`;
  }
  return null;
}

export function sanitizeProjectTools(rawTools: string[]): string[] {
  return rawTools
    .map((item) => item.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_TOOL_MAX_LEN))
    .filter((item) => item.length > 0)
    .slice(0, BLUEPRINT_LIMITS.PROJECT_TOOLS_MAX_COUNT);
}
