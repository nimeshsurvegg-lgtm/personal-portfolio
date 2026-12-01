export type ProjectVisualKind =
  | 'ascendr'
  | 'writeuppro'
  | 'placement'
  | 'mumbair'
  | 'aegis'
  | 'handwritten';

export interface ProjectCaseStudy {
  slug: string;
  index: string;
  name: string;
  subtitle: string;
  category: string;
  year: string;
  badge?: string;
  status: string;
  accentHex: string;
  surfaceBgHex: string;
  surfaceTextHex: string;
  isDarkSurface: boolean;
  visualKind: ProjectVisualKind;
  sampleImage?: string;
  shortDescription: string;
  problem: string;
  whyBuilt: string;
  features: string[];
  architectureHighlights: string[];
  techStack: string[];
  verifiedScope: string;
  githubUrl: string;
  liveUrl?: string;
  demoVideoUrl?: string;
}

export interface ArchiveRepo {
  slug: string;
  name: string;
  category: string;
  year: string;
  summary: string;
  techStack: string[];
  githubUrl: string;
}

export const FEATURED_PROJECTS: ProjectCaseStudy[] = [
  {
    slug: 'writeuppro-antipaste',
    index: '01',
    name: 'WRITEUP PRO',
    subtitle: 'Smart Academic Workspace & Anti-Paste Integrity Platform',
    category: 'Hackathon · EdTech Full-Stack',
    year: 'Aug 2026',
    badge: 'HACKDEVENGERS 1.0 HACKATHON',
    status: 'Deployed on Vercel',
    accentHex: '#E85D2A',
    surfaceBgHex: '#14181F',
    surfaceTextHex: '#F4F1EA',
    isDarkSurface: true,
    visualKind: 'writeuppro',
    shortDescription:
      'Full-stack academic writing, integrity telemetry, and rubric evaluation platform with JWT role-based workspaces for Students, Faculty, and Administrators.',
    problem:
      'College laboratory write-ups and assignments face rampant copy-pasting, missing authorship telemetry, and disconnected spreadsheets for rubrics and lab batches.',
    whyBuilt:
      'Built for Hackdevengers 1.0 to pair a distraction-free student authoring studio and vector diagramming canvas with verifiable anti-cheat telemetry and structured rubric grading.',
    features: [
      'Anti-cheat editor intercepting copy-paste and drag-drop events with keystroke-burst (< 30ms) telemetry logs',
      'Built-in Engineering Vector Canvas for drawing circuits, architectures, and flowcharts inside manuscripts',
      'Split-screen rubric grading separating Assignments (/10), Lab Experiments (/15), and Custom Rubrics (/100)',
      'Cryptographic faculty signatures, re-evaluation desks, 10-step faculty allotment, and year promotions',
      'ReportLab A4 PDF portfolio exports, CSV gradebooks, and automated semester-lifecycle audit test suites',
    ],
    architectureHighlights: [
      'React 19 + TypeScript + Tailwind CSS v4 frontend paired with an async Python FastAPI (`/api/v1`) backend',
      'Pydantic v2 schema validation, PyJWT role-based access control, SQLite/PostgreSQL persistence, and Docker Compose',
      'Verified by `test_e2e_all.py`, `test_academic_management.py`, and `audit_practicality.py`',
    ],
    techStack: [
      'React 19',
      'TypeScript',
      'Tailwind CSS v4',
      'Python',
      'FastAPI',
      'ReportLab',
      'SQLite / PostgreSQL',
      'Docker',
    ],
    verifiedScope:
      'Verified on both Resume (Hackdevengers 1.0 Hackathon) and GitHub (`nimeshsurvegg-lgtm/writeuppro-antipaste`).',
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/writeuppro-antipaste',
    liveUrl: 'https://writeuppro-antipaste.vercel.app/',
  },
  {
    slug: 'aegis-sustainable-enviro',
    index: '02',
    name: 'AEGIS 3.0',
    subtitle: 'Environmental Intelligence & WebGL 3D Living Climate Twin',
    category: 'Hackathon · WebGL 3D & Geospatial',
    year: 'Aug 2026',
    badge: 'PIXXEL 2.0 HACKATHON · 9TH PLACE (TIED)',
    status: '9th Place Tied · Prototype',
    accentHex: '#2D6A4F',
    surfaceBgHex: '#F4F1EA',
    surfaceTextHex: '#111317',
    isDarkSurface: false,
    visualKind: 'aegis',
    sampleImage: '/projects/aegis-earth-atmos.jpg',
    shortDescription:
      'Mission LiFE & Swachh Bharat Urban 2.0 environmental intelligence platform featuring Three.js WebGL 3D Living City and Earth Pulse interactive digital twins.',
    problem:
      'Urban sustainability dashboards rarely connect everyday habit tracking with engaging spatial feedback or discoverable local recycling hubs.',
    whyBuilt:
      'Created for Pixxel 2.0 Hackathon (earning 9th Place, Tied) to transform CO2e tracking and circular-economy discovery into an expressive 3D spatial and gamified web app.',
    features: [
      'Three.js (r128) WebGL 3D Living City digital twin with day/night cycles and Earth Pulse textured globe',
      'Digital Green Passport with 8 achievement stamps, ICAO-style MRZ, printable PDF credentials, and tiered Sustainability Certificates',
      'Interactive Leaflet Recycling Discovery Map with live radar scanning, stream-coded hubs, and EcoScan AI material classification',
      'Daily CO2e Activity Tracker across transport, energy, waste, water, and food',
      '4-in-1 Sustainability Game Zone (waste sorting, HTML5 canvas arcade, eco-quiz, memory match) backed by AegisDB 2.0',
    ],
    architectureHighlights: [
      'Modular Vanilla JavaScript, HTML5 Canvas, CSS3, Three.js r128, and Leaflet 1.9.4',
      'High-resolution Earth atmosphere, cloud, and normal textures bundled in `assets/textures/`',
      'Dual desktop and mobile-first navigation architecture with zero horizontal overflow',
    ],
    techStack: ['Three.js (r128)', 'WebGL', 'Leaflet 1.9.4', 'JavaScript', 'HTML5 Canvas', 'CSS3'],
    verifiedScope:
      'Verified on both Resume (Pixxel 2.0 Hackathon — 9th Place, Tied) and GitHub (`nimeshsurvegg-lgtm/aegis-sustainable-enviro`).',
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/aegis-sustainable-enviro',
  },
  {
    slug: 'ascendr-ai',
    index: '03',
    name: 'ASCENDR.AI',
    subtitle: 'Autonomous Student Career Operating System',
    category: 'Full-Stack · Applied AI',
    year: 'Nov 2026',
    badge: 'DEPLOYED ON RENDER',
    status: 'Deployed Prototype',
    accentHex: '#D9A441',
    surfaceBgHex: '#10141B',
    surfaceTextHex: '#F4F1EA',
    isDarkSurface: true,
    visualKind: 'ascendr',
    shortDescription:
      'An autonomous career operating system built for students to bridge textbook college syllabi and real industry engineering expectations.',
    problem:
      'Engineering students often face career direction paralysis, passive video tutorials without verifiable proof of work, ATS resume failures, and deceptive job scams.',
    whyBuilt:
      'To create an integrated proof-of-work ecosystem pairing conversational AI guidance with a sandboxed coding lab, Core CS simulators, and cryptographic verification.',
    features: [
      'Conversational 1-on-1 AI career diagnostic with Astra generating a 15-point career blueprint',
      'In-browser V8 sandboxed Coding Lab evaluating visible/hidden tests and runtime complexity budgets',
      'Interactive Core CS Simulators for OS CPU scheduling, Database B-Tree index lookups, and TCP 3-way handshakes',
      'Project Studio with AI Oral Viva Voce defense and cryptographically stamped Skill Passport tokens',
      'AI Career Research Agent combining Google Gemini API + Tavily live search, plus ScamShield fraud guard',
    ],
    architectureHighlights: [
      'React 19 + TypeScript + Tailwind CSS v4 frontend spanning 16 dedicated workspace views',
      'Express 5 server (`server/index.ts`, `agentService.ts`, `aiService.ts`) with automated `server/test-suite.ts`',
    ],
    techStack: [
      'TypeScript',
      'React 19',
      'Vite 8',
      'Tailwind CSS v4',
      'Express 5',
      'Gemini API',
      'Tavily API',
    ],
    verifiedScope:
      'Verified from GitHub repository `nimeshsurvegg-lgtm/ascendr.ai` and live Render deployment.',
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/ascendr.ai',
    liveUrl: 'https://ascendr-ai.onrender.com/',
    demoVideoUrl:
      'https://drive.google.com/file/d/1ZAfp9qWsiPa-zjgPq0JjP1PQ01R03rfb/view?usp=drive_link',
  },
  {
    slug: 'agentic-placement-intelligence',
    index: '04',
    name: 'AGENTIC PLACEMENT',
    subtitle: 'Evidence-Driven Campus Placement Intelligence Platform',
    category: 'Multi-Tenant · Governance & AI',
    year: 'Nov 2026',
    badge: '42-TABLE SQLITE · CI VERIFIED',
    status: 'Deployed on Render',
    accentHex: '#E85D2A',
    surfaceBgHex: '#EAE5DA',
    surfaceTextHex: '#111317',
    isDarkSurface: false,
    visualKind: 'placement',
    shortDescription:
      'Multi-tenant campus placement intelligence platform connecting students, TPOs, recruiters, and university administrators with explainable analytics and audit trails.',
    problem:
      'Traditional campus placements operate across fragmented spreadsheets, unverified skill claims, and opaque eligibility decisions.',
    whyBuilt:
      'To model an explainable, human-in-the-loop institutional placement system backed by multi-tenant isolation and cryptographic auditability.',
    features: [
      'Four stakeholder portals: Student Command Center, TPO Administration, Recruiter Discovery, University Admin',
      '6-pillar Placement Readiness scoring and 30-60-90 day preparation roadmaps',
      'Structured skill verification lifecycle: Claimed → Observed → Evidence-Linked → Verified → Expired',
      'Declarative eligibility engine, fairness monitor (`fairnessMonitor.js`), and cross-tenant leak testing',
      'SHA-256 tamper-evident audit ledger, Ed25519 signing, and ExcelJS accreditation exports',
    ],
    architectureHighlights: [
      'Node.js 22+ and Express 5 backend powered by native `node:sqlite` across 42 relational tables (`data/schema.sql`)',
      'ES2024 Vanilla JS frontend with Chart.js visualizations, JWT auth, Zod validation, and GitHub Actions CI',
    ],
    techStack: ['Node.js 22+', 'Express 5', 'SQLite', 'JavaScript ES2024', 'Chart.js', 'JWT', 'Zod'],
    verifiedScope:
      'Verified from GitHub repository `nimeshsurvegg-lgtm/agentic-placement-intelligence`.',
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/agentic-placement-intelligence',
    liveUrl: 'https://agentic-placement-intelligence.onrender.com',
  },
  {
    slug: 'mumbair-prototype',
    index: '05',
    name: 'MUMBAIR',
    subtitle: 'Greater Mumbai Air Quality & Municipal Ops Suite',
    category: 'Civic Tech · Geospatial Telemetry',
    year: 'Jul 2026',
    badge: '24 WARDS · CPCB NAQI ENGINE',
    status: 'Working Prototype',
    accentHex: '#D9A441',
    surfaceBgHex: '#11161A',
    surfaceTextHex: '#F4F1EA',
    isDarkSurface: true,
    visualKind: 'mumbair',
    shortDescription:
      'A mobile-first air quality monitoring and civic violation reporting suite tailored to Greater Mumbai’s 24 municipal wards using official CPCB NAQI methodology.',
    problem:
      'Public AQI numbers rarely disclose pollutant calculation transparency or close the municipal loop between citizen incident reports and field verification.',
    whyBuilt:
      'To unite transparent CPCB breakpoint interpolation across Mumbai wards with an auditable 16-state complaint resolution workflow.',
    features: [
      'Official CPCB NAQI linear interpolation across PM2.5, PM10, NO2, SO2, CO, O3, and NH3 with 3-parameter safeguard',
      'Explicit distinction between Copernicus CAMS model grid estimates, CAAQMS physical stations, and offline baselines',
      'Interactive Leaflet 1.9.4 geospatial map across 24 Greater Mumbai wards with Open-Meteo telemetry',
      'Citizen Reporting Wizard paired with `#authority` Municipal Operations portal and four-eyes verification',
      '16-state validated complaint lifecycle, SLA engine, and PDF/CSV Report Studio',
    ],
    architectureHighlights: [
      'Zero-build ES6+ JavaScript frontend + zero-dependency Node.js demo server (`serve.js`)',
      'PostgreSQL / Supabase Row-Level Security schema (`supabase/schema.sql`) and 38 automated tests (`tests/run-tests.js`)',
    ],
    techStack: [
      'JavaScript ES6+',
      'Leaflet 1.9.4',
      'Chart.js',
      'Open-Meteo API',
      'PostgreSQL / Supabase',
      'Node.js',
    ],
    verifiedScope: 'Verified from GitHub repository `nimeshsurvegg-lgtm/mumbair-prototype`.',
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/mumbair-prototype',
  },
  {
    slug: 'text-to-handwritten',
    index: '06',
    name: 'TEXT TO HANDWRITTEN',
    subtitle: 'Procedural Java Handwriting Renderer',
    category: 'Java · Procedural Graphics',
    year: 'Jul 2026',
    badge: 'VERIFIED SAMPLE OUTPUT',
    status: 'Working CLI Tool',
    accentHex: '#E85D2A',
    surfaceBgHex: '#F4F1EA',
    surfaceTextHex: '#111317',
    isDarkSurface: false,
    visualKind: 'handwritten',
    sampleImage: '/projects/text-to-handwritten-sample.png',
    shortDescription:
      'A Java CLI graphics tool that converts digital text into organic human-like handwriting with procedural stroke variance, paper textures, and natural cross-out errors.',
    problem:
      'Static handwriting fonts look mechanical because every repeated letter shares identical geometry, baseline height, and tilt.',
    whyBuilt:
      'To experiment with procedural typography in pure Java AWT—generating per-session handwriting profiles and organic variation onto ruled or parchment pages.',
    features: [
      'Procedural profile generating per-session shear, width scale, and character tilt variance via `AffineTransform`',
      'Character-by-character `drawSmoothWord` rendering with vertical baseline jitter and micro-rotation',
      'Optional human-mistake simulation scrambling words (> 2 chars) with realistic pen strike-throughs',
      'Four paper presets (Blank, Lined, Lined + Red Margin, Vintage Parchment) and Black/Blue/Red ink colors',
      'Automatic margin wrapping exporting 1200×1600 PNG pages from CLI input or `.txt` files',
    ],
    architectureHighlights: [
      'Pure Java (`java.awt`, `BufferedImage`, `AffineTransform`) with zero external libraries',
      'Includes verified sample output (`sample_output.png`) in repository',
    ],
    techStack: ['Java 8+', 'Java AWT', 'BufferedImage', 'AffineTransform', 'CLI'],
    verifiedScope: 'Verified from GitHub repository `nimeshsurvegg-lgtm/text-to-handwritten`.',
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/text-to-handwritten',
  },
];

