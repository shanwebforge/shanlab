import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase';
import { StudioProfile, sanitizeExternalUrl } from '../types/portfolio';

interface ContactSectionProps {
  profile: StudioProfile;
  showAdminControl?: boolean;
  onOpenAdmin?: () => void;
}

// Authentic, lightweight brand SVGs for pixel-perfect clarity
function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.81 13.47 3.81 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.07 7.15C8.91 7.15 8.65 7.21 8.43 7.45C8.21 7.69 7.6 8.26 7.6 9.43C7.6 10.6 8.45 11.73 8.57 11.89C8.69 12.05 10.22 14.41 12.57 15.42C14.52 16.27 14.92 16.1 15.35 16.06C15.78 16.02 16.74 15.49 16.94 14.92C17.14 14.36 17.14 13.88 17.08 13.78C17.02 13.68 16.86 13.62 16.62 13.5C16.38 13.38 15.2 12.8 14.98 12.72C14.76 12.64 14.6 12.6 14.44 12.84C14.28 13.08 13.82 13.62 13.68 13.78C13.54 13.94 13.4 13.96 13.16 13.84C12.92 13.72 11.91 13.39 10.71 12.32C9.77 11.48 9.14 10.45 9.02 10.25C8.9 10.05 9.01 9.94 9.13 9.82C9.24 9.71 9.38 9.53 9.5 9.39C9.62 9.25 9.66 9.15 9.74 8.99C9.82 8.83 9.78 8.69 9.72 8.57C9.66 8.45 9.2 7.32 9.07 7.15Z" />
    </svg>
  );
}

function TelegramIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2M16.64 8.8C16.49 10.38 15.84 14.23 15.51 16C15.37 16.75 15.1 17 14.83 17.03C14.25 17.08 13.81 16.65 13.25 16.28C12.37 15.7 11.87 15.34 11.02 14.78C10.03 14.13 10.68 13.77 11.23 13.19C11.38 13.04 13.89 10.75 13.94 10.54C13.95 10.51 13.95 10.41 13.89 10.36C13.83 10.31 13.74 10.33 13.68 10.34C13.59 10.36 12.21 11.27 9.54 13.08C9.15 13.35 8.79 13.48 8.48 13.47C8.13 13.46 7.47 13.27 6.98 13.11C6.38 12.92 5.9 12.81 5.94 12.48C5.96 12.31 6.2 12.13 6.65 11.95C9.4 10.75 11.24 9.96 12.16 9.58C14.78 8.49 15.32 8.3 15.68 8.3C15.76 8.3 15.94 8.32 16.06 8.42C16.16 8.5 16.19 8.62 16.2 8.71C16.2 8.73 16.64 8.8 16.64 8.8Z" />
    </svg>
  );
}

function GithubIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017C2 16.446 4.843 20.198 8.799 21.52C9.3 21.611 9.48 21.303 9.48 21.037C9.48 20.803 9.471 20.023 9.467 19.201C6.686 19.81 6.099 17.854 6.099 17.854C5.644 16.688 4.988 16.376 4.988 16.376C4.081 15.751 5.057 15.764 5.057 15.764C6.06 15.834 6.589 16.804 6.589 16.804C7.481 18.344 8.922 17.899 9.493 17.641C9.584 16.989 9.843 16.544 10.129 16.292C7.909 16.038 5.575 15.172 5.575 11.314C5.575 10.215 5.964 9.317 6.604 8.613C6.501 8.358 6.159 7.334 6.702 5.945C6.702 5.945 7.541 5.674 9.447 6.974C10.244 6.751 11.096 6.639 11.945 6.635C12.793 6.639 13.646 6.751 14.445 6.974C16.349 5.674 17.186 5.945 17.186 5.945C17.731 7.334 17.389 8.358 17.287 8.613C17.929 9.317 18.314 10.215 18.314 11.314C18.314 15.183 15.976 16.034 13.748 16.284C14.108 16.596 14.43 17.212 14.43 18.156C14.43 19.512 14.417 20.605 14.417 20.938C14.417 21.208 14.595 21.524 15.105 21.423C19.056 20.096 21.895 16.348 21.895 11.921C21.895 6.484 17.418 2 12 2Z" />
    </svg>
  );
}

function LinkedinIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
    </svg>
  );
}

