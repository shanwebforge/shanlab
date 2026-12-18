import { useCallback, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import {
  MapPin,
  Menu,
  Moon,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { AppStoreCard } from './components/AppStoreCard';
import { ChatMessengerPopup } from './components/ChatMessengerPopup';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { StudioAdminDrawer } from './components/StudioAdminDrawer';
import { WorkLightboxModal } from './components/WorkLightboxModal';
import {
  DEFAULT_STUDIO_PROFILE,
  STARTER_SHOWCASE_WORKS,
} from './data/starterShowcase';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase';
import {
  GitHubReleaseData,
  fetchAllGitHubReleases,
} from './services/githubReleases';
import {
  PortfolioWork,
  StudioProfile,
  WorkCategory,
} from './types/portfolio';

type ThemeMode = 'dark' | 'light';
type FilterTab = 'all' | WorkCategory;

function detectAIStudioEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    (host.startsWith('ais-') && host.endsWith('.run.app')) ||
    host === 'localhost' ||
    host === '127.0.0.1'
  );
}

function getInitialTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [user, setUser] = useState<User | null>(null);
  const [firestoreWorks, setFirestoreWorks] = useState<PortfolioWork[]>([]);
  const [worksLoading, setWorksLoading] = useState(true);
  const [studioProfile, setStudioProfile] = useState<StudioProfile>(DEFAULT_STUDIO_PROFILE);
  const [hasFirestoreProfile, setHasFirestoreProfile] = useState(false);

  const [githubReleases, setGithubReleases] = useState<Record<string, GitHubReleaseData>>({});
  const [syncingGithub, setSyncingGithub] = useState(false);

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWork, setSelectedWork] = useState<PortfolioWork | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const isAIStudio = useMemo(() => detectAIStudioEnvironment(), []);

  const isAdmin = Boolean(
    isAIStudio &&
      user &&
      user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  );

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('shanlab-theme', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return unsubscribe;
  }, []);

  const fetchWorks = useCallback(async () => {
    setWorksLoading(true);
    try {
      const q = isAdmin
        ? query(collection(db, 'projects'), limit(50))
        : query(
            collection(db, 'projects'),
            where('visibility', '==', 'public'),
            limit(50),
          );
      const snap = await getDocs(q);
      const items: PortfolioWork[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          category: (data.category as WorkCategory) || 'web',
          summary: String(data.summary || ''),
          description: String(data.description || ''),
          client: String(data.client || ''),
          year: String(data.year || '2026'),
          liveUrl: String(data.liveUrl || ''),
          repoOrStoreUrl: String(data.repoOrStoreUrl || ''),
          imageUrl: String(data.imageUrl || ''),
          logoUrl: String(data.logoUrl || ''),
          tools: Array.isArray(data.tools) ? data.tools.map(String) : [],
          featured: Boolean(data.featured),
          visibility: data.visibility === 'private' ? 'private' : 'public',
          ownerId: String(data.ownerId || ''),
          version: data.version ? String(data.version) : undefined,
          fileSize: data.fileSize ? String(data.fileSize) : undefined,
          apkDownloadUrl: data.apkDownloadUrl ? String(data.apkDownloadUrl) : undefined,
          releaseRepoUrl: data.releaseRepoUrl ? String(data.releaseRepoUrl) : undefined,
          changelog: Array.isArray(data.changelog) ? data.changelog.map(String) : undefined,
          minAndroid: data.minAndroid ? String(data.minAndroid) : undefined,
          packageName: data.packageName ? String(data.packageName) : undefined,
          sha256: data.sha256 ? String(data.sha256) : undefined,
          rating: data.rating ? String(data.rating) : undefined,
          downloadsCount: data.downloadsCount ? String(data.downloadsCount) : undefined,
        };
      });
      setFirestoreWorks(items);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'projects');
    } finally {
      setWorksLoading(false);
    }
  }, [isAdmin]);

  const fetchStudioProfile = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'studio_profile'),
        where('isPublic', '==', true),
        limit(1),
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const data = snap.docs[0].data();
        setHasFirestoreProfile(true);
        setStudioProfile({
          studioName: String(data.studioName || DEFAULT_STUDIO_PROFILE.studioName),
          headline: String(data.headline || DEFAULT_STUDIO_PROFILE.headline),
          subheadline: String(data.subheadline || DEFAULT_STUDIO_PROFILE.subheadline),
          location: String(data.location || DEFAULT_STUDIO_PROFILE.location),
          availabilityLabel: String(
            data.availabilityLabel || DEFAULT_STUDIO_PROFILE.availabilityLabel,
          ),
          contactEmail: String(data.contactEmail || DEFAULT_STUDIO_PROFILE.contactEmail),
          whatsappUrl: String(data.whatsappUrl || DEFAULT_STUDIO_PROFILE.whatsappUrl),
          telegramUrl: String(data.telegramUrl || DEFAULT_STUDIO_PROFILE.telegramUrl),
          githubUrl: String(data.githubUrl || DEFAULT_STUDIO_PROFILE.githubUrl),
          linkedinUrl: String(data.linkedinUrl || DEFAULT_STUDIO_PROFILE.linkedinUrl),
          behanceUrl: String(data.behanceUrl || DEFAULT_STUDIO_PROFILE.behanceUrl),
          dribbbleUrl: String(data.dribbbleUrl || DEFAULT_STUDIO_PROFILE.dribbbleUrl),
          messengerUrl: String(data.messengerUrl || DEFAULT_STUDIO_PROFILE.messengerUrl || ''),
          isPublic: Boolean(data.isPublic ?? true),
          ownerId: String(data.ownerId || DEFAULT_STUDIO_PROFILE.ownerId),
        });
      }
    } catch {
      // Quiet fallback to default profile
    }
  }, []);

  const trackedGithubRepos = useMemo(
    () =>
      STARTER_SHOWCASE_WORKS.map((w) => w.githubRepo).filter(
        (repo): repo is string => Boolean(repo),
      ),
    [],
  );

  const syncGithub = useCallback(
    async (force = false) => {
      if (trackedGithubRepos.length === 0) return;
      setSyncingGithub(true);
      try {
        const data = await fetchAllGitHubReleases(trackedGithubRepos, force);
        setGithubReleases(data);
      } finally {
        setSyncingGithub(false);
      }
    },
    [trackedGithubRepos],
  );

  useEffect(() => {
    void fetchWorks();
    void fetchStudioProfile();
    void syncGithub(false);
  }, [fetchWorks, fetchStudioProfile, syncGithub]);

  // Merge Firestore entries + starter catalog + live GitHub release metadata
  const activeCatalogue = useMemo(() => {
    const starterMap = new Map(STARTER_SHOWCASE_WORKS.map((item) => [item.id, item]));
    const firestoreMap = new Map(firestoreWorks.map((item) => [item.id, item]));
    const merged: PortfolioWork[] = [];

    for (const starter of STARTER_SHOWCASE_WORKS) {
      const fsItem = firestoreMap.get(starter.id);
      if (fsItem && fsItem.visibility === 'private' && !isAdmin) continue;

      const base: PortfolioWork = fsItem
        ? {
            ...starter,
            ...fsItem,
            logoUrl: fsItem.logoUrl || starter.logoUrl,
            githubRepo: starter.githubRepo || fsItem.githubRepo,
            apkDownloadUrl: starter.apkDownloadUrl || fsItem.apkDownloadUrl,
            apkFileName: starter.apkFileName || fsItem.apkFileName,
            releaseRepoUrl: starter.releaseRepoUrl || fsItem.releaseRepoUrl,
            minAndroid: fsItem.minAndroid || starter.minAndroid,
            packageName: fsItem.packageName || starter.packageName,
            rating: fsItem.rating || starter.rating,
          }
        : starter;

      const gh = base.githubRepo ? githubReleases[base.githubRepo] : undefined;
      if (gh) {
        merged.push({
          ...base,
          repoStatus: gh.status,
          version: gh.version || base.version,
          fileSize: gh.fileSize || base.fileSize,
          apkDownloadUrl: gh.apkDownloadUrl || base.apkDownloadUrl,
          apkFileName: gh.apkFileName || base.apkFileName,
          liveUrl: base.category === 'app' ? gh.apkDownloadUrl || base.liveUrl : base.liveUrl,
          releaseRepoUrl: gh.releaseRepoUrl || base.releaseRepoUrl,
          releaseDate: gh.releaseDate || base.releaseDate,
          year: gh.year || base.year,
          downloadsCount: gh.downloadsCount || base.downloadsCount,
          sha256: gh.sha256 || base.sha256,
          changelog: gh.changelog?.length ? gh.changelog : base.changelog,
          summary:
            base.category === 'app' && gh.status === 'live' && gh.description
              ? gh.description
              : base.summary,
        });
      } else {
        merged.push(base);
      }
    }

    for (const fsItem of firestoreWorks) {
      if (!starterMap.has(fsItem.id)) {
        merged.push(fsItem);
      }
    }

    return merged;
  }, [firestoreWorks, githubReleases, isAdmin]);

  const webWorks = useMemo(
    () => activeCatalogue.filter((w) => w.category === 'web'),
    [activeCatalogue],
  );
  const appWorks = useMemo(
    () => activeCatalogue.filter((w) => w.category === 'app'),
    [activeCatalogue],
  );
  const graphicsWorks = useMemo(
    () => activeCatalogue.filter((w) => w.category === 'graphics'),
    [activeCatalogue],
  );

  const visibleWorks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeCatalogue.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.client.toLowerCase().includes(q) ||
        (item.githubRepo || '').toLowerCase().includes(q) ||
        item.tools.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeCatalogue, activeTab, searchQuery]);

  // Keep selected work in sync if GitHub data refreshes while modal is open
  const activeSelectedWork = useMemo(() => {
    if (!selectedWork) return null;
    return activeCatalogue.find((w) => w.id === selectedWork.id) || selectedWork;
  }, [activeCatalogue, selectedWork]);

  const filterTabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: activeCatalogue.length },
    { id: 'web', label: 'Web Portals', count: webWorks.length },
    { id: 'app', label: 'Android APKs', count: appWorks.length },
    { id: 'graphics', label: 'Design', count: graphicsWorks.length },
  ];

  const liveApkCount = appWorks.filter((w) => w.repoStatus !== 'unavailable').length;

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-shanlab-aurora text-slate-900 dark:text-slate-100 antialiased"
    >
      {/* Top Bar — 3 concise zones matching reference */}
      <header className="sticky top-0 z-40 h-14 bg-white/80 dark:bg-[#06151A]/80 backdrop-blur-xl border-b border-emerald-900/10 dark:border-[#1B3E44]/70">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Brand mark + wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <span className="w-8 h-8 rounded-lg bg-emerald-600/12 dark:bg-[#0B2A26] border border-emerald-600/35 dark:border-[#2EE6A6]/60 text-emerald-700 dark:text-[#2EE6A6] flex items-center justify-center font-display font-bold text-sm shadow-xs">
              S
            </span>
            <span className="text-base sm:text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white">
              {studioProfile.studioName}
            </span>
          </a>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-[#9AC5C5]"
          >
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className="hover:text-emerald-700 dark:hover:text-[#2EE6A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('web')}
              className="hover:text-emerald-700 dark:hover:text-[#2EE6A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Web
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('app')}
              className="hover:text-emerald-700 dark:hover:text-[#2EE6A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              APKs
            </button>
            <a
              href="#faq"
              className="hover:text-emerald-700 dark:hover:text-[#2EE6A6] transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
            <a
              href="#contact"
              className="hover:text-emerald-700 dark:hover:text-[#2EE6A6] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: Compact menu/theme trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[40px] min-w-[40px] rounded-xl border border-emerald-900/12 dark:border-[#21484E] bg-white/70 dark:bg-[#0C2026]/80 text-slate-700 dark:text-[#B9E2DB] hover:border-emerald-500/40 dark:hover:border-[#2EE6A6]/50 flex items-center justify-center transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              className="md:hidden min-h-[40px] min-w-[40px] rounded-xl border border-emerald-900/12 dark:border-[#21484E] bg-white/70 dark:bg-[#0C2026]/80 text-slate-700 dark:text-[#B9E2DB] hover:border-emerald-500/40 dark:hover:border-[#2EE6A6]/50 flex items-center justify-center transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            {isAIStudio && (
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-emerald-700/25 dark:border-[#2EE6A6]/40 text-emerald-800 dark:text-[#2EE6A6] bg-emerald-50/70 dark:bg-[#0B2A26]/70 hover:bg-emerald-100 dark:hover:bg-[#103834] transition-colors cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile slide-down menu */}
        {menuOpen && (
          <div className="md:hidden border-b border-emerald-900/12 dark:border-[#1E444A] bg-white/95 dark:bg-[#081A20]/95 backdrop-blur-xl px-4 py-3 space-y-1 shadow-xl">
            <a
              href="#catalog"
              onClick={() => {
                setActiveTab('all');
                setMenuOpen(false);
              }}
              className="block px-3 py-2.5 text-sm font-medium rounded-xl text-slate-800 dark:text-[#DDF6EF] hover:bg-emerald-50 dark:hover:bg-[#102E36]"
            >
              All ({activeCatalogue.length})
            </a>
            <a
              href="#catalog"
              onClick={() => {
                setActiveTab('web');
                setMenuOpen(false);
              }}
              className="block px-3 py-2.5 text-sm font-medium rounded-xl text-slate-800 dark:text-[#DDF6EF] hover:bg-emerald-50 dark:hover:bg-[#102E36]"
            >
              Web Portals ({webWorks.length})
            </a>
            <a
              href="#catalog"
              onClick={() => {
                setActiveTab('app');
                setMenuOpen(false);
              }}
              className="block px-3 py-2.5 text-sm font-medium rounded-xl text-slate-800 dark:text-[#DDF6EF] hover:bg-emerald-50 dark:hover:bg-[#102E36]"
            >
              Android APKs ({appWorks.length})
            </a>
            <a
              href="#faq"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium rounded-xl text-slate-800 dark:text-[#DDF6EF] hover:bg-emerald-50 dark:hover:bg-[#102E36]"
            >
              FAQ
            </a>
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium rounded-xl text-slate-800 dark:text-[#DDF6EF] hover:bg-emerald-50 dark:hover:bg-[#102E36]"
            >
              Contact
            </a>
            {isAIStudio && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setAdminOpen(true);
                }}
                className="w-full text-left px-3 py-2.5 text-sm font-semibold rounded-xl text-emerald-700 dark:text-[#2EE6A6] hover:bg-emerald-50 dark:hover:bg-[#102E36] cursor-pointer"
              >
                Admin Panel
              </button>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Centered Aurora Hero matching reference screenshot */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-5 sm:pb-7 text-center space-y-4">
          <div className="space-y-1.5 max-w-2xl mx-auto">
            <h1 className="text-[2rem] sm:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1] text-balance">
              {studioProfile.studioName} Hub
            </h1>
            <p className="text-xs sm:text-base text-slate-600 dark:text-[#B3D8D3] font-medium">
              Live Web Apps &amp; Verified Android APKs
            </p>
            <p className="inline-flex items-center justify-center gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-[#89B5B3] pt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-[#2EE6A6] shrink-0" />
              <span>{studioProfile.location}</span>
            </p>
          </div>

          {/* Translucent Search Input */}
          <div className="relative max-w-xl mx-auto pt-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-[#7FAEB0] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeCatalogue.length}+ tools, APKs...`}
              className="w-full pl-11 pr-11 py-3 text-xs sm:text-sm rounded-xl border border-emerald-900/15 dark:border-[#245056] bg-white/85 dark:bg-[#0B2228]/75 backdrop-blur-md text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#7CA6A8] focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-[#2EE6A6]/60 transition-shadow"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="min-h-[44px] min-w-[44px] absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Unboxed Stats Summary Line (Zero-Pill discipline) */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:text-xs font-mono text-slate-600 dark:text-[#9AC5C5] tabular-nums">
            <span>{webWorks.length} Web</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>{liveApkCount} Live APKs</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>{graphicsWorks.length} Design</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span className="text-amber-600 dark:text-amber-300 font-semibold">4.9 Rating</span>
          </div>
        </section>

        {/* Interactive Filter Tabs + GitHub Live Sync Refresh */}
        <section id="catalog" className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 space-y-5 scroll-mt-16">
          <div className="flex items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter catalog"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
            >
              {filterTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      isActive
                        ? 'bg-emerald-600 text-white dark:bg-[#2EE6A6] dark:text-[#042219] shadow-sm'
                        : 'bg-white/75 dark:bg-[#0B2026]/80 border border-emerald-900/12 dark:border-[#1E444A] text-slate-700 dark:text-[#A9CECE] hover:border-emerald-500/40 dark:hover:border-[#2EE6A6]/45 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => void syncGithub(true)}
              disabled={syncingGithub}
              title="Sync latest releases from public GitHub repos"
              className="min-h-[38px] px-3 py-1.5 rounded-full text-xs font-medium border border-emerald-900/12 dark:border-[#1E444A] bg-white/75 dark:bg-[#0B2026]/80 text-slate-600 dark:text-[#9AC5C5] hover:text-emerald-700 dark:hover:text-[#2EE6A6] hover:border-emerald-500/40 dark:hover:border-[#2EE6A6]/45 transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingGithub ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{syncingGithub ? 'Syncing' : 'Sync'}</span>
            </button>
          </div>

          {/* 2-Column Mobile / 3-4 Column Desktop Catalog Grid */}
          {worksLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div
                  key={i}
                  className="h-44 rounded-2xl bg-emerald-900/8 dark:bg-[#0C2128]/70 animate-pulse border border-emerald-900/10 dark:border-[#1A3B40]"
                />
              ))}
            </div>
          ) : visibleWorks.length === 0 ? (
            <div className="py-14 px-4 text-center rounded-2xl border border-dashed border-emerald-900/20 dark:border-[#245056] space-y-2">
              <p className="text-sm font-medium text-slate-700 dark:text-[#BFE2DE]">
                No matching apps or websites found.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveTab('all');
                }}
                className="text-xs font-semibold text-emerald-700 dark:text-[#2EE6A6] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {visibleWorks.map((work) => (
                <AppStoreCard
                  key={work.id}
                  work={work}
                  onSelect={setSelectedWork}
                  featured={work.featured}
                />
              ))}
            </div>
          )}
        </section>

        {/* FAQ Section */}
        <FaqSection />

        {/* Contact Section */}
        <ContactSection
          profile={studioProfile}
          showAdminControl={isAIStudio}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      {/* Quiet Footer with space for floating bottom dock */}
      <footer className="border-t border-emerald-900/10 dark:border-[#1B3B40] py-6 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#7DA4A6]">
          <div>
            © {new Date().getFullYear()} {studioProfile.studioName}
          </div>
          <div className="flex items-center gap-4">
            <a href="#top" className="hover:text-emerald-700 dark:hover:text-[#2EE6A6]">
              Top
            </a>
            <a href="#catalog" className="hover:text-emerald-700 dark:hover:text-[#2EE6A6]">
              Catalog
            </a>
            <a href="#faq" className="hover:text-emerald-700 dark:hover:text-[#2EE6A6]">
              FAQ
            </a>
            <a href="#contact" className="hover:text-emerald-700 dark:hover:text-[#2EE6A6]">
              Contact
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Bottom Connect Dock */}
      <ChatMessengerPopup profile={studioProfile} />

      {/* App Detail & Direct Download Modal */}
      <WorkLightboxModal work={activeSelectedWork} onClose={() => setSelectedWork(null)} />

      {/* Admin Drawer (AI Studio only) */}
      {isAIStudio && (
        <StudioAdminDrawer
          isOpen={adminOpen}
          onClose={() => setAdminOpen(false)}
          user={user}
          isAdmin={isAdmin}
          firestoreWorks={firestoreWorks}
          studioProfile={studioProfile}
          hasFirestoreProfile={hasFirestoreProfile}
          onWorksChanged={fetchWorks}
          onProfileChanged={fetchStudioProfile}
        />
      )}
    </div>
  );
}
