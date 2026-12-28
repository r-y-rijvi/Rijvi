export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  event: string;
  year: string;
  category: 'Robotics' | 'AIoT' | 'Web & AI' | 'Smart Systems';
  summary: string;
  overview: string;
  highlights: string[];
  stack: string[];
  liveUrl?: string;
  modelTab?: 'lfr' | 'city';
  coverImage: string;
  coverPosition?: string;
  gallery: { src: string; caption: string; position?: string }[];
}

export interface PhotoItem {
  id: string;
  title: string;
  meta: string;
  category: string;
  date: string;
  story: string;
  src: string;
}

export interface MilestoneItem {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  align: 'left' | 'right';
}

export interface CompetitionCardData {
  id: string;
  eyebrow: string;
  title: string;
  headline: string;
  subline: string;
  meta: string;
  footerLeft: string;
  footerRight: string;
  bg: string;
  accent: string;
  text: string;
  subText: string;
}

export const PROFILE = {
  fullName: 'Ragiv Yesar Rijvi',
  shortName: 'RIJVI',
  location: 'Rajbari, Dhaka, Bangladesh',
  email: 'rijvi5060@gmail.com',
  phoneDisplay: '+880 1730-510660',
  phoneRaw: '8801730510660',
  whatsappUrl:
    'https://api.whatsapp.com/send/?phone=8801730510660&text=Hi%20Rijvi%2C%20I%20saw%20your%20portfolio%20and%20would%20love%20to%20connect.',
  linkedinUrl: 'https://www.linkedin.com/in/ragiv-yesar-rijvi-57a107442',
  codechefUrl: 'https://www.codechef.com/users/rijvi5060',
  githubUrl: 'https://github.com/r-y-rijvi',
  instagramUrl: 'https://www.instagram.com/tyrannosaurus_____rex/?__pwa=1',
  roles: ['3D WEB DEVELOPER', 'PROBLEM SOLVER', 'ROBOTICS & IOT BUILDER'],
  university: 'Daffodil International University',
  degree: 'BSc in Computer Science & Engineering (Ongoing)',
  heroBio:
    'I create digital experiences and hardware systems that aren’t just seen—they’re felt. Robotics, AIoT, and interactive 3D web built with intention.',
  codechefHandle: 'rijvi5060',
  codechefTier: '2★ Coder',
  codechefPeak: 1513,
  codechefCurrent: 1470,
  codechefSolved: 35,
  codechefContests: 6,
};

export const STATS = [
  {
    value: '1513',
    label: 'Peak CodeChef Rating',
    detail: '2★ Coder sharpening algorithmic clarity under pressure.',
  },
  {
    value: '12th',
    label: 'Take-Off Preliminary',
    detail: 'Each problem pushed beyond the obvious.',
  },
  {
    value: '05',
    label: 'Signature Builds',
    detail: 'Learning fast. Moving faster across robotics, AIoT, and 3D web.',
  },
];

/**
 * Exact two-stage Capabilities sequence requested by user from rec_143029:
 * 1) LEGACY -> 3D Web Developer, Problem Solver, Robotics & IoT Builder
 * 2) 3D WEB -> Frontend Engineering, Three.js / WebGL, GSAP Animation, Performance Optimization
 */
export const CAPABILITIES = [
  {
    id: 'legacy',
    scriptTitle: 'LEGACY',
    label: 'Core Identity',
    tagline:
      'Design attracts attention. Engineering brings it to life. I combine robotics, algorithms, and 3D web craft into systems built to endure.',
    skills: [
      '3D Web Developer',
      'Problem Solver',
      'Robotics & IoT Builder',
    ],
    image: '/assets/lfr-studio.webp',
  },
  {
    id: 'web-3d',
    scriptTitle: '3D WEB',
    label: 'Interactive Engineering',
    tagline: 'High-frame-rate WebGL rigs, scroll choreography, and responsive web architecture.',
    skills: [
      'Frontend Engineering',
      'Three.js / WebGL',
      'GSAP Animation',
      'Performance Optimization',
    ],
    image: '/assets/solar-smart-city-dark.webp',
  },
];

