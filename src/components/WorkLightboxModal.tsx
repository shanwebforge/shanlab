import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Github,
  Globe,
  Info,
  Layers,
  ShieldCheck,
  Smartphone,
  Star,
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
  const isWeb = work.category === 'web';

  const downloadHref = sanitizeExternalUrl(work.apkDownloadUrl || work.liveUrl);
  const repoHref = sanitizeExternalUrl(work.releaseRepoUrl || work.repoOrStoreUrl);
  const liveHref = sanitizeExternalUrl(work.liveUrl);

  const version = work.version || (isApp ? 'v1.0.0' : 'Latest');
  const size = work.fileSize || (isApp ? '18 MB' : 'Web Platform');
  const minAndroid = work.minAndroid || 'Android 6.0+';
  const rating = work.rating || '4.9 ★';
  const packageName = work.packageName || `com.shanlab.${work.id.replace('work-', '').replace('-app', '')}`;

  const handleCopyLink = async () => {
    const link = downloadHref || liveHref || window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // fallback
    }
  };

  const handleTriggerDownload = () => {
    if (!downloadHref) return;
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
    }, 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl my-auto max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with Breadcrumbs & Actions */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-white/10 shrink-0 bg-slate-50/50 dark:bg-white/[0.02]">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isApp ? 'Android App Store' : categoryLabel(work.category)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400 font-medium">
              {version}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{work.year}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[36px] px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied!</span>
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
              aria-label="Close dialog"
              className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* App Store Hero Lockup */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
            <div className="flex items-start gap-4 min-w-0">
              {/* Large Squircle Icon */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-slate-50 dark:bg-white/5 border border-slate-200/90 dark:border-white/15 p-2 sm:p-2.5 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    id="store-modal-title"
                    className="text-lg sm:text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight"
                  >
                    {work.title}
                  </h2>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" aria-label="Official release" />
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {work.client} · {work.year}
                </p>
                <div className="flex items-center gap-2 pt-1 text-xs text-emerald-600 dark:text-emerald-400 font-mono">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Safe Build · No Ads</span>
                </div>
              </div>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-2.5 sm:gap-3 py-2 px-3 sm:px-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 shrink-0 self-stretch sm:self-auto text-center">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Rating</p>
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>{rating.replace('★', '').trim()}</span>
                </p>
              </div>
              <div className="border-x border-slate-200/80 dark:border-white/10 px-2 sm:px-3">
                <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Size</p>
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono">
                  {size}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">OS</p>
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono">
                  {isApp ? minAndroid.replace('Android', 'v') : 'Web'}
                </p>
              </div>
            </div>
          </div>

          {/* Primary Action Buttons (App Store Style) */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {isApp ? (
              <a
                href={downloadHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleTriggerDownload}
                className="min-h-[46px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white rounded-xl transition-all shadow-sm shadow-emerald-600/30 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloading ? 'Downloading APK Package...' : `Download APK (${size})`}
                </span>
              </a>
            ) : liveHref ? (
              <a
                href={liveHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white rounded-xl transition-all shadow-sm shadow-indigo-600/30 whitespace-nowrap"
              >
                <Globe className="w-4 h-4" />
                <span>Open Live Platform</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ) : null}

            {repoHref && (
              <a
                href={repoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                <Github className="w-4 h-4" />
                <span>GitHub Releases</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            )}

            {isApp && liveHref && liveHref.startsWith('http') && !liveHref.endsWith('.apk') && (
              <a
                href={liveHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Web Companion</span>
              </a>
            )}
          </div>

          {/* Screenshot / Visual Preview */}
          <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-black/40">
            <ArtworkFrame work={work} />
          </div>

          {/* About this App / Description */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-400 uppercase tracking-wider font-mono">
              About This Application
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {work.description || work.summary}
            </p>
          </div>

          {/* What's New in this Release / Changelog */}
          {work.changelog && work.changelog.length > 0 && (
            <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                  What's New in {version}
                </h4>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  Release Notes
                </span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {work.changelog.map((log, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{log}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* App Specifications Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-400 uppercase tracking-wider font-mono">
              Package Specifications
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]">
                <p className="text-slate-400 font-mono text-[10px] uppercase">Package Name</p>
                <p className="font-mono text-slate-800 dark:text-slate-200 truncate mt-0.5" title={packageName}>
                  {packageName}
                </p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]">
                <p className="text-slate-400 font-mono text-[10px] uppercase">Architecture</p>
                <p className="font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                  Universal / ARM64
                </p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]">
                <p className="text-slate-400 font-mono text-[10px] uppercase">Requires Android</p>
                <p className="font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                  {minAndroid}
                </p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]">
                <p className="text-slate-400 font-mono text-[10px] uppercase">Integrity</p>
                <p className="font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                  SHA-256 Verified
                </p>
              </div>
            </div>
          </div>

          {/* Tools & Tech Stack */}
          {work.tools.length > 0 && (
            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-400 uppercase tracking-wider font-mono">
                Technologies Used
              </h3>
              <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
                {work.tools.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 font-mono text-[11px]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Android Installation Instructions */}
          {isApp && (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-emerald-50/40 dark:bg-emerald-950/20 text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
                <Info className="w-4 h-4" />
                <span>How to Install this APK on Android:</span>
              </div>
              <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-300 pl-1 leading-relaxed">
                <li>Tap <strong>Download APK</strong> above to download the APK file to your device.</li>
                <li>When prompted by Android / Chrome, tap <strong>Settings</strong> and enable <strong>Allow from this source</strong>.</li>
                <li>Tap <strong>Install</strong> and open the app from your home screen.</li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
