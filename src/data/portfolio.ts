export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  categories: ProjectCategory[];
  featured: boolean;
  achievement?: string;
  description: string;
  techStack: string[];
  impact: string[];
  githubUrl: string;
  liveUrl?: string;
  linkedinUrl?: string;
  previewType:
    | 'copyforge'
    | 'parkiq'
    | 'videocall'
    | 'amiap'
    | 'blograg'
    | 'zerodha'
    | 'wanderlust'
    | 'dsa'
    | 'quizzy';
  accent: 'cyan' | 'purple' | 'blue';
}

export type ProjectCategory = 'All' | 'Featured' | 'AI' | 'Full-Stack' | 'Backend' | 'Hackathon' | 'DSA';

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  focus: string;
  contributions: string[];
  skills: string[];
  linkedinUrl?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  score: string;
  coursework?: string[];
}

export interface SkillGroup {
  id: string;
  category: string;
  summary: string;
  skills: string[];
  accent: 'cyan' | 'purple' | 'blue';
}

export interface AchievementItem {
  id: string;
  title: string;
  tag: string;
  detail: string;
  url?: string;
  urlLabel?: string;
}

export const PROFILE = {
  brand: 'deepesh.dev',
  displayName: 'Deepesh Narayan Prasad',
  fullName: 'Deepesh Narayan Prasad',
  designation: 'Full-Stack & Distributed Systems Engineer',
  shortRole: 'Full-Stack Engineer · MERN & AI/ML',
  availability: 'Ex-Intern · Available for SDE roles',
  location: 'Jamshedpur, India (IST / UTC+05:30)',
  relocationNote: 'Available for remote, hybrid, or relocation across India and internationally.',
  email: 'nrndpsh@gmail.com',
  phone: '+91-8538952817',
  github: 'https://github.com/deepesh-np',
  linkedin: 'https://linkedin.com/in/deepesh-np',
  leetcode: 'https://leetcode.com/u/deepesh-np',
  resumeUrl: '/assets/aistudio/Resume_fixed_43fb5b81.pdf',
  resumeFileName: 'Deepesh_Narayan_Prasad_Resume.pdf',
  primaryPortrait: '/assets/aistudio/Stylized_3D_Portrait_in_Black_Suit_7764add8.png',
  revealPortrait: '/assets/aistudio/Cyberpunk_Creator_Portfolio_Portrait_9cd35f1c.png',
  heroHeadline: 'Building products. Solving problems. Engineering experiences.',
  heroSummary:
    'Full-stack engineer specializing in MERN backends, WebRTC media pipelines, and LLM integrations. Former intern at Tata Steel with proven optimization skills and hackathon success.',
  heroTags: ['MERN Stack', 'WebRTC', 'AI/ML', 'DSA Java'],
  aboutOverview:
    "I'm a software engineer building production-grade systems at the intersection of MERN stacks, real-time media pipelines, and AI integrations. My work focuses on performance optimization, zero-downtime deployments, and scalable architecture design.",
  resumeSummaryNote:
    'Hands-on software engineering experience across enterprise shopfloor telemetry at Tata Steel and QA test automation/CI pipelines at CodeCarrot.',
  contactHeadline: "Let's build something remarkable.",
  contactMessage:
    "I'm actively interviewing for Software Engineer and Developer roles. Whether you have an opportunity or just want to chat systems design, my inbox is open.",
};

export const HERO_METRICS = [
  { value: '400+', label: 'LeetCode Java problems solved', detail: '250+ Medium · 50+ Hard' },
  { value: '1st Place', label: 'IBM ThinkFest 2026', detail: 'National Winner · 500+ teams' },
  { value: '+35%', label: 'Telemetry ingestion speed', detail: 'Tata Steel · 50+ operators' },
  { value: '9.6 / 10', label: 'BCA CGPA (AI & DL)', detail: 'Arka Jain University' },
];