/**
 * Exact album-flip showcase order requested from rec_140838:
 * 01: LFR (circuitসৈনিক)
 * 02: Automated Solar Smart City
 * 03: Plastic Detection Smart Water City (EcoSentinel)
 * 04: FruitAnatomy 3D Website (Hyperion)
 * 05: Tender Package Builder
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: 'circuit-sainik',
    index: '01',
    title: 'CIRCUITসৈনিক',
    subtitle: 'Line-Following Robot (LFR)',
    event: '6th International Robo Tech Olympiad 2026',
    year: '2026',
    category: 'Robotics',
    summary:
      'Custom autonomous line-following robot with a curved 16-channel multiplexed IR array, triple HC-SR04 ultrasonics, motor drivers, and LiPo power.',
    overview:
      'Shown at the 6th International Robo Tech Olympiad 2026, circuitসৈনিক pairs a wide curved dark-blue IR sensor PCB routed through a 16-channel multiplexer with three directional HC-SR04 ultrasonic sensors for obstacle sensing and agile high-speed track recovery.',
    highlights: [
      'Curved front IR sensor array integrated with a 16-channel multiplexer chip',
      'Three HC-SR04 ultrasonic modules delivering front and side spatial detection',
      'Dual-deck perfboard chassis with L298N heatsinks, copper-coil buck converter & LiPo 3S pack',
      'Interactive live animated 3D WebGL rig modeled directly from your real robot photos',
    ],
    stack: ['Robotics', '16-Ch IR MUX', 'HC-SR04 ×3', 'L298N Drivers', 'LiPo Power'],
    modelTab: 'lfr',
    coverImage: '/assets/lfr-studio.webp',
    coverPosition: 'center center',
    gallery: [
      {
        src: '/assets/lfr-studio.webp',
        caption: 'Editorial studio visualization of circuitসৈনিক hardware rig',
        position: 'center center',
      },
      {
        src: '/assets/robot-front.webp',
        caption: 'Front build view with active curved IR sensor array and ultrasonics',
        position: 'center 55%',
      },
      {
        src: '/assets/robot-side.webp',
        caption: 'Side build view showing buck converter, motor drivers & LiPo battery',
        position: 'center 55%',
      },
    ],
  },
  {
    id: 'solar-smart-city',
    index: '02',
    title: 'SOLAR SMART CITY',
    subtitle: 'Automated Renewable Urban Grid',
    event: 'Automated Smart City Prototype',
    year: '2026',
    category: 'Smart Systems',
    summary:
      'Solar-powered smart city prototype featuring automated street systems, wind turbines, animated water canal flow, and electric shuttle loops.',
    overview:
      'Designed around clean renewable energy capture and circuit automation, Solar Smart City demonstrates how solar roof grids, wind turbines, and automated civic lighting power a resilient connected city.',
    highlights: [
      'Full interactive procedural Three.js 3D city model with solar roofs & lit towers',
      'Rotating 3-blade wind turbines, shimmering canal waves & autonomous shuttle transit',
      'Toggle real-time lighting between Crimson Night and Steel Dusk architectural modes',
    ],
    stack: ['Solar Power', 'Three.js 3D', 'Circuit Automation', 'Smart Infrastructure'],
    modelTab: 'city',
    coverImage: '/assets/solar-smart-city-dark.webp',
    coverPosition: 'center center',
    gallery: [
      {
        src: '/assets/solar-smart-city-dark.webp',
        caption: 'Dark studio concept of Automated Solar Smart City',
        position: 'center center',
      },
    ],
  },
  {
    id: 'ecosentinel',
    index: '03',
    title: 'ECOSENTINEL',
    subtitle: 'Plastic Detection Smart Water City',
    event: 'DIU Sustainable Project Competition 2026',
    year: '2026—',
    category: 'AIoT',
    summary:
      'Team-built AIoT smart water & wetland guardian engineered to monitor water turbidity and detect plastic contamination across urban waterways.',
    overview:
      'Presented at the DIU Sustainable Project Competition 2026, EcoSentinel integrates connected sensing probes inside a full smart wetland-to-city diorama to detect turbidity changes and plastic waste pollution early.',
    highlights: [
      'Team sustainability prototype built for real-time water turbidity & plastic detection',
      'Tabletop urban-wetland model combining water basin, wind turbines & microcontroller node',
      'Exhibited live at the DIU Sustainable Project Competition 2026',
    ],
    stack: ['AIoT', 'Plastic Detection', 'Water Sensing', 'Smart City'],
    coverImage: '/assets/ecosentinel-studio.webp',
    coverPosition: 'center center',
    gallery: [
      {
        src: '/assets/ecosentinel-studio.webp',
        caption: 'Dark exhibition diorama visualization of EcoSentinel',
        position: 'center center',
      },
      {
        src: '/assets/ecosentinel-model.webp',
        caption: 'Original physical wetland model presented at DIU Sustainable Project Competition',
        position: 'center 50%',
      },
    ],
  },
  {
    id: 'hyperion',
    index: '04',
    title: 'FRUITANATOMY 3D',
    subtitle: 'Hyperion · AI Nutrition Explorer',
    event: 'AI Builder Congress',
    year: '2026',
    category: 'Web & AI',
    summary:
      'Slice open eight fruits layer by layer in interactive 3D, with USDA FoodData Central nutrients, evidence-graded food pairings, and an AI copilot.',
    overview:
      'Built for the AI Builder Congress, Hyperion: FruitAnatomy 3D transforms nutrition science into a tactile interactive web lab—letting users dissect eight fruit specimens layer by layer and explore grounded nutrient profiles.',
    highlights: [
      'Layer-by-layer interactive 3D slicing across eight detailed fruit models',
      'Nutrient metrics powered by USDA FoodData Central with citations',
      'Evidence-graded food pairing engine and conversational AI copilot',
    ],
    stack: ['3D Web', 'AI Copilot', 'USDA FoodData', 'Interactive UI', 'Vercel'],
    liveUrl: 'https://hyperion-fruit-and-nutrition.vercel.app',
    coverImage: '/assets/project-hyperion.webp',
    coverPosition: 'center top',
    gallery: [
      {
        src: '/assets/project-hyperion.webp',
        caption: 'Live interface of Hyperion: FruitAnatomy 3D',
        position: 'center top',
      },
    ],
  },
  {
    id: 'tender-builder',
    index: '05',
    title: 'TENDER BUILDER',
    subtitle: 'Browser-Native PDF Package Engine',
    event: 'AI Dev Fest · Vibe Coding',
    year: '2026',
    category: 'Web & AI',
    summary:
      'Turns scattered PDF files into one verified, correctly ordered tender submission package right in the browser—in English and Bangla.',
    overview:
      'Built for AI Dev Fest (Vibe Coding), Tender Package Builder removes manual submission errors by validating, sequencing, and merging multi-PDF tender packages completely client-side with bilingual English and Bangla workflows.',
    highlights: [
      '100% browser-side PDF checking, ordering, and package assembly workflow',
      'Complete bilingual interface supporting English and Bangla',
      'Zero-install web utility deployed publicly on Vercel',
    ],
    stack: ['Browser PDF', 'Bilingual EN/BN', 'Workflow UX', 'Vercel'],
    liveUrl: 'https://friendly-web-floater.vercel.app',
    coverImage: '/assets/project-tender.webp',
    coverPosition: 'center top',
    gallery: [
      {
        src: '/assets/project-tender.webp',
        caption: 'Live interface of Tender Package Builder',
        position: 'center top',
      },
    ],
  },
];

/**
 * Exact 4 alternating steps beside the standing silhouette in the red volumetric spotlight
 * matching rec_140838 10.4s–16.1s!
 */
