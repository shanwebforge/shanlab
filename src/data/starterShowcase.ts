import { PortfolioWork, StudioProfile } from '../types/portfolio';

export const HERO_STUDIO_IMAGE = '/src/assets/images/hero_shanlab_studio_1796491678754.jpg';

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'MyToolBD Web Capture',
    path: '/src/assets/logos/mytoolbd_og.png',
  },
  {
    label: 'DeenAlo Web Preview',
    path: '/src/assets/images/ss_deenalo_web_1796492484146.jpg',
  },
  {
    label: 'MBazar Portal Preview',
    path: '/src/assets/images/ss_mbazar_web_1796492485767.jpg',
  },
  {
    label: 'DrSylhet Health Preview',
    path: '/src/assets/images/ss_drsylhet_web_1796492484160.jpg',
  },
  {
    label: 'SNUnite Web Preview',
    path: '/src/assets/images/ss_snunite_web_1796492485319.jpg',
  },
  {
    label: 'MyToolBD Mobile App',
    path: '/src/assets/images/ss_mytoolbd_app_1796492486164.jpg',
  },
  {
    label: 'DeenAlo Mobile App',
    path: '/src/assets/images/ss_deenalo_app_1796492484951.jpg',
  },
  {
    label: 'Brand Identity Suite',
    path: '/src/assets/images/work_graphics_brand_1796491679435.jpg',
  },
  {
    label: 'Exhibition Poster Print',
    path: '/src/assets/images/work_graphics_poster_1796491680529.jpg',
  },
  {
    label: 'Typographic Specimen (SVG)',
    path: '',
  },
] as const;

export const STUDIO_LOGO_PRESETS = [
  { label: 'MyToolBD Logo', path: '/src/assets/logos/mytoolbd_logo.png' },
  { label: 'DeenAlo Logo', path: '/src/assets/logos/deenalo_logo.svg' },
  { label: 'MBazar Logo', path: '/src/assets/logos/mbazar_logo.png' },
  { label: 'DrSylhet Logo', path: '/src/assets/logos/drsylhet_logo.svg' },
  { label: 'Monogram Initials (Auto)', path: '' },
] as const;

export const DEFAULT_STUDIO_PROFILE: StudioProfile = {
  studioName: 'ShanLab',
  headline: 'Modern web platforms, mobile apps, and graphic systems by ShanLab.',
  subheadline:
    'Explore shipped web portals, Android & mobile applications, and brand graphics built with TypeScript, React, and Firebase.',
  location: 'Sylhet & Dhaka, BD',
  availabilityLabel: 'Product Designer & Developer',
  contactEmail: 'shandesignerbd@gmail.com',
  whatsappUrl: 'https://wa.me/',
  telegramUrl: 'https://t.me/',
  githubUrl: 'https://github.com/shanzfy',
  linkedinUrl: 'https://www.linkedin.com/',
  behanceUrl: 'https://www.behance.net/',
  dribbbleUrl: 'https://dribbble.com/',
  messengerUrl: 'https://m.me/shanzfy',
  isPublic: true,
  ownerId: 'shanlab-default',
};

