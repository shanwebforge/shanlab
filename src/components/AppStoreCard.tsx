import { useState } from 'react';
import { Check, Clock, Download, ExternalLink, Eye } from 'lucide-react';
import {
  PortfolioWork,
  categoryLabel,
  isDirectApkUrl,
  sanitizeExternalUrl,
} from '../types/portfolio';
import { ProjectLogoBadge } from './ArtworkFrame';

interface AppStoreCardProps {
  work: PortfolioWork;
  onSelect: (w: PortfolioWork) => void;
  featured?: boolean;
}

export function AppStoreCard({ work, onSelect }: AppStoreCardProps) {
  const [downloadState, setDownloadState] = useState<'idle' | 'started'>('idle');

  const isApp = work.category === 'app';
  const isWeb = work.category === 'web';
  const isDesign = work.category === 'graphics';

  const apkUrl = sanitizeExternalUrl(work.apkDownloadUrl || (isApp ? work.liveUrl : ''));
  const hasDirectApk = isApp && isDirectApkUrl(apkUrl) && work.repoStatus !== 'unavailable';
  const liveHref = sanitizeExternalUrl(work.liveUrl);

  const handleDownloadStarted = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    setDownloadState('started');
    window.setTimeout(() => setDownloadState('idle'), 2600);
  };

  return (
    <article
      onClick={() => onSelect(work)}
      className="group rounded-2xl border border-emerald-900/12 dark:border-[#1E444A]/75 bg-white/90 dark:bg-[#0B1E24]/82 hover:border-emerald-500/45 dark:hover:border-[#2EE6A6]/50 backdrop-blur-md transition-all duration-200 flex flex-col justify-between p-3.5 sm:p-4 cursor-pointer active:scale-[0.99] shadow-xs dark:shadow-none"
    >
      {/* Top: Compact icon + title + metadata */}
      <div className="space-y-2 min-w-0">
        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 dark:bg-[#0F2C33] border border-emerald-900/10 dark:border-[#2EE6A6]/20 p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
            <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <h3 className="text-[13px] sm:text-sm font-display font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-[#2EE6A6] transition-colors truncate leading-snug">
                {work.title}
              </h3>
              <span className="text-[10px] font-mono font-medium text-emerald-700/80 dark:text-[#7FB8B8] shrink-0">
                {categoryLabel(work.category)}
              </span>
            </div>

            {isApp ? (
              <p className="text-[11px] font-mono text-slate-600 dark:text-[#9AC5C5] tabular-nums truncate mt-0.5">
                {work.repoStatus === 'unavailable' ? (
                  <span className="text-amber-600 dark:text-amber-300">Repo pending</span>
                ) : (
                  <>
                    <span>{work.version || 'Latest'}</span>
                    {work.fileSize && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{work.fileSize}</span>
                      </>
                    )}
                    {work.rating && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-amber-600 dark:text-amber-300">{work.rating}</span>
                      </>
                    )}
                  </>
                )}
              </p>
            ) : (
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-[#9CC0C2] leading-snug line-clamp-2 mt-0.5">
                {work.summary}
              </p>
            )}
          </div>
        </div>

        {/* Quiet metadata line */}
        <div className="text-[11px] font-mono text-slate-500 dark:text-[#709A9E] truncate">
          {isApp
            ? work.repoStatus === 'unavailable'
              ? work.githubRepo || 'GitHub repository private'
              : [work.minAndroid || 'Android 6.0+', work.releaseDate].filter(Boolean).join(' · ')
            : work.tools.slice(0, 2).join(' · ') || work.client}
        </div>
      </div>

      {/* Bottom full-width action control */}
      <div className="pt-3 mt-auto">
        {isApp ? (
          hasDirectApk ? (
            <a
              href={apkUrl}
              download={work.apkFileName || true}
              rel="noopener noreferrer"
              onClick={handleDownloadStarted}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-[#2EE6A6] dark:hover:bg-[#53EEB8] text-white dark:text-[#042219] transition-colors whitespace-nowrap shadow-xs active:scale-[0.98]"
            >
              {downloadState === 'started' ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Download APK</span>
                </>
              )}
            </a>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(work);
              }}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Pending Repo</span>
            </button>
          )
        ) : isWeb && liveHref ? (
          <a
            href={liveHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-emerald-700/25 dark:border-[#2C5B60] bg-emerald-50/70 hover:bg-emerald-100/80 dark:bg-[#0F2A31]/80 dark:hover:bg-[#163C45] text-emerald-900 dark:text-[#D9F7EE] transition-colors whitespace-nowrap"
          >
            <span>Open Web</span>
            <ExternalLink className="w-3 h-3 shrink-0 opacity-75" />
          </a>
        ) : isDesign ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(work);
            }}
            className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-emerald-700/25 dark:border-[#2C5B60] bg-emerald-50/70 hover:bg-emerald-100/80 dark:bg-[#0F2A31]/80 dark:hover:bg-[#163C45] text-emerald-900 dark:text-[#D9F7EE] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5 shrink-0 opacity-80" />
            <span>Preview</span>
          </button>
        ) : null}
      </div>
    </article>
  );
}