export const ABOUT_HIGHLIGHTS = [
  {
    index: '01',
    title: 'MERN Backend Development',
    description:
      'Built high-throughput REST APIs, real-time WebSocket services, and optimized MongoDB schemas for production-scale applications.',
  },
  {
    index: '02',
    title: 'Enterprise Optimization',
    description:
      'At Tata Steel: +35% telemetry ingestion speed, 40% reduction in DOM overhead, and zero downtime deployments across live shopfloor views.',
  },
  {
    index: '03',
    title: 'Competitive Hacker',
    description:
      'IBM ThinkFest 2026 1st Place National Winner among 500+ teams. Built AI-powered e-commerce copy generation at scale.',
  },
  {
    index: '04',
    title: 'Algorithmic Expertise',
    description:
      '400+ LeetCode Java solutions (250+ Medium, 50+ Hard). Focused on Dynamic Programming, Graphs, BFS/DFS, and Binary Search.',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    category: 'Languages',
    summary: 'Typed application code, backend services, and algorithmic problem solving.',
    skills: ['Java', 'JavaScript (ES6+)', 'TypeScript', 'Python', 'C++', 'SQL'],
    accent: 'cyan',
  },
  {
    id: 'web',
    category: 'Frameworks & Web',
    summary: 'Real-time communication, full-stack web APIs, and responsive interfaces.',
    skills: [
      'React.js',
      'Next.js',
      'Node.js',
      'Express.js',
      'Nest.js',
      'GraphQL',
      'WebRTC',
      'Socket.io',
      'RESTful APIs',
      'Fastify',
      '.NET',
      'Tailwind CSS',
      'Recharts',
    ],
    accent: 'purple',
  },
  {
    id: 'databases',
    category: 'Databases & Caching',
    summary: 'Relational modeling, document aggregation pipelines, geospatial indexes, and queues.',
    skills: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'BullMQ'],
    accent: 'blue',
  },
  {
    id: 'ai',
    category: 'AI / ML & LLM Systems',
    summary: 'Low-latency inference routing, retrieval-augmented generation, and vision OCR.',
    skills: [
      'Groq API',
      'LLaMA 3.3 70B',
      'LLaMA 4 Scout',
      'Gemini API',
      'RAG Pipelines',
      'FAISS',
      'HuggingFace',
      'DeepSeek-R1',
    ],
    accent: 'purple',
  },
  {
    id: 'devops',
    category: 'Cloud, DevOps & Tools',
    summary: 'Automated validation workflows, containerization, and production hosting.',
    skills: ['Docker', 'Git / GitHub Actions', 'AWS', 'Render', 'Postman', 'Cloudflare Tunnel'],
    accent: 'cyan',
  },
  {
    id: 'cs',
    category: 'Core Computer Science',
    summary: 'Systems fundamentals driving architecture, reliability, and query optimization.',
    skills: [
      'Data Structures & Algorithms',
      'Object-Oriented Design',
      'Operating Systems',
      'Computer Networks',
      'DBMS & SQL',
      'Distributed Systems',
      'Optimization & DP',
    ],
    accent: 'blue',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'tata-steel',
    role: 'Software Development Intern',
    company: 'Tata Steel',
    location: 'Jamshedpur, India · On-site',
    period: 'Jun 2026 – Jul 2026',
    focus: 'Enterprise Telemetry',
    contributions: [
      'Engineered performance optimizations for a mission-critical .NET shopfloor telemetry dashboard, accelerating real-time data ingestion cycles by 35% for 50+ concurrent operators.',
      'Refactored high-frequency telemetry visualization components, trimming DOM re-render overhead by 40% and eliminating UI freezes during peak production loads.',
      'Collaborated with senior systems engineers to diagnose ambiguous, undefined live telemetry bottlenecks across a multi-tiered .NET system, adhering to high-availability enterprise benchmarks.',
    ],
    skills: ['.NET', 'C#', 'Real-Time Telemetry', 'Performance Tuning', 'Shopfloor Systems'],
  },
  {
    id: 'codecarrot',
    role: 'Quality Assurance Intern',
    company: 'CodeCarrot',
    location: 'Remote / Hybrid',
    period: 'Jan 2025 – Apr 2025',
    focus: 'Test Automation & CI/CD',
    contributions: [
      'Architected structured regression and integration test suites across multi-tiered web services, cutting post-release bug escape rates by 28%.',
      'Built an automated GitHub Actions CI validation pipeline for open-source repository LogChimp, eliminating ~15 hours/month of manual testing overhead.',
      'Partnered with core backend engineers in an agile team to triage critical race conditions in multi-service architectures, elevating automated test coverage by ~40%.',
    ],
    skills: ['Test Automation', 'GitHub Actions', 'Postman', 'Regression Testing', 'LogChimp', 'CI/CD'],
    linkedinUrl:
      'https://www.linkedin.com/posts/deepesh-np_internship-startuplife-softwareengineering-activity-7404560445224804352-djh8',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'bca',
    degree: 'Bachelor of Computer Applications — AI & Deep Learning Specialization',
    institution: 'Arka Jain University',
    location: 'Jamshedpur, India',
    period: '2024 – 2027',
    score: 'CGPA: 9.6 / 10',
    coursework: [
      'Data Structures & Algorithms',
      'Object-Oriented Design (Java)',
      'Relational DBMS & SQL',
      'Operating Systems',
      'Computer Networks',
      'Cryptography & Network Security',
      'Artificial Intelligence & Deep Learning',
    ],
  },
  {
    id: 'class-12',
    degree: 'Class XII (ISC Board)',
    institution: 'RVS Academy',
    location: 'Jamshedpur, India',
    period: '2023',
    score: '88%',
  },
  {
    id: 'class-10',
    degree: 'Class X (ICSE Board)',
    institution: 'RVS Academy',
    location: 'Jamshedpur, India',
    period: '2021',
    score: '92%',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'copyforge',
    title: 'CopyForge',
    subtitle: 'AI E-Commerce Copy Generator',
    categories: ['Featured', 'AI', 'Full-Stack', 'Hackathon'],
    featured: true,
    achievement: 'IBM ThinkFest 2026 — National Winner (1st Place)',
    description:
      'Automated high-throughput e-commerce copy generation engine on the MERN stack with intelligent dual-LLM fallback routing.',
    techStack: ['MERN', 'Groq API', 'LLaMA 3.3 70B', 'LLaMA 4 Scout', 'MongoDB', 'JWT', 'Recharts'],
    impact: [
      'Awarded 1st Place Nationally out of 500+ teams for architecting an automated high-throughput e-commerce copy generation engine on the MERN stack.',
      'Designed an intelligent dual-LLM fallback routing system (LLaMA 3.3 70B → LLaMA 4 Scout) via Groq API, maintaining 99.8% request uptime against upstream rate limits.',
      'Engineered batch generation pipelines using MongoDB aggregation pipelines and token-bucket throttling, accelerating 100+ product catalog processing speed by 4.5x (<12s).',
    ],
    githubUrl: 'https://github.com/deepesh-np/thinkfest_final',
    linkedinUrl:
      'https://www.linkedin.com/posts/deepesh-np_ibmthinkfest2026-hackathonwinner-generativeai-activity-7443720348266647552-vnrB',
    previewType: 'copyforge',
    accent: 'purple',
  },
  {
    id: 'parkiq',
    title: 'ParkIQ',
    subtitle: 'Campus Parking & Payment Platform',
    categories: ['Featured', 'Full-Stack', 'Backend', 'Hackathon'],
    featured: true,
    achievement: 'Local Hackathon Winner · IBM ThinkFest Finalist',
    description:
      'Real-time campus parking and slot reservation system with atomic MongoDB concurrency control and Razorpay payments.',
    techStack: ['MERN', 'Razorpay', 'Socket.io', 'Cron', 'MongoDB', 'Gemini API'],
    impact: [
      'Built a real-time slot reservation backend handling concurrent slot locking with atomic MongoDB transitions, eliminating double-booking race conditions across 100% of test transactions.',
      'Integrated Razorpay payment gateway with server-side SHA-256 HMAC signature verification, handling automated billing across 15-minute intervals with zero payment state discrepancies.',
      'Designed a background cron reconciliation daemon purging unconfirmed reservations after 15 minutes, reclaiming 95% of abandoned parking inventory in real time.',
    ],
    githubUrl: 'https://github.com/deepesh-np/think_Fest',
    liveUrl: 'https://think-fest-1.onrender.com/',
    previewType: 'parkiq',
    accent: 'cyan',
  },
  {
    id: 'apna-video-call',
    title: 'Apna Video Call',
    subtitle: 'P2P Video & Collaboration Engine',
    categories: ['Featured', 'Full-Stack', 'Backend'],
    featured: true,
    description:
      'Low-latency peer-to-peer multi-party video conferencing engine with room pooling, asynchronous signaling, and stream optimization.',
    techStack: ['WebRTC', 'Socket.io', 'React', 'Node.js', 'STUN Servers'],
    impact: [
      'Architected a peer-to-peer multi-party video conferencing engine leveraging WebRTC mesh topology and Google STUN servers, achieving sub-180ms media transmission latency.',
      'Built an asynchronous Socket.io signaling service managing room pooling, ICE candidate routing, and peer discovery for up to 8 concurrent users per room with <15ms dispatch latency.',
      'Implemented client-side media stream track isolation and screen-share renegotiation, reducing browser CPU and bandwidth consumption by ~35% during audio/screen-only modes.',
    ],
    githubUrl: 'https://github.com/deepesh-np',
    previewType: 'videocall',
    accent: 'blue',
  },
  {
    id: 'amiap',
    title: 'AMIAP',
    subtitle: 'Affordable Medicine Intelligence & Access Platform',
    categories: ['Featured', 'AI', 'Full-Stack', 'Hackathon'],
    featured: true,
    achievement: 'HackHorizon 2026 — 3rd Place',
    description:
      'Prescription-to-savings platform combining Groq Vision OCR, lower-cost generic equivalent discovery, and geospatial pharmacy search.',
    techStack: ['React', 'Node.js', 'MongoDB', 'Groq Vision', 'React-Leaflet', 'Razorpay', 'JWT'],
    impact: [
      'Groq Vision OCR with a multi-model LLaMA fallback chain extracts medicine names, dosage, and frequency from uploaded prescriptions with per-brand price and savings comparison.',
      'Implemented nearby-pharmacy discovery using MongoDB 2dsphere geospatial indexes ($near) rendered on Leaflet maps with integrated Razorpay checkout.',
      'Multi-role architecture (User, Vendor, Admin) secured with authentication, 3-role RBAC, and JWT authorization.',
    ],
    githubUrl: 'https://github.com/deepesh-np/hackhorizon2',
    linkedinUrl:
      'https://www.linkedin.com/posts/deepesh-np_hackhorizon2k26-healthtech-aiforgood-activity-7451492279296638976-nPn0',
    previewType: 'amiap',
    accent: 'cyan',
  },
  {
    id: 'quizzy',
    title: 'Quizzy',
    subtitle: 'AI Adaptive Study Platform',
    categories: ['AI', 'Full-Stack'],
    featured: false,
    achievement: 'Code 300 — 3rd Place',
    description:
      'Upload PDFs or paste notes to generate quizzes, flashcards, and smart revision sessions powered by spaced repetition.',
    techStack: [
      'React 19',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express 5',
      'MongoDB',
      'DeepSeek-R1',
      'HuggingFace',
      'JWT',
    ],
    impact: [
      'DeepSeek-R1 via HuggingFace generates MCQs with explanations, topic tags, and difficulty levels.',
      'Spaced repetition engine schedules weak-area drills at increasing intervals for long-term retention.',
      'Performance dashboard with accuracy tracking, streak stats, and topic-level heatmap.',
    ],
    githubUrl: 'https://github.com/deepesh-np/code_300',
    liveUrl: 'https://github.com/deepesh-np/code_300',
    previewType: 'quizzy',
    accent: 'purple',
  },
  {
    id: 'blog-rag-api',
    title: 'Blog RAG API',
    subtitle: 'Vector-Grounded Q&A Service',
    categories: ['AI', 'Backend'],
    featured: false,
    description:
      'Retrieval-augmented Q&A API over a blog corpus using vector similarity search and LLM grounding with citations.',
    techStack: ['Node.js', 'FAISS', 'HuggingFace', 'Groq API', 'Express'],
    impact: [
      'Chunked ingestion pipeline with embedding cache for predictable throughput.',
      'FAISS vector store delivering sub-100ms similarity search across indexed articles.',
      'Grounded responses returned with explicit source citation metadata.',
    ],
    githubUrl: 'https://github.com/deepesh-np',
    previewType: 'blograg',
    accent: 'blue',
  },
  {
    id: 'zerodha-clone',
    title: 'Zerodha Clone',
    subtitle: 'Stockbroker Trading Dashboard',
    categories: ['Full-Stack'],
    featured: false,
    description:
      'Full-stack stockbroker dashboard clone featuring authentication, holdings, order execution views, and watchlists.',
    techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT'],
    impact: [
      'Modular monorepo spanning landing experience, authenticated dashboard, and REST API.',
      'JWT authentication with HTTP-only cookies and protected client routes.',
      'Reusable data visualization charts and structured portfolio state management.',
    ],
    githubUrl: 'https://github.com/deepesh-np',
    previewType: 'zerodha',
    accent: 'cyan',
  },
  {
    id: 'wanderlust',
    title: 'Wanderlust',
    subtitle: 'Travel Listings & Discovery Platform',
    categories: ['Full-Stack', 'Backend'],
    featured: false,
    description:
      'Travel listings platform with authenticated reviews, cloud image uploads, and map-based location discovery.',
    techStack: ['Node.js', 'Express', 'MongoDB', 'EJS', 'Cloudinary'],
    impact: [
      'Session-based authentication with Passport and contextual flash messaging.',
      'Cloudinary image upload pipeline paired with server-side validation middleware.',
      'Clean MVC architecture powered by server-rendered templates.',
    ],
    githubUrl: 'https://github.com/deepesh-np',
    previewType: 'wanderlust',
    accent: 'blue',
  },
  {
    id: 'dsa-java',
    title: 'DSA Practice — Java',
    subtitle: '400+ Curated LeetCode Solutions',
    categories: ['DSA'],
    featured: false,
    description:
      'Curated solutions, algorithmic patterns, and space-time complexity analysis across 400+ LeetCode problems solved in Java.',
    techStack: ['Java', 'DSA', 'OOP', 'Dynamic Programming'],
    impact: [
      '400+ LeetCode problems solved in Java (250+ Medium, 50+ Hard) with rigorous complexity analysis.',
      'Covers Dynamic Programming (55+), Graphs/Trees (80+ BFS/DFS), Monotonic Stacks, and Binary Search.',
      'Clean Java implementations organized with reusable algorithmic templates and benchmarks.',
    ],
    githubUrl: 'https://github.com/deepesh-np',
    liveUrl: 'https://leetcode.com/u/deepesh-np',
    previewType: 'dsa',
    accent: 'purple',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ibm-thinkfest-win',
    title: 'IBM ThinkFest 2026 — National Winner (1st Place)',
    tag: '1st Place · National Winner',
    detail: 'CopyForge — AI E-Commerce Copy Generation Platform (Rank 1 out of 500+ teams across India).',
    url: 'https://www.linkedin.com/posts/deepesh-np_ibmthinkfest2026-hackathonwinner-generativeai-activity-7443720348266647552-vnrB',
    urlLabel: 'View post',
  },
  {
    id: 'sih-2026-internal',
    title: 'SIH 2026 Internal Hackathon — 1st Place',
    tag: '1st Place · Internal Hackathon',
    detail: 'Secured 1st Place in the Smart India Hackathon (SIH) 2026 Internal Hackathon.',
  },
  {
    id: 'hackhorizon',
    title: 'HackHorizon 2K26 — 3rd Place',
    tag: '3rd Place · National Hackathon',
    detail: 'AMIAP — Affordable Medicine Intelligence and Access Platform with Groq Vision OCR & Razorpay.',
    url: 'https://www.linkedin.com/posts/deepesh-np_hackhorizon2k26-healthtech-aiforgood-activity-7451492279296638976-nPn0',
    urlLabel: 'View post',
  },
  {
    id: 'code-300',
    title: 'Code 300 — 3rd Place',
    tag: '3rd Place · Resume Milestone',
    detail: 'Quizzy — AI-powered adaptive study platform built with React 19, Express 5, and DeepSeek-R1.',
    url: 'https://github.com/deepesh-np/code_300',
    urlLabel: 'Repository',
  },
  {
    id: 'alpha-dsa',
    title: 'Alpha DSA with Java — Completion Certificate',
    tag: 'Certified Course',
    detail: 'Apna College — Data Structures & Algorithms, Object-Oriented Design, and Dynamic Programming.',
  },
  {
    id: 'ibm-finalist',
    title: 'IBM ThinkFest — National Finalist',
    tag: 'Finalist',
    detail: 'ParkIQ — Smart Campus Parking & Payment Platform with atomic concurrency control and Razorpay.',
    url: 'https://think-fest-1.onrender.com/',
    urlLabel: 'Live demo',
  },
  {
    id: 'leetcode-400',
    title: 'LeetCode 400+ Problems Solved in Java',
    tag: 'Profile Milestone',
    detail: 'Consistent problem solver across DP (55+), Graphs/Trees (80+ BFS/DFS), Monotonic Stacks, and Binary Search (250+ Medium, 50+ Hard).',
    url: 'https://leetcode.com/u/deepesh-np',
    urlLabel: 'LeetCode profile',
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Featured',
  'AI',
  'Full-Stack',
  'Backend',
  'Hackathon',
  'DSA',
];
