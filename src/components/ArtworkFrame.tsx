import { useState } from 'react';
import { Globe, Layers, Smartphone } from 'lucide-react';
import { PortfolioWork, categoryLabel } from '../types/portfolio';

interface ArtworkFrameProps {
  work: PortfolioWork;
  className?: string;
}

export function ProjectLogoBadge({
  logoUrl,
  title,
}: {
  logoUrl?: string;
  title: string;
}) {
  const [failed, setFailed] = useState(false);
  const hasLogo = Boolean(logoUrl && logoUrl.trim().length > 0 && !failed);
  const initials = title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  if (hasLogo) {
    return (
      <div className="h-10 min-w-[2.5rem] max-w-[120px] px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/95 border border-slate-200/90 dark:border-white/20 shadow-xs flex items-center justify-center shrink-0">
        <img
          src={logoUrl}
          alt={`${title} logo`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="max-h-6 w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200/80 dark:border-violet-400/30 text-violet-700 dark:text-violet-300 flex items-center justify-center text-xs font-display font-bold tracking-tight shrink-0">
      {initials || 'SL'}
    </div>
  );
}

export function ArtworkFrame({ work, className = '' }: ArtworkFrameProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasImage = Boolean(work.imageUrl && work.imageUrl.trim().length > 0 && !imgFailed);

  if (hasImage) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-slate-100 dark:bg-[#0D101B] ${className}`}
      >
        <img
          src={work.imageUrl}
          alt={`${work.title} — ${categoryLabel(work.category)} showcase by ShanLab`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col justify-between p-6 select-none ${
        work.category === 'web'
          ? 'bg-gradient-to-br from-slate-900 to-violet-950 text-slate-100'
          : work.category === 'app'
            ? 'bg-gradient-to-br from-violet-50 to-cyan-50 dark:from-violet-950/60 dark:to-slate-900 text-slate-900 dark:text-slate-100'
            : 'bg-gradient-to-br from-violet-600 to-indigo-700 text-white'
      } ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono opacity-75">
          {categoryLabel(work.category)} · {work.year}
        </span>
        {work.category === 'web' && <Globe className="w-4 h-4 opacity-80" />}
        {work.category === 'app' && (
          <Smartphone className="w-4 h-4 opacity-80 text-violet-600 dark:text-violet-400" />
        )}
        {work.category === 'graphics' && <Layers className="w-4 h-4 opacity-90" />}
      </div>

      <div className="my-auto py-4">
        {work.category === 'web' && (
          <svg
            viewBox="0 0 320 140"
            className="w-full h-auto max-h-36 opacity-90"
            aria-hidden="true"
          >
            <rect
              x="4"
              y="8"
              width="312"
              height="124"
              rx="8"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.25"
            />
            <line x1="4" y1="30" x2="316" y2="30" stroke="currentColor" strokeOpacity="0.2" />
            <circle cx="20" cy="19" r="3" fill="currentColor" fillOpacity="0.4" />
            <circle cx="31" cy="19" r="3" fill="currentColor" fillOpacity="0.4" />
            <circle cx="42" cy="19" r="3" fill="currentColor" fillOpacity="0.4" />
            <rect x="20" y="44" width="110" height="72" rx="4" fill="#8B5CF6" fillOpacity="0.85" />
            <rect x="144" y="44" width="156" height="22" rx="3" fill="currentColor" fillOpacity="0.16" />
            <rect x="144" y="76" width="96" height="40" rx="3" fill="currentColor" fillOpacity="0.1" />
            <rect x="250" y="76" width="50" height="40" rx="3" fill="currentColor" fillOpacity="0.2" />
          </svg>
        )}

        {work.category === 'app' && (
          <svg viewBox="0 0 320 140" className="w-full h-auto max-h-36" aria-hidden="true">
            <rect
              x="108"
              y="6"
              width="104"
              height="128"
              rx="16"
              fill="currentColor"
              fillOpacity="0.08"
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeWidth="2"
            />
            <rect x="142" y="14" width="36" height="5" rx="2.5" fill="currentColor" fillOpacity="0.25" />
            <rect x="120" y="30" width="80" height="30" rx="6" fill="#7C3AED" />
            <rect x="120" y="68" width="80" height="16" rx="4" fill="currentColor" fillOpacity="0.12" />
            <rect x="120" y="90" width="52" height="16" rx="4" fill="currentColor" fillOpacity="0.12" />
            <rect x="176" y="90" width="24" height="16" rx="4" fill="#06B6D4" fillOpacity="0.4" />
          </svg>
        )}

        {work.category === 'graphics' && (
          <svg viewBox="0 0 320 140" className="w-full h-auto max-h-36" aria-hidden="true">
            <circle cx="96" cy="70" r="48" fill="#FFFFFF" fillOpacity="0.95" />
            <polygon points="150,22 252,22 201,118" fill="#0F172A" fillOpacity="0.9" />
            <rect x="228" y="68" width="54" height="50" fill="#FFFFFF" fillOpacity="0.3" />
          </svg>
        )}
      </div>

      <div className="flex items-end justify-between gap-4">
        <p className="text-sm font-display font-semibold tracking-tight truncate">{work.title}</p>
        <span className="text-xs font-mono opacity-75 shrink-0">{work.client}</span>
      </div>
    </div>
  );
}
