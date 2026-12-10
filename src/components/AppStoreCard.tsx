import { ArrowUpRight, CheckCircle2, Download, ExternalLink, Github, Smartphone } from 'lucide-react';
import { PortfolioWork, sanitizeExternalUrl } from '../types/portfolio';
import { ProjectLogoBadge } from './ArtworkFrame';

interface AppStoreCardProps {
  work: PortfolioWork;
  onSelect: (w: PortfolioWork) => void;
  featured?: boolean;
}

export function AppStoreCard({ work, onSelect, featured = false }: AppStoreCardProps) {
  const isApp = work.category === 'app';
  const liveHref = sanitizeExternalUrl(work.apkDownloadUrl || work.liveUrl);
  const repoHref = sanitizeExternalUrl(work.releaseRepoUrl || work.repoOrStoreUrl);
  const version = work.version || (isApp ? 'v1.0.0' : 'Latest');
  const size = work.fileSize || (isApp ? 'Standalone APK' : 'Web App');

  return (
    <article
      onClick={() => onSelect(work)}
      className={`group relative rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between ${
        featured
          ? 'border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-[#11141D] hover:border-indigo-400 dark:hover:border-indigo-400/60 shadow-sm hover:shadow-md'
          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#101218] hover:border-slate-300 dark:hover:border-white/20 shadow-xs hover:shadow-sm'
      }`}
    >
      <div className="p-4 sm:p-5 space-y-3.5">
        {/* App Store Header: Squircle App Icon + Title & Meta */}
        <div className="flex items-start gap-3.5">
          {/* App Squircle Icon */}
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-[18px] bg-slate-50 dark:bg-white/5 border border-slate-200/90 dark:border-white/15 p-2 flex items-center justify-center shrink-0 overflow-hidden shadow-xs group-hover:scale-[1.02] transition-transform">
            <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
          </div>

          {/* App Title & Short Meta */}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                {work.title}
              </h3>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-label="Verified Release" />
            </div>

            <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono flex-wrap">
              <span>{work.client}</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{version}</span>
              {isApp && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-600 dark:text-slate-300">{size}</span>
                </>
              )}
            </div>

            {/* Quick Badges Strip */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
              {work.rating && (
                <span className="text-amber-500 font-semibold">{work.rating}</span>
              )}
              {work.minAndroid && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{work.minAndroid}</span>
                </>
              )}
              {work.downloadsCount && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{work.downloadsCount}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Short Summary Description */}
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
          {work.summary}
        </p>

        {/* Tools or Features List */}
        {work.tools.length > 0 && (
          <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono truncate pt-0.5">
            {work.tools.slice(0, 4).join(' · ')}
          </div>
        )}
      </div>

      {/* App Store Bottom Actions */}
      <div className="p-3.5 sm:p-4 bg-slate-50/70 dark:bg-white/[0.02] border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {isApp ? (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white rounded-xl transition-all whitespace-nowrap shadow-xs shadow-emerald-600/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download APK</span>
            </a>
          ) : liveHref ? (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white rounded-xl transition-all whitespace-nowrap shadow-xs shadow-indigo-600/20"
            >
              <span>Launch Web</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          ) : null}

          {repoHref && (
            <a
              href={repoHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title="GitHub Releases & Source"
              className="min-h-[40px] px-2.5 py-2 inline-flex items-center gap-1 text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              <Github className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Releases</span>
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(work);
          }}
          className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors cursor-pointer"
        >
          Details
        </button>
      </div>
    </article>
  );
}
