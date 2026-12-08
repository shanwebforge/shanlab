import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Layers,
  Smartphone,
  X,
} from 'lucide-react';
import { PortfolioWork, categoryLabel, sanitizeExternalUrl } from '../types/portfolio';
import { ArtworkFrame, ProjectLogoBadge } from './ArtworkFrame';

interface WorkLightboxModalProps {
  work: PortfolioWork | null;
  onClose: () => void;
}

export function WorkLightboxModal({ work, onClose }: WorkLightboxModalProps) {
  const [copied, setCopied] = useState(false);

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
  const isWeb = work.category === 'web';

  const handleCopyLink = async () => {
    const link = primaryHref || window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {categoryLabel(work.category)}
            </span>
            <span>·</span>
            <span>{work.year}</span>
            <span>·</span>
            <span>{work.client}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal content */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0 p-1.5 overflow-hidden">
                <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
              </div>
              <div className="min-w-0">
                <h2
                  id="store-modal-title"
                  className="text-xl font-display font-semibold text-slate-900 dark:text-white truncate"
                >
                  {work.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {work.client} · {work.year}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {primaryHref && (
                <a
                  href={primaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white rounded-xl transition-all whitespace-nowrap shadow-sm shadow-indigo-600/20"
                >
                  {isApp ? (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download APK</span>
                    </>
                  ) : isWeb ? (
                    <>
                      <Globe className="w-4 h-4" />
                      <span>Open Website</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <Layers className="w-4 h-4" />
                      <span>View Graphic</span>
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
                  className="min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
                >
                  <span>{isApp ? 'App Info' : 'Companion'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Screenshot / Preview */}
          <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-black/30">
            <ArtworkFrame work={work} />
          </div>

          {/* Description & Specs */}
          <div className="space-y-4 pt-1">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                Overview
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {work.description || work.summary}
              </p>
            </div>

            {work.tools.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
                  Built With
                </p>
                <div className="flex flex-wrap gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {work.tools.map((t, idx) => (
                    <span key={t}>
                      {t}
                      {idx < work.tools.length - 1 && <span className="ml-1.5 text-slate-300 dark:text-slate-600">/</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
