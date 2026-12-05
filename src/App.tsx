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
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
} from 'lucide-react';
import { ArtworkFrame, ProjectLogoBadge } from './components/ArtworkFrame';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { StudioAdminDrawer } from './components/StudioAdminDrawer';
import { WorkLightboxModal } from './components/WorkLightboxModal';
import {
  DEFAULT_STUDIO_PROFILE,
  HERO_STUDIO_IMAGE,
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
        // Ignore storage restrictions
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
          whatsappUrl: String(data.whatsappUrl ?? DEFAULT_STUDIO_PROFILE.whatsappUrl),
          telegramUrl: String(data.telegramUrl ?? DEFAULT_STUDIO_PROFILE.telegramUrl),
          githubUrl: String(data.githubUrl ?? DEFAULT_STUDIO_PROFILE.githubUrl),
          linkedinUrl: String(data.linkedinUrl ?? DEFAULT_STUDIO_PROFILE.linkedinUrl),
          behanceUrl: String(data.behanceUrl ?? DEFAULT_STUDIO_PROFILE.behanceUrl),
          dribbbleUrl: String(data.dribbbleUrl ?? DEFAULT_STUDIO_PROFILE.dribbbleUrl),
          isPublic: Boolean(data.isPublic),
          ownerId: String(data.ownerId || ''),
        });
      } else {
        setHasFirestoreProfile(false);
        setStudioProfile(DEFAULT_STUDIO_PROFILE);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'studio_profile');
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void fetchWorks();
  }, [authReady, fetchWorks]);

  useEffect(() => {
    void fetchStudioProfile();
  }, [fetchStudioProfile]);

  const activeCatalogue = useMemo(() => {
    const source = firestoreWorks.length > 0 ? firestoreWorks : STARTER_SHOWCASE_WORKS;
    const visibleItems = isAdmin ? source : source.filter((w) => w.visibility === 'public');
    return [...visibleItems].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.year.localeCompare(a.year);
    });
  }, [firestoreWorks, isAdmin]);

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

  return (
    <div id="top" className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Top Bar: Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#07080D]/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6">
          <a
            href="#top"
            className="text-lg sm:text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span>{studioProfile.studioName}</span>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#web-list"
              className="hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Web List
            </a>
            <a
              href="#app-list"
              className="hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              App List
            </a>
            <a
              href="#graphics-list"
              className="hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Graphics List
            </a>
            <a
              href="#faq"
              className="hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors flex items-center justify-center cursor-pointer shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href="#contact"
              className="inline-flex items-center justify-center min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors whitespace-nowrap shrink-0 shadow-xs shadow-violet-600/20"
            >
              Contact
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION: Linear / Framer / Vercel Aesthetic with Grid + Ambient Glow */}
        <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-white/10">
          {/* Architectural Grid Pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-studio-grid [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_55%,transparent_100%)]"
          />

          {/* Ambient Radial Glows (Violet-Indigo & Cyan) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 sm:-top-28 left-1/2 -translate-x-1/2 w-[360px] sm:w-[780px] h-[260px] sm:h-[420px] rounded-full bg-gradient-to-tr from-violet-600/20 via-indigo-500/15 to-cyan-400/20 dark:from-violet-600/25 dark:via-indigo-500/20 dark:to-cyan-500/15 blur-3xl"
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-24">
            <div className="max-w-3xl mx-auto text-center space-y-4 sm:space-y-6">
              {/* Status Badge */}
              <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/85 dark:bg-white/[0.05] backdrop-blur-md border border-slate-200/90 dark:border-white/15 text-[11px] sm:text-xs font-mono text-violet-700 dark:text-violet-300 shadow-xs max-w-full">
                <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-cyan-400 shrink-0" />
                <span className="truncate">Available for Freelance &amp; Collaborations</span>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] sm:leading-[1.05]"
                style={{ fontSize: 'clamp(1.95rem, 4.8vw, 4.1rem)', textWrap: 'balance' }}
              >
                Crafting high-craft{' '}
                <span className="bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-500 dark:from-violet-400 dark:via-indigo-300 dark:to-cyan-300 bg-clip-text text-transparent">
                  web platforms
                </span>
                , mobile apps &amp; visual identity.
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
                {studioProfile.subheadline}
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 pt-1 sm:pt-2">
                <a
                  href="#web-list"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[44px] sm:min-h-0 px-5 py-3 text-sm font-medium bg-violet-600 text-white rounded-xl hover:bg-violet-500 transition-all shadow-md shadow-violet-600/20 whitespace-nowrap shrink-0"
                >
                  <span>Explore Projects</span>
                  <ArrowDown className="w-4 h-4" />
                </a>

                <a
                  href="#app-list"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[44px] sm:min-h-0 px-5 py-3 text-sm font-medium bg-white/85 dark:bg-white/[0.05] backdrop-blur-md text-slate-900 dark:text-slate-100 border border-slate-200/90 dark:border-white/15 rounded-xl hover:border-violet-400 dark:hover:border-violet-400/50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4 text-violet-600 dark:text-cyan-400" />
                  <span>Download Apps</span>
                </a>

                {isAIStudio && (
                  <button
                    type="button"
                    onClick={() => setAdminOpen(true)}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-3 text-sm font-medium bg-white/85 dark:bg-white/[0.05] backdrop-blur-md text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-white/15 rounded-xl hover:border-violet-400 dark:hover:border-violet-400/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    <span>{isAdmin ? 'Manage Portfolio' : 'AI Studio Admin'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Glassmorphic Studio Highlights Strip */}
            <div className="mt-9 sm:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <a
                href="#web-list"
                className="group relative p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-white/[0.04] backdrop-blur-xl border border-slate-200/90 dark:border-white/10 hover:border-violet-400 dark:hover:border-violet-400/50 transition-all flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-violet-600 dark:text-violet-400 mb-0.5 sm:mb-1">
                    01 · Web List
                  </p>
                  <p className="text-lg sm:text-xl md:text-2xl font-display font-semibold text-slate-900 dark:text-white tabular-nums">
                    {String(webWorks.length).padStart(2, '0')}+ Live Web Platforms
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200/70 dark:border-violet-400/20 flex items-center justify-center text-violet-600 dark:text-violet-300 group-hover:scale-105 transition-transform shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
              </a>

              <a
                href="#app-list"
                className="group relative p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-white/[0.04] backdrop-blur-xl border border-slate-200/90 dark:border-white/10 hover:border-cyan-400 dark:hover:border-cyan-400/50 transition-all flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-cyan-600 dark:text-cyan-400 mb-0.5 sm:mb-1">
                    02 · App List
                  </p>
                  <p className="text-lg sm:text-xl md:text-2xl font-display font-semibold text-slate-900 dark:text-white tabular-nums">
                    {String(appWorks.length).padStart(2, '0')} Mobile Apps
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 border border-cyan-200/70 dark:border-cyan-400/20 flex items-center justify-center text-cyan-600 dark:text-cyan-300 group-hover:scale-105 transition-transform shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
              </a>

              <a
                href="#graphics-list"
                className="group relative p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-white/[0.04] backdrop-blur-xl border border-slate-200/90 dark:border-white/10 hover:border-indigo-400 dark:hover:border-indigo-400/50 transition-all flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-0.5 sm:mb-1">
                    03 · Graphics List
                  </p>
                  <p className="text-lg sm:text-xl md:text-2xl font-display font-semibold text-slate-900 dark:text-white">
                    Brand &amp; UI Design
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-400/20 flex items-center justify-center text-indigo-600 dark:text-indigo-300 group-hover:scale-105 transition-transform shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
              </a>
            </div>

            {/* Compact Studio Showcase Frame */}
            <div className="mt-5 sm:mt-6 relative rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] backdrop-blur-md">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                <div className="lg:col-span-7 aspect-[16/9] lg:aspect-[21/9] overflow-hidden">
                  <img
                    src={HERO_STUDIO_IMAGE}
                    alt="ShanLab studio workspace showcasing web typography, mobile app prototype, and graphic print swatches"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-5 p-5 sm:p-8 space-y-2.5 sm:space-y-3">
                  <p className="text-xs font-mono text-violet-600 dark:text-violet-400">
                    {studioProfile.location} · {studioProfile.availabilityLabel}
                  </p>
                  <h2 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white leading-snug">
                    Built for speed, clarity, and real-world daily utility.
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Shipping production portals across utilities, healthcare, regional directories, and mobile companions—backed by cohesive brand design systems.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Subtle Marquee Ribbon */}
        <div
          aria-hidden="true"
          className="w-full max-w-full border-b border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.02] py-2.5 sm:py-3.5 overflow-hidden select-none"
        >
          <div className="flex w-max animate-marquee whitespace-nowrap text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400">
            <span className="px-4 sm:px-6">
              ShanLab · Web List · App List · Graphics List · MyToolBD · DeenAlo · MBazar · DrSylhet · SNUnite ·
            </span>
            <span className="px-4 sm:px-6">
              ShanLab · Web List · App List · Graphics List · MyToolBD · DeenAlo · MBazar · DrSylhet · SNUnite ·
            </span>
          </div>
        </div>

        {/* SECTION 1: WEB LIST (Bento Grid) */}
        <section
          id="web-list"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 space-y-7 sm:space-y-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 border-b border-slate-200/80 dark:border-white/10 pb-4 sm:pb-6">
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-violet-600 dark:text-violet-400">
                01. Live Deployments
              </p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                Web List
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Production websites and web portals engineered for speed, utility, and clean user experience.
            </p>
          </div>

          {worksLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-64 sm:h-72 rounded-2xl bg-slate-200/60 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {webWorks.map((work, index) => {
                const liveHref = sanitizeExternalUrl(work.liveUrl);
                const isFeaturedCard = work.featured && index === 0;

                return (
                  <article
                    key={work.id}
                    onClick={() => setSelectedWork(work)}
                    className={`group relative rounded-2xl overflow-hidden bg-white/85 dark:bg-white/[0.035] backdrop-blur-md border border-slate-200/90 dark:border-white/10 hover:border-violet-400 dark:hover:border-violet-400/50 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-500/10 transition-all duration-300 cursor-pointer flex flex-col ${
                      isFeaturedCard ? 'md:col-span-2 lg:col-span-2' : ''
                    }`}
                  >
                    <div
                      className={`w-full overflow-hidden border-b border-slate-200/80 dark:border-white/10 ${
                        isFeaturedCard ? 'aspect-[16/10] sm:aspect-[21/10]' : 'aspect-[16/10]'
                      }`}
                    >
                      <ArtworkFrame work={work} />
                    </div>

                    <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4 sm:gap-5">
                      <div className="space-y-2.5 sm:space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 sm:space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400">
                              <span className="text-violet-600 dark:text-violet-400 font-medium tabular-nums">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="break-all sm:truncate">{work.client}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{work.year}</span>
                              {work.visibility === 'private' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-amber-600 dark:text-amber-400 font-medium">
                                    Draft
                                  </span>
                                </>
                              )}
                            </div>
                            <h3 className="text-lg sm:text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors leading-snug">
                              {work.title}
                            </h3>
                          </div>

                          <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                          {work.summary}
                        </p>
                      </div>

                      <div className="space-y-3.5 sm:space-y-4 pt-3.5 sm:pt-4 border-t border-slate-100 dark:border-white/10">
                        {work.tools.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {work.tools.slice(0, 4).map((tool) => (
                              <span
                                key={tool}
                                className="px-2 sm:px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-white/10"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedWork(work);
                            }}
                            className="flex-1 sm:flex-initial inline-flex items-center justify-center min-h-[40px] sm:min-h-0 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Preview
                          </button>

                          {liveHref && (
                            <a
                              href={liveHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 px-4 py-2.5 sm:py-2 text-xs font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors whitespace-nowrap"
                            >
                              <span>Visit Live</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION 2: APP LIST */}
        <section
          id="app-list"
          className="relative border-t border-slate-200/80 dark:border-white/10 bg-slate-100/60 dark:bg-white/[0.015] py-14 sm:py-20 lg:py-24"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-7 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 border-b border-slate-200/80 dark:border-white/10 pb-4 sm:pb-6">
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
                  02. Mobile &amp; Android Releases
                </p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                  App List
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                Dedicated mobile applications with direct APK download and companion web links.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {appWorks.map((work) => {
                const downloadHref = sanitizeExternalUrl(work.liveUrl);
                const infoHref = sanitizeExternalUrl(work.repoOrStoreUrl);

                return (
                  <article
                    key={work.id}
                    onClick={() => setSelectedWork(work)}
                    className="group rounded-2xl overflow-hidden bg-white/90 dark:bg-white/[0.04] backdrop-blur-md border border-slate-200/90 dark:border-white/10 hover:border-cyan-400 dark:hover:border-cyan-400/50 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cyan-500/10 transition-all duration-300 flex flex-col cursor-pointer"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200/80 dark:border-white/10">
                      <ArtworkFrame work={work} />
                    </div>

                    <div className="p-4 sm:p-7 flex-1 flex flex-col justify-between gap-4 sm:gap-5">
                      <div className="space-y-2.5 sm:space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <p className="text-[11px] sm:text-xs font-mono text-cyan-600 dark:text-cyan-400">
                              {work.client} · {work.year}
                            </p>
                            <h3 className="text-lg sm:text-xl md:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-cyan-300 transition-colors leading-snug">
                              {work.title}
                            </h3>
                          </div>
                          <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {work.summary}
                        </p>
                      </div>

                      <div className="space-y-3.5 sm:space-y-4 pt-3.5 sm:pt-4 border-t border-slate-100 dark:border-white/10">
                        {work.tools.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {work.tools.slice(0, 4).map((tool) => (
                              <span
                                key={tool}
                                className="px-2 sm:px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-white/10"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div
                            className={`grid gap-2 sm:flex sm:items-center ${
                              infoHref ? 'grid-cols-2' : 'grid-cols-1'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedWork(work);
                              }}
                              className="inline-flex items-center justify-center min-h-[40px] sm:min-h-0 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Preview
                            </button>
                            {infoHref && (
                              <a
                                href={infoHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center justify-center gap-1 min-h-[40px] sm:min-h-0 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/15 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                              >
                                <span>App Info</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>

                          {downloadHref && (
                            <a
                              href={downloadHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto min-h-[42px] sm:min-h-0 px-4 py-2.5 sm:py-2 text-xs font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors whitespace-nowrap"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download APK / App</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: GRAPHICS LIST */}
        <section
          id="graphics-list"
          className="border-t border-slate-200/80 dark:border-white/10 py-14 sm:py-20 lg:py-24"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-7 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 border-b border-slate-200/80 dark:border-white/10 pb-4 sm:pb-6">
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
                  03. Brand Identity &amp; Print
                </p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                  Graphics List
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                Logo systems, brand guidelines, packaging, and editorial posters crafted by ShanLab.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {graphicsWorks.map((work) => {
                const liveHref = sanitizeExternalUrl(work.liveUrl);
                return (
                  <article
                    key={work.id}
                    onClick={() => setSelectedWork(work)}
                    className="group rounded-2xl overflow-hidden bg-white/85 dark:bg-white/[0.035] backdrop-blur-md border border-slate-200/90 dark:border-white/10 hover:border-indigo-400 dark:hover:border-indigo-400/50 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col cursor-pointer"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-200/80 dark:border-white/10">
                      <ArtworkFrame work={work} />
                    </div>

                    <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4 sm:gap-5">
                      <div className="space-y-2">
                        <p className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400">
                          {work.client} · <span className="tabular-nums">{work.year}</span>
                        </p>
                        <h3 className="text-lg sm:text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-indigo-300 transition-colors leading-snug">
                          {work.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {work.summary}
                        </p>
                      </div>

                      <div className="space-y-3.5 sm:space-y-4 pt-3.5 sm:pt-4 border-t border-slate-100 dark:border-white/10">
                        {work.tools.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {work.tools.slice(0, 4).map((tool) => (
                              <span
                                key={tool}
                                className="px-2 sm:px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-white/10"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedWork(work);
                            }}
                            className="inline-flex items-center justify-center min-h-[40px] sm:min-h-0 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Preview
                          </button>

                          {liveHref && (
                            <a
                              href={liveHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center justify-center gap-1 min-h-[40px] sm:min-h-0 px-2 py-2 sm:p-0 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                            >
                              <span>View Showcase</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: INTERACTIVE FAQ ACCORDION */}
        <FaqSection />

        {/* SECTION 5: COMPACT BENTO CONTACT GRID */}
        <ContactSection
          profile={studioProfile}
          showAdminControl={isAIStudio}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      {/* Modern Footer — AI Studio Admin strictly hidden on public deployments */}
      <footer className="border-t border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-[#07080D]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} {studioProfile.studioName} · Web, App &amp; Graphics Studio
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 sm:gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a
              href="#web-list"
              className="py-1 sm:py-0 hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Web List
            </a>
            <a
              href="#app-list"
              className="py-1 sm:py-0 hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap"
            >
              App List
            </a>
            <a
              href="#graphics-list"
              className="py-1 sm:py-0 hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Graphics List
            </a>
            <a
              href="#faq"
              className="py-1 sm:py-0 hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap"
            >
              FAQ
            </a>
            <a
              href="#contact"
              className="py-1 sm:py-0 hover:text-violet-600 dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Contact
            </a>
            {isAIStudio && (
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="py-1 sm:py-0 text-violet-600 dark:text-violet-400 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                {isAdmin ? 'AI Studio Admin (Active)' : 'AI Studio Admin'}
              </button>
            )}
          </div>
        </div>
      </footer>

      <WorkLightboxModal work={selectedWork} onClose={() => setSelectedWork(null)} />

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