export const MILESTONES: MilestoneItem[] = [
  {
    step: '01',
    title: 'Discovery',
    subtitle: 'C · C++ · DSA · Circuits',
    description:
      'Every strong build begins by understanding the problem constraints, hardware limits, and core algorithms to unlock a foundation that is clear and dependable.',
    align: 'left',
  },
  {
    step: '02',
    title: 'Creative Direction',
    subtitle: 'IoT · Robotics · Architecture',
    description:
      'Ideas take shape through sensor schematics, 3D spatial layouts, and competitive programming discipline—turning rough concepts into intentional systems.',
    align: 'right',
  },
  {
    step: '03',
    title: 'Digital Craftsmanship',
    subtitle: 'Three.js · GSAP · Python · HTML',
    description:
      'With strategy and engineering aligned, prototypes become live experiences—from multiplexed IR line-followers to interactive 3D web apps and AI copilots.',
    align: 'left',
  },
  {
    step: '04',
    title: 'Launch & Evolution',
    subtitle: 'AI · Machine Learning · Game Dev',
    description:
      'Shipping is only the beginning—iterating after every Robo Tech Olympiad, CodeChef contest, and AI hackathon toward intelligent real-time worlds.',
    align: 'right',
  },
];

/**
 * The 6 strongest REAL photographs taken by Ragiv Yesar Rijvi (from PDF page 4).
 * Additional 3 real photos remain browsable inside the fullscreen modal gallery!
 */
