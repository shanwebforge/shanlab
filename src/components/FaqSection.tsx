import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'about-shanlab',
    question: 'What is ShanLab Hub?',
    answer:
      'A single hub for live web apps, Android APKs synced directly from public GitHub releases, and brand design work.',
  },
  {
    id: 'direct-apk',
    question: 'How do direct APK downloads work?',
    answer:
      'Clicking Download APK starts downloading the latest release .apk file immediately without opening the GitHub webpage.',
  },
  {
    id: 'github-sync',
    question: 'Which repos auto-sync here?',
    answer:
      'SA Cloud (sacloud-apk), SA Launcher (sa-launcher-apk), DeenAlo (deenalo), MyToolBD (mytoolbd), and TelePlay (teleplay-apk) — always pulling the latest release tag, size, and SHA-256 checksum.',
  },
  {
    id: 'teleplay-status',
    question: 'Why does TelePlay show Pending?',
    answer:
      'github.com/shanzfy/teleplay-apk currently returns 404 (private or unpublished). Once public with an APK release, it activates automatically.',
  },
  {
    id: 'support-contact',
    question: 'How can I reach ShanLab?',
    answer:
      'Use the floating bottom Connect dock or the compact links below for WhatsApp, Telegram, Messenger, GitHub, LinkedIn, or email.',
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="relative border-t border-emerald-900/10 dark:border-[#1B3B40] py-8 sm:py-10"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            FAQ
          </h2>
          <span className="text-[11px] font-mono text-emerald-700 dark:text-[#7FB8B8]">
            Quick answers
          </span>
        </div>

        {/* Single compact hairline-divided accordion */}
        <div className="rounded-2xl border border-emerald-900/12 dark:border-[#1E444A]/80 bg-white/85 dark:bg-[#0B1E24]/75 backdrop-blur-md divide-y divide-emerald-900/10 dark:divide-[#1A3B40] overflow-hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  id={`faq-btn-${item.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggle(item.id)}
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 min-h-[44px] flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-emerald-50/50 dark:hover:bg-[#102930]/60 transition-colors"
                >
                  <span
                    className={`text-xs sm:text-[13px] font-display font-semibold leading-snug transition-colors ${
                      isOpen
                        ? 'text-emerald-700 dark:text-[#2EE6A6]'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? 'rotate-180 text-emerald-600 dark:text-[#2EE6A6]'
                        : 'text-slate-400 dark:text-[#709A9E]'
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${item.id}`}
                    className="px-3.5 pb-3 sm:px-4 sm:pb-3.5 text-xs text-slate-600 dark:text-[#A9CACA] leading-relaxed"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
