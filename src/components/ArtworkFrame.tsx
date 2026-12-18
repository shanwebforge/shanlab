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
      <div className="w-full h-full flex items-center justify-center shrink-0">
        <img
          src={logoUrl}
          alt={`${title} logo`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="max-h-full max-w-full object-contain rounded-lg"
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-[#2EE6A6] flex items-center justify-center text-xs font-display font-bold tracking-tight shrink-0">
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
        className={`relative w-full h-full overflow-hidden bg-slate-100 dark:bg-[#08161C] ${className}`}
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
      className={`relative w-full h-full overflow-hidden flex flex-col justify-between p-5 select-none ${
        work.category === 'web'
          ? 'bg-gradient-to-br from-[#0A1F26] to-[#0E3B36] text-emerald-50'
          : work.category === 'app'
            ? 'bg-gradient-to-br from-[#0A2524] to-[#07161B] text-emerald-50'
            : 'bg-gradient-to-br from-[#0C2F2B] to-[#091D23] text-emerald-50'
      } ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono opacity-80">
          {categoryLabel(work.category)} · {work.year}
        </span>
        {work.category === 'web' && <Globe className="w-4 h-4 text-[#2EE6A6]" />}
        {work.category === 'app' && <Smartphone className="w-4 h-4 text-[#2EE6A6]" />}
        {work.category === 'graphics' && <Layers className="w-4 h-4 text-[#2EE6A6]" />}
      </div>

      <div className="my-auto flex items-center justify-center py-4">
        <div className="w-16 h-16 rounded-2xl bg-[#0D2B2F]/90 border border-[#2EE6A6]/25 p-3 flex items-center justify-center shadow-lg">
          <ProjectLogoBadge logoUrl={work.logoUrl} title={work.title} />
        </div>
      </div>

      <div className="flex items-end justify-between gap-4">
        <p className="text-sm font-display font-semibold tracking-tight truncate">{work.title}</p>
        <span className="text-xs font-mono text-emerald-200/75 shrink-0 truncate max-w-[140px]">
          {work.version || work.client}
        </span>
      </div>
    </div>
  );
}