export const PHOTO_JOURNAL: PhotoItem[] = [
  {
    id: 'sunbeams',
    title: 'Stormlight & Rays',
    meta: 'Real Shot · Sky Study',
    category: 'ATMOSPHERE',
    date: 'Dhaka, Bangladesh',
    story:
      'Real crepuscular shafts piercing heavy twilight cloud cover—high natural contrast right as afternoon light turns deep indigo.',
    src: '/assets/photo-sunbeams.webp',
  },
  {
    id: 'fullmoon',
    title: 'Full Lunar Surface',
    meta: 'Real Shot · Telephoto',
    category: 'CELESTIAL',
    date: 'Night Sky',
    story:
      'Crisp full-disc exposure isolated against pure black night sky, revealing lunar maria texture and bright rim detail.',
    src: '/assets/photo-fullmoon.webp',
  },
  {
    id: 'lantern',
    title: 'Evening Lantern & Canopy',
    meta: 'Real Shot · Low Light',
    category: 'NIGHTLIGHT',
    date: 'Dhaka, Bangladesh',
    story:
      'Warm woven lantern light contrasting against cool blue-lit branches and fairy-light bokeh after dusk.',
    src: '/assets/photo-lantern.webp',
  },
  {
    id: 'crescent',
    title: 'Crescent Relief',
    meta: 'Real Shot · Lunar Phase',
    category: 'CELESTIAL',
    date: 'Night Sky',
    story:
      'Razor-sharp terminator shadows along the lunar crescent carved across pitch-dark negative space.',
    src: '/assets/photo-crescent.webp',
  },
  {
    id: 'sunset',
    title: 'Horizon Over Dhaka',
    meta: 'Real Shot · Wide Frame',
    category: 'HORIZON',
    date: 'Dhaka, Bangladesh',
    story:
      'Golden sunset bleeding across the city skyline before night takes over the horizon.',
    src: '/assets/photo-sunset.webp',
  },
  {
    id: 'nightlantern',
    title: 'Bokeh & Night Glow',
    meta: 'Real Shot · Vertical Study',
    category: 'NIGHTLIGHT',
    date: 'Dhaka, Bangladesh',
    story:
      'A hanging lantern surrounded by soft tangled light strands emerging out of deep evening shadow.',
    src: '/assets/photo-nightlantern.webp',
  },
  {
    id: 'daymoon',
    title: 'Daylight Moon',
    meta: 'Real Shot · Minimal',
    category: 'CELESTIAL',
    date: 'Dhaka, Bangladesh',
    story: 'Pale moon suspended calmly inside soft afternoon cloud strata.',
    src: '/assets/photo-daymoon.webp',
  },
  {
    id: 'quartermoon',
    title: 'Half-Lit Geometry',
    meta: 'Real Shot · Telephoto',
    category: 'CELESTIAL',
    date: 'Night Sky',
    story: 'Clean half-moon geometry floating in obsidian negative space.',
    src: '/assets/photo-quartermoon.webp',
  },
  {
    id: 'twilight',
    title: 'Twilight Clouds',
    meta: 'Real Shot · Dusk',
    category: 'HORIZON',
    date: 'Dhaka, Bangladesh',
    story: 'Evening cloud clusters drifting above dark tree silhouettes.',
    src: '/assets/photo-twilight.webp',
  },
];

