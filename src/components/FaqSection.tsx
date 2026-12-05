import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'stack',
    question: 'What core technologies power ShanLab web platforms and apps?',
    answer:
      'Every project is engineered with TypeScript and React or Next.js, paired with Tailwind CSS for precision layouts, Firebase (Firestore, Auth, Hosting) for real-time persistence, and Vercel or Cloudflare Pages for global edge delivery.',
  },
  {
    id: 'apps',
    question: 'How can I download and use the mobile applications listed here?',
    answer:
      'Each entry in the App List includes a direct Download App button—such as the signed Android APK release for MyToolBD (v1.2.0) and the instant mobile web/PWA experience for DeenAlo—plus an App Info link for release notes.',
  },
  {
    id: 'graphics',
    question: 'What graphic and brand identity services does ShanLab create?',
    answer:
      'Alongside software engineering, ShanLab designs bespoke brand marks, geometric logos, typography systems, packaging dielines, social media launch kits, and Swiss-grid editorial posters.',
  },
  {
    id: 'live-projects',
    question: 'Are the websites in the Web List live production deployments?',
    answer:
      'Yes. MyToolBD, DeenAlo, MBazar, DrSylhet, and SNUnite are active production web portals built end-to-end—covering UI/UX direction, frontend architecture, and live hosting.',
  },
  {
    id: 'collaborate',
    question: 'How can we collaborate on a custom website, app, or brand system?',
    answer:
      'Use any channel in the Contact Bento grid below—send an email directly (with one-click copy), message on WhatsApp or Telegram for quick discussions, or connect via GitHub and LinkedIn.',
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
          <p className="text-xs font-mono text-violet-600 dark:text-violet-400">
            Questions &amp; Answers
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Frequently asked about ShanLab
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Details on our engineering stack, app downloads, design process, and ways to collaborate.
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
                    ? 'bg-white/95 dark:bg-white/[0.06] border-violet-300 dark:border-violet-500/40 shadow-sm'
                    : 'bg-white/75 dark:bg-white/[0.03] border-slate-200/90 dark:border-white/10 hover:border-violet-300/80 dark:hover:border-white/20'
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
                      isOpen ? 'rotate-180 text-violet-600 dark:text-violet-400' : ''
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
