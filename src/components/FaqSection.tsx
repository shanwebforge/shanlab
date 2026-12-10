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
    question: 'What is ShanLab?',
    answer:
      'ShanLab is a showcase and release directory for our live web platforms, downloadable Android APK applications, and brand design projects. Everything is organized into Web, Apps, and Design sections so you can launch websites, inspect app specs, or download APKs quickly.',
  },
  {
    id: 'web-platforms',
    question: 'Which live web platforms are featured in the Web section?',
    answer:
      'The Web section features live production platforms including MyToolBD, DeenAlo, GoApk, BaniBox, MBazar, DrSylhet, and SNUnite. Each card lets you open the live site directly or view project details.',
  },
  {
    id: 'apps-and-apks',
    question: 'How do I view app details and download Android APKs?',
    answer:
      'In the Apps section, click any app card (such as MyToolBD, DeenAlo, Bangla TV, or MyShamshernagar) to open its full detail view with version info, changelog, package specs, and installation steps—or use the Download APK and Releases buttons directly on the card.',
  },
  {
    id: 'design-work',
    question: 'What is included in the Design & Brand Identity section?',
    answer:
      'The Design section presents visual identity systems, print posters, and custom brand assets. Click any project card to view high-resolution previews and project notes.',
  },
  {
    id: 'support-contact',
    question: 'How can I reach out for app support or collaboration?',
    answer:
      'Use the floating chat button in the bottom-right corner or visit the Contact section below to connect directly via WhatsApp, Telegram, Facebook Messenger, GitHub, LinkedIn, or email.',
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
      className="relative border-t border-slate-200/80 dark:border-white/10 py-14 sm:py-20 lg:py-24"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-7 sm:space-y-10">
        <div className="space-y-2 text-center max-w-2xl mx-auto">
          <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
            Questions &amp; Answers
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Frequently asked about ShanLab
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Answers about our live web platforms, Android APK releases, design showcase, and contact channels.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border backdrop-blur-md transition-colors duration-200 ${
                  isOpen
                    ? 'bg-white/95 dark:bg-white/[0.06] border-indigo-300 dark:border-indigo-500/40 shadow-sm'
                    : 'bg-white/75 dark:bg-white/[0.03] border-slate-200/90 dark:border-white/10 hover:border-indigo-300/80 dark:hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  id={`faq-btn-${item.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggle(item.id)}
                  className="w-full px-4 py-4 sm:px-6 sm:py-5 min-h-[52px] flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-display font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${item.id}`}
                    className="px-4 pb-4 sm:px-6 sm:pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-white/5 pt-3 sm:pt-3.5"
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
