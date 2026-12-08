import { useCallback, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import {
  ArrowDown,
  ArrowUpRight,
  Download,
  ExternalLink,
  Globe,
  Layers,
  Moon,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { ArtworkFrame, ProjectLogoBadge } from './components/ArtworkFrame';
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
  PortfolioWork,
  StudioProfile,
  WorkCategory,
  sanitizeExternalUrl,
} from './types/portfolio';

type ThemeMode = 'dark' | 'light';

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

function WorkCard({
  work,
  onSelect,
}: {
  work: PortfolioWork;
  onSelect: (w: PortfolioWork) => void;
}) {
  const liveHref = sanitizeExternalUrl(work.liveUrl);
  const isApk =
    work.category === 'app' &&
    (liveHref.endsWith('.apk') || liveHref.includes('/releases/'));
  const infoHref = sanitizeExternalUrl(work.repoOrStoreUrl);

  return (
    <article
      onClick={() => onSelect(work)}
      className="group rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111318] hover:border-slate-300 dark:hover:border-white/20 active:scale-[0.99] transition-all flex flex-col justify-between overflow-hidden cursor-pointer shadow-xs"
    >
      <div>
        {/* Thumbnail Frame */}
        <div className="aspect-[16/10] w-full bg-slate-100 dark:bg-black/40 border-b border-slate-100 dark:border-white/10 overflow-hidden relative">
          <ArtworkFrame work={work} />
          {isApk && (
            <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-emerald-600/90 text-white text-[10px] font-mono font-semibold tracking-wider uppercase shadow-xs">
              Direct APK v1.2.0
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex items-center justify-center shrink-0 p-1 overflow-hidden">
              <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-display font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                {work.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                {work.client} · {work.year}
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {work.summary}
          </p>

          {work.tools.length > 0 && (
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono truncate pt-0.5">
              {work.tools.join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons - Large Touch-Friendly hitboxes */}
      <div className="p-4 pt-0 border-t border-slate-100 dark:border-white/5 mt-3 pt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isApk ? (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white rounded-xl transition-all whitespace-nowrap shadow-sm shadow-emerald-600/20"
            >
              <Download className="w-4 h-4" />
              <span>Download APK</span>
            </a>
          ) : liveHref ? (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white rounded-xl transition-all whitespace-nowrap shadow-sm shadow-indigo-600/20"
            >
              <span>Open Web</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          ) : null}

          {infoHref && (
            <a
              href={infoHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="min-h-[44px] inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              <span>Info</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(work);
          }}
          className="min-h-[44px] px-2.5 text-xs font-medium text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          Details
        </button>
      </div>
    </article>
  );
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [firestoreWorks, setFirestoreWorks] = useState<PortfolioWork[]>([]);
  const [worksLoading, setWorksLoading] = useState(true);
  const [studioProfile, setStudioProfile] = useState<StudioProfile>(DEFAULT_STUDIO_PROFILE);
  const [hasFirestoreProfile, setHasFirestoreProfile] = useState(false);

  const [selectedWork, setSelectedWork] = useState<PortfolioWork | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  // Search query
  const [searchQuery, setSearchQuery] = useState('');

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
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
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
      // Quiet fallback
    }
  }, []);

  useEffect(() => {
    fetchWorks();
    fetchStudioProfile();
  }, [fetchWorks, fetchStudioProfile]);

  // Combine Firestore works with starter fallback
  const activeCatalogue = useMemo(() => {
    if (firestoreWorks.length > 0) {
      return firestoreWorks;
    }
    return STARTER_SHOWCASE_WORKS;
  }, [firestoreWorks]);

  // Dedicated sections
  const appWorks = useMemo(
    () => activeCatalogue.filter((w) => w.category === 'app'),
    [activeCatalogue],
  );

  const webWorks = useMemo(
    () => activeCatalogue.filter((w) => w.category === 'web'),
    [activeCatalogue],
  );

  const graphicsWorks = useMemo(
    () => activeCatalogue.filter((w) => w.category === 'graphics'),
    [activeCatalogue],
  );

  // Search Results across everything
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return activeCatalogue.filter((item) => {
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.client.toLowerCase().includes(q) ||
        item.tools.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeCatalogue, searchQuery]);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F9FAFB] dark:bg-[#0C0E12] text-slate-900 dark:text-slate-100 antialiased selection:bg-indigo-600 selection:text-white">
      {/* Sleek, Minimal Navigation - Single row on mobile with zero text wrapping */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0C0E12]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            {/* Wordmark clean and unboxed - without Work Hub next to it */}
            <a
              href="#top"
              className="text-lg sm:text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap"
            >
              {studioProfile.studioName}
            </a>

            {/* Desktop Navigation Anchors - direct smooth jumping */}
            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <a
                href="#apps"
                className="hover:text-indigo-600 dark:hover:text-white transition-colors"
              >
                Android APKs ({appWorks.length})
              </a>
              <a
                href="#web"
                className="hover:text-indigo-600 dark:hover:text-white transition-colors"
              >
                Web Portals ({webWorks.length})
              </a>
              <a
                href="#graphics"
                className="hover:text-indigo-600 dark:hover:text-white transition-colors"
              >
                Graphics ({graphicsWorks.length})
              </a>
              <a
                href="#releases"
                className="hover:text-indigo-600 dark:hover:text-white transition-colors"
              >
                Releases
              </a>
              <a
                href="#faq"
                className="hover:text-indigo-600 dark:hover:text-white transition-colors"
              >
                FAQ
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors flex items-center justify-center cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAIStudio && (
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 bg-indigo-50/50 dark:bg-indigo-950/30 rounded-xl hover:bg-indigo-100/50 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            <a
              href="#contact"
              className="min-h-[44px] px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors flex items-center justify-center whitespace-nowrap shadow-sm shadow-indigo-600/20"
            >
              Contact
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Clean, Mobile-First Workspace Directory Header */}
        <section className="border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F1117] py-8 sm:py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
            <div className="space-y-2 max-w-2xl">
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
                {studioProfile.studioName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                লাইভ ওয়েব প্ল্যাটফর্ম লিঙ্ক, সরাসরি ডাউনলোডযোগ্য অ্যান্ড্রয়েড APK প্যাকেজ এবং গ্রাফিক্স প্রজেক্টগুলো নিচে ক্যাটাগরি অনুসারে সরাসরি দেওয়া আছে।
              </p>
            </div>

            {/* Live Search Input */}
            <div className="relative max-w-xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects (e.g. MyToolBD, DeenAlo, MBazar, APK)..."
                className="w-full pl-10 pr-10 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/80 dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-[#111318]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="min-h-[44px] min-w-[44px] absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Anchor Jumps (When Not Searching) */}
            {!searchQuery && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-slate-400 font-mono text-[11px] mr-1">
                  Jump to:
                </span>
                <a
                  href="#apps"
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 font-medium transition-colors flex items-center gap-1.5"
                >
                  <Smartphone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Android APKs ({appWorks.length})</span>
                  <ArrowDown className="w-3 h-3 text-slate-400" />
                </a>
                <a
                  href="#web"
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 font-medium transition-colors flex items-center gap-1.5"
                >
                  <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Web Portals ({webWorks.length})</span>
                  <ArrowDown className="w-3 h-3 text-slate-400" />
                </a>
                <a
                  href="#graphics"
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 font-medium transition-colors flex items-center gap-1.5"
                >
                  <Layers className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Graphics ({graphicsWorks.length})</span>
                  <ArrowDown className="w-3 h-3 text-slate-400" />
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Content Area: If Searching, show search results; Otherwise show dedicated sections */}
        {searchQuery ? (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-200 dark:border-white/10">
              <span className="font-medium text-slate-900 dark:text-white">
                Found {searchResults.length} results for "{searchQuery}"
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer font-medium"
              >
                Clear Search
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-500 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
                No matching projects found. Try searching by project name, tech stack, or client.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {searchResults.map((work) => (
                  <WorkCard key={work.id} work={work} onSelect={setSelectedWork} />
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-14 sm:space-y-20 py-10 sm:py-16">
            {/* SECTION 1: ANDROID APPLICATIONS & DIRECT APK DOWNLOADS */}
            <section id="apps" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 scroll-mt-20">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-slate-200 dark:border-white/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
                      Android Applications &amp; APK Downloads
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    অফিসিয়াল Android APK প্যাকেজ সরাসরি ডাউনলোড করুন (মোবাইলে এক ক্লিকে ইনস্টলযোগ্য)।
                  </p>
                </div>
                <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-200/80 dark:border-emerald-500/20 shrink-0 self-start sm:self-auto">
                  {appWorks.length} Android Apps
                </span>
              </div>

              {worksLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="h-64 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {appWorks.map((work) => (
                    <WorkCard key={work.id} work={work} onSelect={setSelectedWork} />
                  ))}
                </div>
              )}
            </section>

            {/* SECTION 2: WEB APPLICATIONS & PLATFORMS */}
            <section id="web" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 scroll-mt-20">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-slate-200 dark:border-white/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
                      Web Applications &amp; Platforms
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    লাইভ ব্রাউজ করুন এবং ব্যবহার করুন ShanLab-এর ডেভেলপ করা প্রোডাকশন ওয়েব পোর্টালসমূহ।
                  </p>
                </div>
                <span className="text-xs font-mono font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-lg border border-indigo-200/80 dark:border-indigo-500/20 shrink-0 self-start sm:self-auto">
                  {webWorks.length} Live Portals
                </span>
              </div>

              {worksLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-64 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {webWorks.map((work) => (
                    <WorkCard key={work.id} work={work} onSelect={setSelectedWork} />
                  ))}
                </div>
              )}
            </section>

            {/* SECTION 3: GRAPHIC DESIGN & BRAND SHOWCASE */}
            <section id="graphics" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 scroll-mt-20">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-slate-200 dark:border-white/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
                      Graphic Design &amp; Brand Identity
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    ব্র্যান্ড আইডেন্টিটি সিস্টেম, ভেক্টর আর্টওয়ার্কস এবং সোশ্যাল মিডিয়া ডিজাইন কালেকশন।
                  </p>
                </div>
                <span className="text-xs font-mono font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-200/80 dark:border-amber-500/20 shrink-0 self-start sm:self-auto">
                  {graphicsWorks.length} Design Systems
                </span>
              </div>

              {worksLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="h-64 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {graphicsWorks.map((work) => (
                    <WorkCard key={work.id} work={work} onSelect={setSelectedWork} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Shipped Releases & Production Overview */}
        <section id="releases" className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F1117] py-10 sm:py-14 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-white">
                Release Overview &amp; Shipped Packages
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Recent production deployments and mobile application binaries.
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/5 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden bg-[#F9FAFB] dark:bg-[#111318]">
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      MyToolBD Android Application (APK v1.2.0)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      Latest APK
                    </span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    130+ calculators, unit converters, and developer formatters. Offline-ready standalone Android build.
                  </p>
                </div>
                <a
                  href="https://github.com/shanzfy/mytoolbd/releases/download/v1.2.0/mytoolbd-release.apk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3.5 py-2 inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shrink-0 transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download v1.2.0 APK (24MB)</span>
                </a>
              </div>

              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    DeenAlo — ইসলামিক জীবনসঙ্গী (Web &amp; PWA)
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Daily prayer schedules, interactive Qibla compass dial, Quran audio, and Zakat tools on Firebase.
                  </p>
                </div>
                <a
                  href="https://deenalo.web.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3.5 py-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 rounded-xl shrink-0 transition-colors"
                >
                  <span>Open deenalo.web.app</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    MBazar · মৌলভীবাজার জেলা পোর্টাল
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Civic emergency and local healthcare e-service directory covering 7 upazilas of Moulvibazar.
                  </p>
                </div>
                <a
                  href="https://mbazar.pages.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3.5 py-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 rounded-xl shrink-0 transition-colors"
                >
                  <span>Open mbazar.pages.dev</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    DrSylhet | Health &amp; Diagnostic Directory
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Comprehensive healthcare directory for Sylhet with specialist listings and hospital contacts.
                  </p>
                </div>
                <a
                  href="https://drsylhet.web.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3.5 py-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 rounded-xl shrink-0 transition-colors"
                >
                  <span>Open drsylhet.web.app</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <FaqSection />

        {/* Upgraded Modern Bento Contact Section */}
        <ContactSection
          profile={studioProfile}
          showAdminControl={isAIStudio}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0C0E12] py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} {studioProfile.studioName}
          </div>

          <div className="flex items-center gap-4">
            <a href="#top" className="hover:text-slate-800 dark:hover:text-slate-200">
              Top
            </a>
            <a href="#apps" className="hover:text-slate-800 dark:hover:text-slate-200">
              APKs
            </a>
            <a href="#web" className="hover:text-slate-800 dark:hover:text-slate-200">
              Web
            </a>
            <a href="#faq" className="hover:text-slate-800 dark:hover:text-slate-200">
              FAQ
            </a>
            <a href="#contact" className="hover:text-slate-800 dark:hover:text-slate-200">
              Contact
            </a>
            {isAIStudio && (
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                {isAdmin ? 'Admin (Active)' : 'Admin'}
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating Messenger / Chat Popup */}
      <ChatMessengerPopup profile={studioProfile} />

      {/* Work Lightbox Modal */}
      <WorkLightboxModal work={selectedWork} onClose={() => setSelectedWork(null)} />

      {/* Admin Drawer (Gated to AI Studio) */}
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
