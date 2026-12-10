import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { StudioProfile, sanitizeExternalUrl } from '../types/portfolio';

interface ChatMessengerPopupProps {
  profile: StudioProfile;
}

export function ChatMessengerPopup({ profile }: ChatMessengerPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'quick' | 'channels'>('quick');
  const [customMsg, setCustomMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const messengerHref =
    sanitizeExternalUrl(profile.messengerUrl || '') || 'https://m.me/shanzfy';
  const whatsappHref =
    sanitizeExternalUrl(profile.whatsappUrl || '') || 'https://wa.me/';
  const telegramHref =
    sanitizeExternalUrl(profile.telegramUrl || '') || 'https://t.me/';
  const email = profile.contactEmail || 'shandesignerbd@gmail.com';

  const quickPrompts = [
    {
      label: '📱 APK Download Help',
      text: 'Hi ShanLab, I need help downloading or installing one of your Android APKs.',
    },
    {
      label: '🌐 Web Platform Feedback',
      text: 'Hi ShanLab, I checked out your live web platforms (MyToolBD / DeenAlo / GoApk / BaniBox / MBazar) and want to share feedback.',
    },
    {
      label: '💼 New Project / Work',
      text: 'Hi ShanLab, I have a web/mobile app or design project and would like to collaborate with you.',
    },
    {
      label: '👋 Just Saying Hello',
      text: 'Hi ShanLab, wanted to connect regarding your apps and web platforms.',
    },
  ];

  const handleSelectPrompt = (text: string) => {
    setCustomMsg(text);
  };

  const handleSendViaWhatsApp = () => {
    const text = customMsg.trim() || 'Hello ShanLab!';
    const base = whatsappHref.includes('wa.me') ? whatsappHref : 'https://wa.me/';
    const url = `${base}${base.includes('?') ? '&' : '?'}text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSendViaMessenger = () => {
    window.open(messengerHref, '_blank', 'noopener,noreferrer');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <>
      {/* Floating Trigger Button in Footer / Bottom Right */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2">
        {!isOpen && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-medium shadow-lg backdrop-blur-md border border-white/10 dark:border-slate-300 animate-in fade-in slide-in-from-right-4 duration-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 dark:bg-emerald-600 animate-pulse" />
            <span>Chat with ShanLab</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Close chat popup' : 'Open Messenger chat popup'}
          aria-expanded={isOpen}
          className="relative min-h-[48px] min-w-[48px] w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/30 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer border-2 border-white/20 dark:border-white/30"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              {/* Facebook Messenger style chat icon */}
              <MessageCircle className="w-6 h-6" />
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white dark:border-[#07080D]" />
            </>
          )}
        </button>
      </div>

      {/* Chat Popup Box */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="ShanLab Messenger Chat"
          className="fixed bottom-20 right-4 left-4 sm:left-auto sm:right-6 sm:w-[380px] max-h-[85vh] z-40 bg-white/95 dark:bg-[#0D101A]/95 backdrop-blur-2xl rounded-2xl border border-slate-200/90 dark:border-white/15 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        >
          {/* Header */}
          <div className="p-4 bg-indigo-600 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-sm font-bold">
                SL
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-indigo-700" />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-tight leading-tight">
                  ShanLab Messenger
                </h3>
                <p className="text-[11px] text-indigo-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                  <span>Online · Quick replies</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close chat"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Selector */}
          <div className="px-4 pt-3 pb-2 flex items-center gap-1 border-b border-slate-100 dark:border-white/5 bg-slate-50/60 dark:bg-white/[0.02]">
            <button
              type="button"
              onClick={() => setActiveTab('quick')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer text-center ${
                activeTab === 'quick'
                  ? 'bg-white dark:bg-white/10 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Quick Help
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('channels')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer text-center ${
                activeTab === 'channels'
                  ? 'bg-white dark:bg-white/10 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Channels
            </button>
          </div>

          {/* Content Body */}
          <div className="p-4 overflow-y-auto space-y-4 max-h-[55vh]">
            {activeTab === 'quick' ? (
              <>
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Welcome to ShanLab! Select a common topic or type a message below:
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {quickPrompts.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => handleSelectPrompt(p.text)}
                        className="w-full text-left p-2.5 rounded-xl text-xs bg-slate-50 dark:bg-white/[0.04] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 hover:border-indigo-300 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="font-medium truncate">{p.label}</span>
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom message box */}
                <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-white/5">
                  <label className="block text-xs font-mono text-slate-500 dark:text-slate-400">
                    Your Message
                  </label>
                  <textarea
                    rows={2}
                    value={customMsg}
                    onChange={(e) => setCustomMsg(e.target.value)}
                    placeholder="Type your question or message here..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#07080D] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleSendViaMessenger}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-xl bg-[#0084FF] text-white hover:bg-[#0074E0] transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Messenger</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSendViaWhatsApp}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Connect through your preferred direct messenger or social app:
                </p>

                {/* Messenger Tile */}
                <a
                  href={messengerHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-[#0084FF]/10 dark:bg-[#0084FF]/15 border border-[#0084FF]/30 hover:border-[#0084FF] transition-colors flex items-center justify-between text-xs text-slate-900 dark:text-slate-100 font-medium"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#0084FF] text-white flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Facebook Messenger
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Direct messenger chat
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#0084FF]" />
                </a>

                {/* WhatsApp Tile */}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 hover:border-emerald-500 transition-colors flex items-center justify-between text-xs text-slate-900 dark:text-slate-100 font-medium"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">WhatsApp</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Instant chat &amp; calls
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </a>

                {/* Telegram Tile */}
                <a
                  href={telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-sky-500/10 dark:bg-sky-500/15 border border-sky-500/30 hover:border-sky-500 transition-colors flex items-center justify-between text-xs text-slate-900 dark:text-slate-100 font-medium"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-sky-500 text-white flex items-center justify-center">
                      <Send className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">Telegram</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Fast messaging
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-sky-500" />
                </a>

                {/* Email Box */}
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center shrink-0">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white">Direct Email</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 cursor-pointer shrink-0"
                    title="Copy Email"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="p-3 text-[11px] font-mono text-center text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/[0.02] border-t border-slate-100 dark:border-white/5">
            ShanLab · Sylhet, Moulvibazar · Typically replies within minutes
          </div>
        </div>
      )}
    </>
  );
}