export const ARCHIVE_REPOS: ArchiveRepo[] = [
  {
    slug: 'plagiarism-detector',
    name: 'Plagiarism Detector Pro',
    category: 'Desktop · Concurrency & Algorithms',
    year: 'Jul 2026',
    summary:
      'Multithreaded Java Swing application comparing batches of up to 63 text documents simultaneously via Longest Common Subsequence (LCS) dynamic programming, ExecutorService/SwingWorker concurrency, stop-word filtering, and CSV reporting.',
    techStack: ['Java 11+', 'Java Swing', 'ExecutorService', 'LCS Algorithm'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/plagiarism-detector',
  },
  {
    slug: 'bus-pass-management',
    name: 'BusPass',
    category: 'Full-Stack · Workshop Build',
    year: 'Oct 2026',
    summary:
      'Focused full-stack transit pass web application built for a 45-minute workshop: phone OTP authentication via Minimoth API, weekly/monthly pass booking, active pass tickets, and cancellation.',
    techStack: ['React 18', 'Vite', 'Python Flask', 'SQLite'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/bus-pass-management',
  },
  {
    slug: 'skiniq-prototype',
    name: 'SkinIQ Prototype',
    category: 'Frontend · Single-File Web App',
    year: 'Jul 2026',
    summary:
      'Zero-dependency single-file HTML/CSS/JS prototype combining multi-angle capture flows, lifestyle questionnaires, routine recommendations, localStorage persistence, and Light/Dark modes.',
    techStack: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'LocalStorage'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/skiniq-prototype',
  },
];