function MessengerIcon({ className = 'w-5 h-5' }: { className?: string }) {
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
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${displayEmail}`;
    }
  };

  // Structured Social & Messaging Channels
  const channels = [
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      subtitle: '+880 1812-701385 · Direct Chat',
      cta: 'Chat on WhatsApp',
      url: sanitizeExternalUrl(profile.whatsappUrl) || 'https://wa.me/8801812701385',
      icon: WhatsAppIcon,
      accentColor: 'text-[#25D366]',
      bgAccent: 'bg-[#25D366]/10 border-[#25D366]/20 group-hover:bg-[#25D366] group-hover:text-white',
    },
    {
      id: 'telegram',
      label: 'Telegram',
      subtitle: '@shanzfy · Instant Message',
      cta: 'Open Telegram',
      url: sanitizeExternalUrl(profile.telegramUrl) || 'https://t.me/shanzfy',
      icon: TelegramIcon,
      accentColor: 'text-[#229ED9]',
      bgAccent: 'bg-[#229ED9]/10 border-[#229ED9]/20 group-hover:bg-[#229ED9] group-hover:text-white',
    },
    {
      id: 'github',
      label: 'GitHub',
      subtitle: 'github.com/shanzfy · Code & Releases',
      cta: 'View GitHub',
      url: sanitizeExternalUrl(profile.githubUrl) || 'https://github.com/shanzfy',
      icon: GithubIcon,
      accentColor: 'text-slate-900 dark:text-white',
      bgAccent: 'bg-slate-100 dark:bg-white/10 border-slate-200 dark:border-white/15 group-hover:bg-slate-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-slate-900',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      subtitle: 'in/shanzfy · Professional Profile',
      cta: 'Connect',
      url: sanitizeExternalUrl(profile.linkedinUrl) || 'https://linkedin.com/in/shanzfy',
      icon: LinkedinIcon,
      accentColor: 'text-[#0A66C2]',
      bgAccent: 'bg-[#0A66C2]/10 border-[#0A66C2]/20 group-hover:bg-[#0A66C2] group-hover:text-white',
    },
    {
      id: 'messenger',
      label: 'Messenger',
      subtitle: 'm.me/shanzfy · Facebook Chat',
      cta: 'Open Messenger',
      url: sanitizeExternalUrl(profile.messengerUrl || '') || 'https://m.me/shanzfy',
      icon: MessengerIcon,
      accentColor: 'text-[#0084FF]',
      bgAccent: 'bg-[#0084FF]/10 border-[#0084FF]/20 group-hover:bg-[#0084FF] group-hover:text-white',
    },
  ].filter((c) => Boolean(c.url));

  const extraLinks = [
    { label: 'Behance', url: sanitizeExternalUrl(profile.behanceUrl) },
    { label: 'Dribbble', url: sanitizeExternalUrl(profile.dribbbleUrl) },
  ].filter((c) => Boolean(c.url));

  return (
    <section
      id="contact"
      className="relative border-t border-slate-200 dark:border-white/10 py-12 sm:py-16 lg:py-20 bg-slate-50/50 dark:bg-[#0C0E12]"
    >
      {/* Toast Notification */}
      {copiedEmail && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-4 left-4 sm:left-auto sm:right-6 z-50 flex items-center justify-center sm:justify-start gap-2.5 px-4 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-2xl border border-white/10 dark:border-slate-300 transition-all animate-in fade-in slide-in-from-bottom-2"
        >
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>Email copied to clipboard ({displayEmail})</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-mono font-medium text-indigo-600 dark:text-indigo-400">
              {profile.location} · {profile.availabilityLabel}
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Connect with {profile.studioName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              সরাসরি যোগাযোগ বা প্রজেক্ট সংক্রান্ত যে কোনো প্রয়োজনে WhatsApp, Telegram, Email বা অন্যান্য চ্যানেলে নক দিন।
            </p>
          </div>

          {(extraLinks.length > 0 || (showAdminControl && onOpenAdmin)) && (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {extraLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              ))}
              {showAdminControl && onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors cursor-pointer"
                >
                  AI Studio Admin
                </button>
              )}
            </div>
          )}
        </div>

        {/* Primary Email Bento Block */}
        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 font-semibold">
                Official Email
              </span>
              <a
                href={`mailto:${displayEmail}`}
                className="block text-base sm:text-lg font-display font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate"
              >
                {displayEmail}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
            <a
              href={`mailto:${displayEmail}`}
              className="min-h-[44px] px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm shadow-indigo-600/20"
            >
              <span>Send Mail</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>

        {/* Upgraded Modern Touch Grid for WhatsApp, Telegram, GitHub, LinkedIn, Messenger */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {channels.map((channel) => {
            const Icon = channel.icon;
            return (
              <a
                key={channel.id}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-4 min-h-[76px] rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 active:scale-[0.98] transition-all flex items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-all ${channel.bgAccent} ${channel.accentColor}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-display font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {channel.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {channel.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                  <span className="hidden xs:inline text-[11px] font-medium text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300">
                    {channel.cta}
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-slate-200 dark:group-hover:bg-white/10 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