export const STARTER_SHOWCASE_WORKS: PortfolioWork[] = [
  {
    id: 'work-mytoolbd-web',
    title: 'MyToolBD — Online Utility Hub',
    category: 'web',
    summary:
      '130+ fast, privacy-first online utility tools, calculators, converters, and developer utilities built for web and Android.',
    description:
      'Designed and engineered MyToolBD (ToolEx) as an instant browser utility workshop featuring 130+ tools across calculators, image compressors, JSON formatters, and developer utilities with light and dark modes.',
    client: 'mytoolbd.vercel.app',
    year: '2026',
    liveUrl: 'https://mytoolbd.vercel.app',
    repoOrStoreUrl: 'https://github.com/shanzfy',
    imageUrl: '/src/assets/logos/mytoolbd_og.png',
    logoUrl: '/src/assets/logos/mytoolbd_logo.png',
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    featured: true,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
  {
    id: 'work-deenalo-web',
    title: 'DeenAlo — ইসলামিক জীবনসঙ্গী',
    category: 'web',
    summary:
      'নামাজের সময়সূচী, কিবলা কম্পাস, আল-কুরআন, সহীহ বুখারী, তাসবিহ, যাকাত ক্যালকুলেটর ও ইসলামিক লাইব্রেরি।',
    description:
      'A calm bilingual Bengali & Arabic Islamic companion web platform featuring real-time prayer schedules, interactive Qibla compass, Quran & Sahih Bukhari reader, Tasbih counter, and Zakat calculator hosted on Firebase.',
    client: 'deenalo.web.app',
    year: '2026',
    liveUrl: 'https://deenalo.web.app',
    repoOrStoreUrl: '',
    imageUrl: '/src/assets/images/ss_deenalo_web_1796492484146.jpg',
    logoUrl: '/src/assets/logos/deenalo_logo.svg',
    tools: ['React', 'TypeScript', 'Firebase Hosting', 'PWA'],
    featured: false,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
  {
    id: 'work-mbazar-web',
    title: 'MBazar · মৌলভীবাজার ই-সেবা',
    category: 'web',
    summary:
      'মৌলভীবাজার জেলার ৭টি উপজেলার জরুরি সেবা, স্বাস্থ্য, পরিবহন, ডিরেক্টরি ও স্থানীয় বিজ্ঞাপন এক ঠিকানায়।',
    description:
      'Regional civic and e-service web portal serving all 7 upazilas of Moulvibazar district with verified emergency contacts, healthcare listings, transport schedules, and community directories.',
    client: 'mbazar.pages.dev',
    year: '2026',
    liveUrl: 'https://mbazar.pages.dev',
    repoOrStoreUrl: '',
    imageUrl: '/src/assets/images/ss_mbazar_web_1796492485767.jpg',
    logoUrl: '/src/assets/logos/mbazar_logo.png',
    tools: ['React', 'TypeScript', 'Cloudflare Pages', 'Tailwind CSS'],
    featured: false,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
  {
    id: 'work-drsylhet-web',
    title: 'DrSylhet | Health & Care',
    category: 'web',
    summary:
      'Sylhet healthcare directory system connecting patients with local doctors, specialists, hospitals, and diagnostic care.',
    description:
      'Built a clean, fast-searching healthcare directory for Sylhet featuring specialist filtering, clinic listings, and mobile-friendly appointment guidance hosted on Firebase.',
    client: 'drsylhet.web.app',
    year: '2026',
    liveUrl: 'https://drsylhet.web.app',
    repoOrStoreUrl: '',
    imageUrl: '/src/assets/images/ss_drsylhet_web_1796492484160.jpg',
    logoUrl: '/src/assets/logos/drsylhet_logo.svg',
    tools: ['React', 'TypeScript', 'Firebase', 'Tailwind CSS'],
    featured: false,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
  {
    id: 'work-snunite-web',
    title: 'SNUnite — Community Web Hub',
    category: 'web',
    summary:
      'Unified community web platform built for fast directory discovery, announcements, and shared digital resources.',
    description:
      'Designed and deployed SNUnite on Cloudflare Pages as a lightweight, fast-loading community hub with responsive grid navigation and crisp typography.',
    client: 'snunite.pages.dev',
    year: '2026',
    liveUrl: 'https://snunite.pages.dev',
    repoOrStoreUrl: '',
    imageUrl: '/src/assets/images/ss_snunite_web_1796492485319.jpg',
    logoUrl: '',
    tools: ['React', 'TypeScript', 'Cloudflare Pages'],
    featured: false,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
  {
    id: 'work-mytoolbd-app',
    title: 'MyToolBD Android App',
    category: 'app',
    summary:
      'Android APK v1.2.0 bringing 130+ offline-ready calculators, converters, and developer tools directly to your phone.',
    description:
      'Mobile Android edition of MyToolBD built for rapid one-handed utility workflows, instant unit conversions, JSON/encoding tools, and offline accessibility.',
    client: 'Android APK · v1.2.0',
    year: '2026',
    liveUrl: 'https://github.com/shanzfy/mytoolbd/releases/download/v1.2.0/mytoolbd-release.apk',
    repoOrStoreUrl: 'https://mytoolbd.vercel.app/android-app',
    imageUrl: '/src/assets/images/ss_mytoolbd_app_1796492486164.jpg',
    logoUrl: '/src/assets/logos/mytoolbd_logo.png',
    tools: ['Android APK', 'TypeScript', 'React', 'Mobile UI'],
    featured: true,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
  {
    id: 'work-deenalo-app',
    title: 'DeenAlo Mobile App',
    category: 'app',
    summary:
      'Daily Islamic companion app featuring accurate prayer countdowns, Qibla compass dial, Quran, Hadith, and Zakat calculator.',
    description:
      'Built for daily mobile use with serene emerald and gold surfaces, clear Arabic & Bengali typography, offline-capable prayer times, and tactile Tasbih interactions.',
    client: 'Mobile App · PWA',
    year: '2026',
    liveUrl: 'https://deenalo.web.app',
    repoOrStoreUrl: 'https://deenalo.web.app',
    imageUrl: '/src/assets/images/ss_deenalo_app_1796492484951.jpg',
    logoUrl: '/src/assets/logos/deenalo_logo.svg',
    tools: ['Mobile App', 'PWA', 'Firebase', 'TypeScript'],
    featured: false,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
  {
    id: 'work-aurelia-graphics',
    title: 'Brand Identity & Print System',
    category: 'graphics',
    summary:
      'Cohesive brand identity suite spanning custom logos, embossed stationery, packaging design, and brand manuals.',
    description:
      'End-to-end graphic design direction combining bespoke geometric marks, refined typography systems, print-ready packaging dielines, and visual brand books.',
    client: 'ShanLab Graphics',
    year: '2026',
    liveUrl: 'https://www.behance.net',
    repoOrStoreUrl: 'https://dribbble.com',
    imageUrl: '/src/assets/images/work_graphics_brand_1796491679435.jpg',
    logoUrl: '',
    tools: ['Illustrator', 'Photoshop', 'Brand Identity', 'Print'],
    featured: false,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
  {
    id: 'work-poster-graphics',
    title: 'Editorial Poster & Logo Showcase',
    category: 'graphics',
    summary:
      'Modernist typographic posters, social media visual kits, and custom vector brand emblems.',
    description:
      'Graphic design collection exploring modular Swiss grid proportions, bold geometric balance, and high-contrast visual storytelling for digital and print campaigns.',
    client: 'ShanLab Graphics',
    year: '2025',
    liveUrl: 'https://www.behance.net',
    repoOrStoreUrl: '',
    imageUrl: '/src/assets/images/work_graphics_poster_1796491680529.jpg',
    logoUrl: '',
    tools: ['Swiss Grid', 'Vector Art', 'Figma', 'Typography'],
    featured: false,
    visibility: 'public',
    ownerId: 'shanlab-starter',
    isStarterSample: true,
  },
];
