import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Github,
  Globe,
  Info,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  PortfolioWork,
  categoryLabel,
  isDirectApkUrl,
  sanitizeExternalUrl,
} from '../types/portfolio';
import { ArtworkFrame, ProjectLogoBadge } from './ArtworkFrame';

interface WorkLightboxModalProps {
  work: PortfolioWork | null;
  onClose: () => void;
}

export function WorkLightboxModal({ work, onClose }: WorkLightboxModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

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

  const isApp = work.category === 'app';
  const apkUrl = sanitizeExternalUrl(work.apkDownloadUrl || (isApp ? work.liveUrl : ''));
  const hasDirectApk = isApp && isDirectApkUrl(apkUrl) && work.repoStatus !== 'unavailable';
  const repoHref = sanitizeExternalUrl(work.releaseRepoUrl || work.repoOrStoreUrl);
  const liveHref = sanitizeExternalUrl(work.liveUrl);

  const version = work.version || (isApp ? 'Latest' : 'Web');
  const size = work.fileSize || (isApp ? 'APK' : 'Live');
  const minAndroid = work.minAndroid || 'Android 6.0+';
  const rating = work.rating || '4.9';
  const packageName =
    work.packageName || `com.shanlab.${work.id.replace('work-', '').replace('-app', '')}`;

  const handleCopyLink = async () => {
    const link = apkUrl || liveHref || repoHref || window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#020A0D]/80 backdrop-blur-sm p-0 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#0B1C22] border-t sm:border border-emerald-900/15 dark:border-[#1E444A] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-emerald-900/10 dark:border-[#1A3B40] shrink-0 bg-emerald-50/40 dark:bg-[#08151A]">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#8FB9BC] font-mono">
            <span className="font-semibold text-slate-900 dark:text-white">
              {isApp ? 'Android APK' : categoryLabel(work.category)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-[#2EE6A6] font-medium tabular-nums">
              {version}
            </span>
            {work.releaseDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline">{work.releaseDate}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[38px] px-3 py-1.5 text-xs text-slate-600 dark:text-[#A4C9CB] hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-emerald-900/5 dark:hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#2EE6A6]" />
                  <span className="text-emerald-700 dark:text-[#2EE6A6] font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="min-h-[38px] min-w-[38px] p-1.5 rounded-xl text-slate-500 dark:text-[#8FB9BC] hover:text-slate-900 dark:hover:text-white hover:bg-emerald-900/5 dark:hover:bg-white/5 transition-colors flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* App Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-[#102C34] border border-emerald-900/10 dark:border-[#2EE6A6]/25 p-2.5 flex items-center justify-center shrink-0">
                <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
              </div>

              <div className="min-w-0 space-y-1">
                <h2
                  id="store-modal-title"
                  className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight"
                >
                  {work.title}
                </h2>
                <p className="text-xs font-mono text-slate-500 dark:text-[#8AB5B8] truncate">
                  {work.githubRepo || work.client} · {work.year}
                </p>
                {isApp && (
                  <div className="flex items-center gap-1.5 pt-0.5 text-xs font-mono text-emerald-700 dark:text-[#2EE6A6]">
                    {hasDirectApk ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>Direct GitHub Release APK</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="text-amber-700 dark:text-amber-300">
                          Public release not available yet
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {isApp && (
              <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-emerald-50/70 dark:bg-[#08171C] border border-emerald-900/10 dark:border-[#1E444A] text-center shrink-0">
                <div>
                  <p className="text-[10px] text-slate-500 dark:text-[#709A9E] font-mono">Rating</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1 tabular-nums mt-0.5">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span>{rating.replace('★', '').trim()}</span>
                  </p>
                </div>
                <div className="border-x border-emerald-900/10 dark:border-[#1E444A] px-2.5">
                  <p className="text-[10px] text-slate-500 dark:text-[#709A9E] font-mono">Size</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
                    {size}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 dark:text-[#709A9E] font-mono">OS</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                    {minAndroid.replace('Android ', '')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isApp ? (
              hasDirectApk ? (
                <a
                  href={apkUrl}
                  download={work.apkFileName || true}
                  rel="noopener noreferrer"
                  onClick={() => {
                    setDownloading(true);
                    window.setTimeout(() => setDownloading(false), 2800);
                  }}
                  className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-[#2EE6A6] dark:hover:bg-[#53EEB8] text-white dark:text-[#042219] transition-colors whitespace-nowrap shadow-sm"
                >
                  {downloading ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Download Started</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download APK ({size})</span>
                    </>
                  )}
                </a>
              ) : (
                <div className="min-h-[46px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300">
                  <Clock className="w-4 h-4" />
                  <span>Waiting for Public Release</span>
                </div>
              )
            ) : liveHref ? (
              <a
                href={liveHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-[#2EE6A6] dark:hover:bg-[#53EEB8] text-white dark:text-[#042219] transition-colors whitespace-nowrap shadow-sm"
              >
                <Globe className="w-4 h-4" />
                <span>Open Live Website</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ) : null}

            {repoHref && (
              <a
                href={repoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border border-emerald-900/15 dark:border-[#2C5B60] text-slate-700 dark:text-[#CBEAE6] hover:bg-emerald-50 dark:hover:bg-[#123038] transition-colors whitespace-nowrap"
              >
                <Github className="w-4 h-4" />
                <span>GitHub Repo</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>
            )}
          </div>

          {/* Visual Preview */}
          <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-emerald-900/10 dark:border-[#1E444A] bg-slate-100 dark:bg-[#071419]">
            <ArtworkFrame work={work} />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-semibold text-slate-500 dark:text-[#7FB8B8]">
              About {work.title}
            </h3>
            <p className="text-sm text-slate-700 dark:text-[#C7E0E0] leading-relaxed whitespace-pre-line">
              {work.description || work.summary}
            </p>
          </div>

          {/* Changelog */}
          {work.changelog && work.changelog.length > 0 && (
            <div className="space-y-2.5 p-4 rounded-xl bg-emerald-50/60 dark:bg-[#08171C] border border-emerald-900/10 dark:border-[#1E444A]">
              <div className="flex items-center justify-between text-xs font-mono">
                <h4 className="font-semibold text-slate-900 dark:text-white">
                  Release Notes ({version})
                </h4>
                {work.downloadsCount && (
                  <span className="text-emerald-700 dark:text-[#2EE6A6] tabular-nums">
                    {work.downloadsCount}
                  </span>
                )}
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-[#B1D0D1]">
                {work.changelog.map((log, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-[#2EE6A6] font-bold">·</span>
                    <span>{log}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specs for APKs */}
          {isApp && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-mono font-semibold text-slate-500 dark:text-[#7FB8B8]">
                Package Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50/40 dark:bg-[#08171C] border border-emerald-900/10 dark:border-[#1E444A]">
                  <p className="text-[10px] font-mono text-slate-500 dark:text-[#709A9E]">
                    Package Name
                  </p>
                  <p className="font-mono text-slate-900 dark:text-white truncate mt-0.5">
                    {packageName}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/40 dark:bg-[#08171C] border border-emerald-900/10 dark:border-[#1E444A]">
                  <p className="text-[10px] font-mono text-slate-500 dark:text-[#709A9E]">
                    APK File
                  </p>
                  <p className="font-mono text-slate-900 dark:text-white truncate mt-0.5">
                    {work.apkFileName || 'Not yet published'}
                  </p>
                </div>
                {work.sha256 && (
                  <div className="sm:col-span-2 p-3 rounded-xl bg-emerald-50/40 dark:bg-[#08171C] border border-emerald-900/10 dark:border-[#1E444A]">
                    <p className="text-[10px] font-mono text-slate-500 dark:text-[#709A9E]">
                      SHA-256 Checksum
                    </p>
                    <p className="font-mono text-[11px] text-emerald-700 dark:text-[#2EE6A6] break-all mt-0.5">
                      {work.sha256}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Install guide */}
          {isApp && hasDirectApk && (
            <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-[#2EE6A6]">
                <Info className="w-4 h-4 shrink-0" />
                <span>How to install</span>
              </div>
              <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-[#A9CACA] leading-relaxed">
                <li>Tap <strong>Download APK</strong> above to save the file directly.</li>
                <li>Open the downloaded file and allow installs from your browser if prompted.</li>
                <li>Tap <strong>Install</strong> and launch the app.</li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