/**
 * 3D floating competition & CodeChef 2★ cards replacing meermohsin.me's Awwwards cards
 * inside the split-curtain 3D terrain showcase (rec_140944).
 */
export const COMPETITION_CARDS: CompetitionCardData[] = [
  {
    id: 'codechef',
    eyebrow: 'COMPETITIVE PROGRAMMING',
    title: 'CodeChef 2★',
    headline: 'Peak 1513.',
    subline: 'Handle: rijvi5060',
    meta: 'Rating 1470 · 35 Problems Solved · 6 Contests (Dec 2026)',
    footerLeft: 'RAGIV YESAR RIJVI',
    footerRight: '★ ★',
    bg: '#e63946',
    accent: '#ffffff',
    text: '#ffffff',
    subText: 'rgba(255,255,255,0.88)',
  },
  {
    id: 'rto',
    eyebrow: 'ROBOTICS ARENA · 2026',
    title: '6th Intl. Robo Tech',
    headline: 'Olympiad.',
    subline: 'circuitসৈনিক (LFR)',
    meta: '16-Ch IR MUX Array · 3× HC-SR04 Ultrasonic · LiPo Power',
    footerLeft: 'OFFICIAL SHOWCASE',
    footerRight: '2026',
    bg: '#dce9ec',
    accent: '#0b0b0d',
    text: '#0b0b0d',
    subText: 'rgba(11,11,13,0.7)',
  },
  {
    id: 'takeoff',
    eyebrow: 'PROGRAMMING CONTEST',
    title: 'Take-Off Prelim.',
    headline: '12th Place.',
    subline: 'Competitive C / C++',
    meta: 'Top-ranked performance under timed algorithmic pressure',
    footerLeft: 'ALGORITHMS & DSA',
    footerRight: '#12',
    bg: '#6d28d9',
    accent: '#ffffff',
    text: '#ffffff',
    subText: 'rgba(255,255,255,0.86)',
  },
  {
    id: 'ecosentinel',
    eyebrow: 'DIU SUSTAINABLE · 2026',
    title: 'EcoSentinel',
    headline: 'Water AIoT.',
    subline: 'Plastic & Turbidity',
    meta: 'Team project presented at DIU Sustainable Project Competition',
    footerLeft: 'TEAM BUILD',
    footerRight: '2026',
    bg: '#0f172a',
    accent: '#ef4444',
    text: '#f8fafc',
    subText: 'rgba(248,250,252,0.75)',
  },
  {
    id: 'ai-fests',
    eyebrow: 'AI HACKATHONS · 2026',
    title: 'AI Builder & Fest',
    headline: 'Live Builds.',
    subline: 'Hyperion · Tender',
    meta: 'AI Builder Congress & AI Dev Fest (Vibe Coding)',
    footerLeft: 'WEB & AI',
    footerRight: 'LIVE',
    bg: '#7f1d1d',
    accent: '#f8fafc',
    text: '#ffffff',
    subText: 'rgba(255,255,255,0.82)',
  },
];

export const COURSES = [
  { name: 'Phitron CSE Fundamentals', status: 'Ongoing' },
  { name: 'Competitive Programming XPSC', status: 'Ongoing' },
  { name: 'Applied Data Science: AI & Machine Learning', status: 'Completed' },
];

export const COMMUNITIES = [
  'Computer Programming Contest (CPC)',
  'Data Science Club',
  'Chess Club',
  'Mobile Legends Esports (MPL / MRO)',
];
