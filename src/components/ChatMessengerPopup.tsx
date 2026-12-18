import { Mail, MessageCircle, Send } from 'lucide-react';
import { StudioProfile, sanitizeExternalUrl } from '../types/portfolio';

interface ChatMessengerPopupProps {
  profile: StudioProfile;
}

export function ChatMessengerPopup({ profile }: ChatMessengerPopupProps) {
  const whatsappHref =
    sanitizeExternalUrl(profile.whatsappUrl || '') || 'https://wa.me/8801812701385';
  const telegramHref =
    sanitizeExternalUrl(profile.telegramUrl || '') || 'https://t.me/shanzfy';
  const email = profile.contactEmail || 'shandesignerbd@gmail.com';

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)]">
      <div className="flex items-center gap-3 px-4 py-1.5 min-h-[46px] rounded-2xl bg-white/92 dark:bg-[#0D2127]/92 backdrop-blur-xl border border-emerald-900/15 dark:border-[#244E54] shadow-xl shadow-black/25">
        <span className="text-xs font-display font-semibold text-slate-800 dark:text-[#E5F9F2] whitespace-nowrap">
          Connect with {profile.studioName}
        </span>

        <span className="h-4 w-px bg-emerald-900/15 dark:bg-[#2A585E] shrink-0" aria-hidden="true" />

        <div className="flex items-center gap-1 shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Connect on WhatsApp"
            title="WhatsApp"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#16A34A] dark:text-[#25D366] hover:bg-emerald-500/15 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Connect on Telegram"
            title="Telegram"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#0284C7] dark:text-[#38BDF8] hover:bg-sky-500/15 transition-colors"
          >
            <Send className="w-4 h-4" />
          </a>
          <a
            href={`mailto:${email}`}
            aria-label="Send email"
            title="Email"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-[#CDEAE4] hover:bg-emerald-500/15 transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
