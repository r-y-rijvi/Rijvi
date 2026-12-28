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

export interface RecognitionItem {
  id: string;
  title: string;
  badge: string;
  project: string;
  year: string;
  type: 'Hardware' | 'AI & Web' | 'Algorithms';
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
  roles: ['CSE UNDERGRADUATE', 'WEB & IOT DEVELOPER', 'ROBOTICS BUILDER'],
  university: 'Daffodil International University',
  degree: 'BSc in Computer Science & Engineering (Ongoing)',
  heroBio:
    'I build systems that aren’t just functional—they’re engineered to be felt. Autonomous robotics, AIoT prototypes, and interactive web worlds forged in logic.',
  codechefHandle: 'rijvi5060',
  codechefTier: '2★ Coder',
  codechefPeak: 1513,
};

export const STATS = [
  {
    value: '1513',
    label: 'Peak CodeChef Rating',
    detail: 'Each contest sharper. Each problem pushed beyond the obvious.',
  },
  {
    value: '12th',
    label: 'Take-Off Preliminary',
    detail: 'Algorithmic precision under timed pressure among emerging CSE builders.',
  },
  {
    value: '05',
    label: 'Signature Builds',
    detail: 'Learning fast. Shipping faster across robotics, AIoT, and interactive 3D web.',
  },
];

