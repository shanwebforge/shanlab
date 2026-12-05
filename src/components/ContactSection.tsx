import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase';
import { StudioProfile, sanitizeExternalUrl } from '../types/portfolio';

interface ContactSectionProps {
  profile: StudioProfile;
  showAdminControl?: boolean;
  onOpenAdmin?: () => void;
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

  const channels = [
    {
      label: 'WhatsApp',
      subtitle: 'Direct chat & quick call',
      url: sanitizeExternalUrl(profile.whatsappUrl),
      icon: MessageCircle,
    },
    {
      label: 'Telegram',
      subtitle: 'Instant messaging',
      url: sanitizeExternalUrl(profile.telegramUrl),
      icon: Send,
    },
    {
      label: 'GitHub',
      subtitle: 'Code & open source',
      url: sanitizeExternalUrl(profile.githubUrl),
      icon: Github,
    },
    {
      label: 'LinkedIn',
      subtitle: 'Professional profile',
      url: sanitizeExternalUrl(profile.linkedinUrl),
      icon: Linkedin,
    },
  ].filter((c) => Boolean(c.url));

  const extraLinks = [
    { label: 'Behance', url: sanitizeExternalUrl(profile.behanceUrl) },
    { label: 'Dribbble', url: sanitizeExternalUrl(profile.dribbbleUrl) },
  ].filter((c) => Boolean(c.url));

  return (
    <section
      id="contact"
      className="relative border-t border-slate-200/80 dark:border-white/10 py-14 sm:py-20 lg:py-24"
    >
      {/* Copy toast notification */}
      {copiedEmail && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium shadow-xl border border-white/10 dark:border-slate-200"
        >
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>Email copied to clipboard</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-7 sm:space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-mono text-violet-600 dark:text-violet-400">
              {profile.location} · {profile.availabilityLabel}
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
              Connect with {profile.studioName}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Reach out directly through email or your preferred messaging and developer channel.
            </p>
          </div>

          {(extraLinks.length > 0 || (showAdminControl && onOpenAdmin)) && (
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              {extraLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 py-1 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ))}
              {showAdminControl && onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="py-1 text-sm font-medium text-violet-600 dark:text-violet-400 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  AI Studio Manager
                </button>
              )}
            </div>
          )}
        </div>

        {/* Compact Bento Contact Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {/* Featured Email Bento Tile */}
          <div className="md:col-span-2 lg:col-span-2 p-4 sm:p-6 rounded-2xl bg-white/85 dark:bg-white/[0.04] backdrop-blur-md border border-slate-200/90 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200/70 dark:border-violet-400/25 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Direct Email
                </p>
                <a
                  href={`mailto:${displayEmail}`}
                  className="block text-sm sm:text-lg font-display font-semibold text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-400 transition-colors break-words"
                >
                  {displayEmail}
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 text-xs font-medium rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
              <a
                href={`mailto:${displayEmail}`}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 text-xs font-medium rounded-lg bg-violet-600 text-white hover:bg-violet-500 transition-colors whitespace-nowrap"
              >
                <span>Send Mail</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Channel Cards */}
          {channels.map((channel) => {
            const Icon = channel.icon;
            return (
              <a
                key={channel.label}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-4 sm:p-6 min-h-[72px] rounded-2xl bg-white/85 dark:bg-white/[0.04] backdrop-blur-md border border-slate-200/90 dark:border-white/10 hover:border-violet-400 dark:hover:border-violet-400/50 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 group-hover:bg-violet-600 group-hover:text-white group-hover:border-violet-600 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-display font-semibold text-slate-900 dark:text-white">
                      {channel.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                      {channel.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors shrink-0" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
