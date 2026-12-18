import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase';
import { StudioProfile, sanitizeExternalUrl } from '../types/portfolio';

interface ContactSectionProps {
  profile: StudioProfile;
  showAdminControl?: boolean;
  onOpenAdmin?: () => void;
}

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.81 13.47 3.81 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.07 7.15C8.91 7.15 8.65 7.21 8.43 7.45C8.21 7.69 7.6 8.26 7.6 9.43C7.6 10.6 8.45 11.73 8.57 11.89C8.69 12.05 10.22 14.41 12.57 15.42C14.52 16.27 14.92 16.1 15.35 16.06C15.78 16.02 16.74 15.49 16.94 14.92C17.14 14.36 17.14 13.88 17.08 13.78C17.02 13.68 16.86 13.62 16.62 13.5C16.38 13.38 15.2 12.8 14.98 12.72C14.76 12.64 14.6 12.6 14.44 12.84C14.28 13.08 13.82 13.62 13.68 13.78C13.54 13.94 13.4 13.96 13.16 13.84C12.92 13.72 11.91 13.39 10.71 12.32C9.77 11.48 9.14 10.45 9.02 10.25C8.9 10.05 9.01 9.94 9.13 9.82C9.24 9.71 9.38 9.53 9.5 9.39C9.62 9.25 9.66 9.15 9.74 8.99C9.82 8.83 9.78 8.69 9.72 8.57C9.66 8.45 9.2 7.32 9.07 7.15Z" />
    </svg>
  );
}

function TelegramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2M16.64 8.8C16.49 10.38 15.84 14.23 15.51 16C15.37 16.75 15.1 17 14.83 17.03C14.25 17.08 13.81 16.65 13.25 16.28C12.37 15.7 11.87 15.34 11.02 14.78C10.03 14.13 10.68 13.77 11.23 13.19C11.38 13.04 13.89 10.75 13.94 10.54C13.95 10.51 13.95 10.41 13.89 10.36C13.83 10.31 13.74 10.33 13.68 10.34C13.59 10.36 12.21 11.27 9.54 13.08C9.15 13.35 8.79 13.48 8.48 13.47C8.13 13.46 7.47 13.27 6.98 13.11C6.38 12.92 5.9 12.81 5.94 12.48C5.96 12.31 6.2 12.13 6.65 11.95C9.4 10.75 11.24 9.96 12.16 9.58C14.78 8.49 15.32 8.3 15.68 8.3C15.76 8.3 15.94 8.32 16.06 8.42C16.16 8.5 16.19 8.62 16.2 8.71C16.2 8.73 16.64 8.8 16.64 8.8Z" />
    </svg>
  );
}

function GithubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017C2 16.446 4.843 20.198 8.799 21.52C9.3 21.611 9.48 21.303 9.48 21.037C9.48 20.803 9.471 20.023 9.467 19.201C6.686 19.81 6.099 17.854 6.099 17.854C5.644 16.688 4.988 16.376 4.988 16.376C4.081 15.751 5.057 15.764 5.057 15.764C6.06 15.834 6.589 16.804 6.589 16.804C7.481 18.344 8.922 17.899 9.493 17.641C9.584 16.989 9.843 16.544 10.129 16.292C7.909 16.038 5.575 15.172 5.575 11.314C5.575 10.215 5.964 9.317 6.604 8.613C6.501 8.358 6.159 7.334 6.702 5.945C6.702 5.945 7.541 5.674 9.447 6.974C10.244 6.751 11.096 6.639 11.945 6.635C12.793 6.639 13.646 6.751 14.445 6.974C16.349 5.674 17.186 5.945 17.186 5.945C17.731 7.334 17.389 8.358 17.287 8.613C17.929 9.317 18.314 10.215 18.314 11.314C18.314 15.183 15.976 16.034 13.748 16.284C14.108 16.596 14.43 17.212 14.43 18.156C14.43 19.512 14.417 20.605 14.417 20.938C14.417 21.208 14.595 21.524 15.105 21.423C19.056 20.096 21.895 16.348 21.895 11.921C21.895 6.484 17.418 2 12 2Z" />
    </svg>
  );
}

function LinkedinIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
    </svg>
  );
}

function MessengerIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.145 2 11.258C2 14.174 3.433 16.772 5.674 18.423V22L9.123 20.108C10.04 20.362 11.004 20.516 12 20.516C17.523 20.516 22 16.371 22 11.258C22 6.145 17.523 2 12 2ZM13.111 14.453L10.528 11.697L5.5 14.453L10.989 8.625L13.572 11.381L18.5 8.625L13.111 14.453Z" />
    </svg>
  );
}

export function ContactSection({
  profile,
  showAdminControl = false,
  onOpenAdmin,
}: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const displayEmail = profile.contactEmail || ADMIN_EMAIL;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(displayEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${displayEmail}`;
    }
  };

  const channels = [
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      url: sanitizeExternalUrl(profile.whatsappUrl) || 'https://wa.me/8801812701385',
      icon: WhatsAppIcon,
      accent: 'text-[#25D366]',
    },
    {
      id: 'telegram',
      label: 'Telegram',
      url: sanitizeExternalUrl(profile.telegramUrl) || 'https://t.me/shanzfy',
      icon: TelegramIcon,
      accent: 'text-[#38BDF8]',
    },
    {
      id: 'github',
      label: 'GitHub',
      url: sanitizeExternalUrl(profile.githubUrl) || 'https://github.com/shanzfy',
      icon: GithubIcon,
      accent: 'text-slate-900 dark:text-white',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: sanitizeExternalUrl(profile.linkedinUrl) || 'https://linkedin.com/in/shanzfy',
      icon: LinkedinIcon,
      accent: 'text-[#3B82F6]',
    },
    {
      id: 'messenger',
      label: 'Messenger',
      url: sanitizeExternalUrl(profile.messengerUrl || '') || 'https://m.me/shanzfy',
      icon: MessengerIcon,
      accent: 'text-[#38BDF8]',
    },
  ].filter((c) => Boolean(c.url));

  return (
    <section
      id="contact"
      className="relative border-t border-emerald-900/10 dark:border-[#1B3B40] py-8 sm:py-10"
    >
      {copiedEmail && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-[#2EE6A6] text-white dark:text-[#042219] text-xs font-semibold shadow-xl whitespace-nowrap"
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>Copied email</span>
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="text-lg sm:text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              Connect
            </h2>
            <span className="text-[11px] font-mono text-slate-500 dark:text-[#7FB8B8] truncate">
              {profile.location}
            </span>
          </div>

          {showAdminControl && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-emerald-900/15 dark:border-[#2C5B60] text-emerald-800 dark:text-[#2EE6A6] hover:bg-emerald-50 dark:hover:bg-[#0F2A31] transition-colors cursor-pointer shrink-0"
            >
              Manage
            </button>
          )}
        </div>

        {/* Compact Email Strip */}
        <div className="px-3 py-2 rounded-xl bg-white/85 dark:bg-[#0B1E24]/80 border border-emerald-900/12 dark:border-[#1E444A]/80 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-[#0F2D33] text-emerald-700 dark:text-[#2EE6A6] flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <a
              href={`mailto:${displayEmail}`}
              className="text-xs sm:text-sm font-mono font-medium text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-[#2EE6A6] transition-colors truncate"
            >
              {displayEmail}
            </a>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email"
              className="min-h-[34px] px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-emerald-900/15 dark:border-[#2C5B60] text-emerald-900 dark:text-[#D9F7EE] hover:bg-emerald-50 dark:hover:bg-[#174049] transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedEmail ? 'Copied' : 'Copy'}</span>
            </button>
            <a
              href={`mailto:${displayEmail}`}
              className="min-h-[34px] px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 dark:bg-[#2EE6A6] dark:hover:bg-[#53EEB8] text-white dark:text-[#042219] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Mail</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Compact Multi-Column Connect Tiles (2-col mobile, 3-col sm, 5-col desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {channels.map((channel) => {
            const Icon = channel.icon;
            return (
              <a
                key={channel.id}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group px-3 py-2.5 min-h-[44px] rounded-xl bg-white/85 dark:bg-[#0B1E24]/80 border border-emerald-900/12 dark:border-[#1E444A]/80 hover:border-emerald-500/45 dark:hover:border-[#2EE6A6]/50 transition-colors flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${channel.accent}`} />
                  <span className="text-xs font-display font-semibold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-[#2EE6A6] truncate">
                    {channel.label}
                  </span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-[#6E9B9E] group-hover:text-emerald-700 dark:group-hover:text-[#2EE6A6] shrink-0" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