export const CAPABILITIES = [
  {
    id: 'robotics',
    scriptTitle: 'ROBOTICS',
    label: 'Autonomous Hardware & IoT',
    tagline: 'From solder joints and 16-channel sensor arrays to real-time closed-loop control.',
    skills: [
      'Line-Following Robotics',
      '16-Ch IR MUX Arrays',
      'Ultrasonic Sensing',
      'Electric Circuits & LiPo',
    ],
    image: '/assets/lfr-studio.webp',
  },
  {
    id: 'web-ai',
    scriptTitle: '3D WEB',
    label: 'Interactive Software & AI',
    tagline: 'Shipping responsive, data-backed web tools with AI copilots and live WebGL rigs.',
    skills: [
      'Python & HTML',
      'Three.js / WebGL Scenes',
      'AI Copilot Workflows',
      'Applied Machine Learning',
    ],
    image: '/assets/ecosentinel-studio.webp',
  },
  {
    id: 'logic',
    scriptTitle: 'LEGACY',
    label: 'Algorithms & Future Craft',
    tagline: 'Structured problem solving driving long-term focus in game development and AI.',
    skills: [
      'C & C++ Foundations',
      'Data Structures & Algorithms',
      'Competitive Programming',
      'Game Dev & Data Science Track',
    ],
    image: '/assets/solar-smart-city-dark.webp',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'circuit-sainik',
    index: '01',
    title: 'CIRCUITসৈনিক',
    subtitle: 'Autonomous Line-Following Robot',
    event: '6th International Robo Tech Olympiad 2026',
    year: '2026',
    category: 'Robotics',
    summary:
      'Engineered with a curved 16-channel multiplexed IR sensor array, three HC-SR04 ultrasonic sensors, dual motor drivers, buck regulation, and LiPo power.',
    overview:
      'Built for the 6th International Robo Tech Olympiad 2026, circuitসৈনিক pairs a wide curved dark-blue IR sensor PCB routed through a 16-channel multiplexer with triple HC-SR04 ultrasonic modules for spatial obstacle detection and agile track recovery.',
    highlights: [
      'Curved front IR sensor array integrated with a 16-channel multiplexer chip',
      'Three directional HC-SR04 ultrasonic modules delivering front and side sensing',
      'Layered copper & grey-green protoboards with L298N heatsinks and copper-coil buck converter',
      'Full live animated 3D WebGL rig modeled directly from the physical hardware',
    ],
    stack: ['Robotics', '16-Ch IR MUX', 'HC-SR04 ×3', 'L298N Drivers', 'LiPo 3S'],
    modelTab: 'lfr',
    coverImage: '/assets/lfr-studio.webp',
    coverPosition: 'center center',
    gallery: [
      {
        src: '/assets/lfr-studio.webp',
        caption: 'Editorial studio render of circuitসৈনিক hardware architecture',
        position: 'center center',
      },
      {
        src: '/assets/robot-front.webp',
        caption: 'Original build photo — active front IR sensor bar & triple ultrasonic array',
        position: 'center 55%',
      },
      {
        src: '/assets/robot-side.webp',
        caption: 'Original build photo — copper-coil buck converter, motor drivers & LiPo pack',
        position: 'center 55%',
      },
    ],
  },
  {
    id: 'ecosentinel',
    index: '02',
    title: 'ECOSENTINEL',
    subtitle: 'AIoT Smart Water & Wetland Guardian',
    event: 'DIU Sustainable Project Competition 2026',
    year: '2026—',
    category: 'AIoT',
    summary:
      'Team-engineered AIoT prototype built to monitor water turbidity and detect plastic contamination across urban water bodies and wetland ecosystems.',
    overview:
      'Presented at the DIU Sustainable Project Competition 2026, EcoSentinel unites connected sensing probes with a physical wetland-and-city ecosystem diorama to flag water quality degradation early.',
    highlights: [
      'Collaborative environmental hardware prototype built for the 2026 sustainability track',
      'Designed around continuous turbidity sensing and plastic pollution detection',
      'Full tabletop smart wetland diorama linking water basin, turbines, and sensing nodes',
    ],
    stack: ['AIoT', 'Water Sensing', 'Turbidity Detection', 'Smart Environment'],
    coverImage: '/assets/ecosentinel-studio.webp',
    coverPosition: 'center center',
    gallery: [
      {
        src: '/assets/ecosentinel-studio.webp',
        caption: 'Dark studio diorama visualization of EcoSentinel smart wetland guardian',
        position: 'center center',
      },
      {
        src: '/assets/ecosentinel-model.webp',
        caption: 'Original physical scale model presented at DIU Sustainable Project Competition',
        position: 'center 50%',
      },
    ],
  },
  {
    id: 'hyperion',
    index: '03',
    title: 'HYPERION',
    subtitle: 'FruitAnatomy 3D & Nutrition Copilot',
    event: 'AI Builder Congress',
    year: '2026',
    category: 'Web & AI',
    summary:
      'Slice open eight fruits layer by layer in 3D, backed by USDA FoodData Central nutrients, evidence-graded food pairings, and an AI copilot.',
    overview:
      'Built for the AI Builder Congress, Hyperion turns nutrition science into a tactile 3D web lab—dissecting fruit anatomy layer by layer while exploring grounded nutrient synergy data.',
    highlights: [
      'Interactive layer-by-layer 3D slicing across eight distinct fruit specimens',
      'Structured nutrient profiles backed by USDA FoodData Central',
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
    index: '04',
    title: 'TENDER BUILDER',
    subtitle: 'Browser-Native PDF Package Engine',
    event: 'AI Dev Fest · Vibe Coding',
    year: '2026',
    category: 'Web & AI',
    summary:
      'Turns a scattered set of PDF files into one checked, accurately ordered tender submission package inside the browser—in English and Bangla.',
    overview:
      'Created for AI Dev Fest (Vibe Coding), Tender Package Builder removes manual document errors with client-side checking, ordering, and bilingual English/Bangla packaging.',
    highlights: [
      'Client-side PDF validation, sequencing, and package assembly workflow',
      'Complete bilingual interface supporting English and Bangla',
      'Zero-install web tool deployed live on Vercel',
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
  {
    id: 'solar-smart-city',
    index: '05',
    title: 'SOLAR CITY',
    subtitle: 'Automated Renewable Smart Grid',
    event: 'Interactive 3D Systems Prototype',
    year: '2026',
    category: 'Smart Systems',
    summary:
      'A solar-powered smart city concept featuring automated lighting, wind turbines, shimmering canal flow, and autonomous electric transit loops.',
    overview:
      'Reimagined as a high-resolution interactive Three.js 3D showcase, Solar Smart City demonstrates clean-energy power distribution across solar skyscrapers, rotating turbines, and automated street systems.',
    highlights: [
      'Full procedural 3D city with angled photovoltaic roofs and illuminated curtain walls',
      'Animated 3-blade wind turbines, water canal waves, and autonomous shuttle loops',
      'Real-time toggle between Crimson Night and Steel Dusk architectural lighting',
    ],
    stack: ['Solar Power', 'Three.js 3D', 'Circuit Automation', 'Smart Infrastructure'],
    modelTab: 'city',
    coverImage: '/assets/solar-smart-city-dark.webp',
    coverPosition: 'center center',
    gallery: [
      {
        src: '/assets/solar-smart-city-dark.webp',
        caption: 'Atmospheric architectural concept of Automated Solar Smart City',
        position: 'center center',
      },
    ],
  },
];

export const MILESTONES: MilestoneItem[] = [
  {
    step: '01',
    title: 'Foundations',
    subtitle: 'Daffodil International University',
    description:
      'BSc in Computer Science & Engineering alongside Phitron CSE Fundamentals—grounding software craft in hardware logic and electric circuits.',
    align: 'left',
  },
  {
    step: '02',
    title: 'Algorithms',
    subtitle: 'CPC · XPSC · CodeChef 2★',
    description:
      'Sharpening C++ speed and graph/DP intuition through Competitive Programming XPSC and CPC—reaching a peak rating of 1513 and 12th in Take-Off preliminary.',
    align: 'right',
  },
  {
    step: '03',
    title: 'Engineering',
    subtitle: 'Robotics · AIoT · Live Web',
    description:
      'Shipping real hardware and public tools—from circuitসৈনিক and EcoSentinel on competition floors to Hyperion 3D and Tender Package Builder.',
    align: 'left',
  },
  {
    step: '04',
    title: 'Horizon',
    subtitle: 'Game Development & AI',
    description:
      'Completed Applied Data Science: AI & Machine Learning and pushing relentlessly into real-time interactive worlds, intelligent systems, and graphics.',
    align: 'right',
  },
];

export const PHOTO_JOURNAL: PhotoItem[] = [
  {
    id: 'fullmoon',
    title: 'Lunar Surface Study',
    meta: 'Telephoto · High Contrast',
    category: 'CELESTIAL',
    date: 'Dhaka, Bangladesh',
    story:
      'Clean full-disc exposure isolated against pure obsidian night—balancing deep maria contrast with crisp highland rim detail.',
    src: '/assets/photo-fullmoon.webp',
  },
  {
    id: 'sunbeams',
    title: 'Stormlight & Rays',
    meta: 'Atmosphere · Natural Light',
    category: 'HORIZON',
    date: 'Dhaka, Bangladesh',
    story:
      'Dramatic crepuscular shafts piercing heavy twilight cloud cover right as daylight collapses into night.',
    src: '/assets/photo-sunbeams.webp',
  },
  {
    id: 'crescent',
    title: 'Terminator Relief',
    meta: 'Telephoto · Lunar Phase',
    category: 'CELESTIAL',
    date: 'Night Sky',
    story:
      'Razor-sharp crescent edge carved across pitch black sky, capturing raw shadow depth along the lunar ridge.',
    src: '/assets/photo-crescent.webp',
  },
  {
    id: 'lantern',
    title: 'Lantern & Canopy',
    meta: 'Low Light · Editorial Night',
    category: 'NIGHTLIGHT',
    date: 'Dhaka, Bangladesh',
    story:
      'Woven warm amber lantern hovering amidst tangled evening boughs and soft light bokeh.',
    src: '/assets/photo-lantern.webp',
  },
  {
    id: 'sunset',
    title: 'Afterglow Over Dhaka',
    meta: 'Wide Frame · Rooftop',
    category: 'HORIZON',
    date: 'Dhaka, Bangladesh',
    story:
      'Low sun burning through dusk cloud strata across the city silhouette.',
    src: '/assets/photo-sunset.webp',
  },
  {
    id: 'quartermoon',
    title: 'Half-Lit Geometry',
    meta: 'Telephoto · Minimalist',
    category: 'CELESTIAL',
    date: 'Night Sky',
    story:
      'Quiet half-moon geometry suspended in pure dark negative space.',
    src: '/assets/photo-quartermoon.webp',
  },
];

export const RECOGNITIONS: RecognitionItem[] = [
  {
    id: 'rec-rto',
    title: '6th International Robo Tech Olympiad',
    badge: 'OFFICIAL SHOWCASE',
    project: 'circuitসৈনিক — Line-Following Robot',
    year: '2026',
    type: 'Hardware',
  },
  {
    id: 'rec-diu',
    title: 'DIU Sustainable Project Competition',
    badge: 'TEAM PROTOTYPE',
    project: 'EcoSentinel — AIoT Water Guardian',
    year: '2026',
    type: 'Hardware',
  },
  {
    id: 'rec-abc',
    title: 'AI Builder Congress',
    badge: 'LIVE WEB DEPLOY',
    project: 'Hyperion: FruitAnatomy 3D',
    year: '2026',
    type: 'AI & Web',
  },
  {
    id: 'rec-adf',
    title: 'AI Dev Fest · Vibe Coding',
    badge: 'COMPETITION BUILD',
    project: 'Tender Package Builder',
    year: '2026',
    type: 'AI & Web',
  },
  {
    id: 'rec-takeoff',
    title: 'Take-Off Programming Contest',
    badge: '12TH PLACE · PRELIMINARY',
    project: 'Competitive Programming (C / C++)',
    year: '2026',
    type: 'Algorithms',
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
];
