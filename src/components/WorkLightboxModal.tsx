import { useEffect } from 'react';
import { ArrowUpRight, Download, ExternalLink, X } from 'lucide-react';
import { PortfolioWork, categoryLabel, sanitizeExternalUrl } from '../types/portfolio';
import { ArtworkFrame, ProjectLogoBadge } from './ArtworkFrame';

interface WorkLightboxModalProps {
  work: PortfolioWork | null;
  onClose: () => void;
}

export function WorkLightboxModal({ work, onClose }: WorkLightboxModalProps) {
  useEffect(() => {
    if (!work) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [work, onClose]);

  if (!work) return null;

  const primaryHref = sanitizeExternalUrl(work.liveUrl);
  const secondaryHref = sanitizeExternalUrl(work.repoOrStoreUrl);
  const isApp = work.category === 'app';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-[#0D1019] border border-slate-200 dark:border-white/15 rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] sm:max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 min-w-0">
            <span className="shrink-0">{categoryLabel(work.category)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums shrink-0">{work.year}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{work.client}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-[#07080D] border-b border-slate-200 dark:border-white/10">
            <ArtworkFrame work={work} />
          </div>

          <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-2.5 sm:space-y-3 max-w-2xl">
                <div className="flex items-center gap-3">
                  <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
                  <h2
                    id="lightbox-title"
                    className="text-xl sm:text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-white leading-snug"
                  >
                    {work.title}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {work.summary}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
                {primaryHref && (
                  <a
                    href={primaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] sm:min-h-0 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    {isApp ? (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Download APK / App</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {work.category === 'web' ? 'Visit Live' : 'View Full Showcase'}
                        </span>
                        <ArrowUpRight className="w-4 h-4" />
                      </>
                    )}
                  </a>
                )}
                {secondaryHref && (
                  <a
                    href={secondaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] sm:min-h-0 text-sm font-medium border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {isApp
                        ? 'App Info / Web'
                        : work.category === 'web'
                          ? 'GitHub / Source'
                          : 'Behance / Dribbble'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="h-px bg-slate-200 dark:bg-white/10" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-2">
                <h3 className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Project Overview
                </h3>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {work.description}
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
                    {isApp ? 'Release / Platform' : 'Domain / Attribution'}
                  </h3>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {work.client}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
                    List
                  </h3>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {categoryLabel(work.category)}
                  </p>
                </div>
                {work.tools.length > 0 && (
                  <div>
                    <h3 className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
                      Tools & Stack
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {work.tools.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
