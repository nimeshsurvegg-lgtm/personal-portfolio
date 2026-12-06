export type TechCategory =
  | 'All'
  | 'Programming Languages'
  | 'Frontend'
  | 'Backend'
  | 'Databases'
  | 'Interactive Technologies'
  | 'Tools';

export interface TechItem {
  id: string;
  name: string;
  category: Exclude<TechCategory, 'All'>;
  source: string;
  role: string;
  usedIn: { label: string; slug?: string }[];
  orbitRing: 1 | 2 | 3;
}

export const TECH_CATEGORIES: TechCategory[] = [
  'All',
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Interactive Technologies',
  'Tools',
];

export const TECH_STACK: TechItem[] = [
  // Programming Languages
  {
    id: 'java',
    name: 'Java',
    category: 'Programming Languages',
    source: 'Academic & Repositories',
    role: 'Object-oriented programming, desktop interfaces, graphics rendering, and multithreaded algorithms.',
    usedIn: [
      { label: 'Text to Handwritten', slug: 'text-to-handwritten' },
      { label: 'Plagiarism Detector Pro', slug: 'plagiarism-detector' },
    ],
    orbitRing: 1,
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Programming Languages',
    source: 'Academic & Repositories',
    role: 'Backend REST APIs, Pydantic validation, automated tests, and PDF document generation.',
    usedIn: [
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'BusPass', slug: 'bus-pass-management' },
    ],
    orbitRing: 1,
  },
  {
    id: 'c',
    name: 'C',
    category: 'Programming Languages',
    source: 'Academic Coursework',
    role: 'Foundational procedural programming, memory fundamentals, and problem-solving coursework.',
    usedIn: [{ label: 'B.Tech Computer Engineering' }],
    orbitRing: 1,
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'Programming Languages',
    source: 'Academic Coursework',
    role: 'Data structures, algorithms, and object-oriented programming coursework.',
    usedIn: [{ label: 'B.Tech Computer Engineering' }],
    orbitRing: 1,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Programming Languages',
    source: 'Repositories & Prototypes',
    role: 'Browser interactivity, modular frontend logic, and Node.js server endpoints.',
    usedIn: [
      { label: 'Aegis Sustainable Enviro', slug: 'aegis-sustainable-enviro' },
      { label: 'Agentic Placement', slug: 'agentic-placement-intelligence' },
      { label: 'MumbAIR', slug: 'mumbair-prototype' },
    ],
    orbitRing: 1,
  },

  // Frontend
  {
    id: 'react',
    name: 'React',
    category: 'Frontend',
    source: 'Full-Stack Repositories',
    role: 'Component-driven interfaces, role-based workspaces, and single-page applications.',
    usedIn: [
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'Ascendr.AI', slug: 'ascendr-ai' },
      { label: 'BusPass', slug: 'bus-pass-management' },
    ],
    orbitRing: 2,
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Frontend',
    source: 'Full-Stack Repositories',
    role: 'Typed client interfaces, shared state contracts, and Node.js API modules.',
    usedIn: [
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'Ascendr.AI', slug: 'ascendr-ai' },
      { label: 'Handwrite Studio UI', slug: 'text-to-handwritten' },
    ],
    orbitRing: 2,
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'Frontend',
    source: 'Web Builds & Prototypes',
    role: 'Semantic markup and browser structure across web applications and single-file prototypes.',
    usedIn: [
      { label: 'Aegis Sustainable Enviro', slug: 'aegis-sustainable-enviro' },
      { label: 'MumbAIR', slug: 'mumbair-prototype' },
      { label: 'SkinIQ', slug: 'skiniq-prototype' },
    ],
    orbitRing: 2,
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Frontend',
    source: 'Web Builds & Prototypes',
    role: 'Responsive layouts, Tailwind utility styling, and adaptive mobile interfaces.',
    usedIn: [
      { label: 'Aegis Sustainable Enviro', slug: 'aegis-sustainable-enviro' },
      { label: 'MumbAIR', slug: 'mumbair-prototype' },
      { label: 'SkinIQ', slug: 'skiniq-prototype' },
    ],
    orbitRing: 2,
  },

  // Backend
  {
    id: 'fastapi',
    name: 'FastAPI',
    category: 'Backend',
    source: 'WriteUp Pro Backend',
    role: 'Structured Python API endpoints with Pydantic validation and JWT Bearer authorization.',
    usedIn: [{ label: 'WriteUp Pro', slug: 'writeuppro-antipaste' }],
    orbitRing: 2,
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend',
    source: 'Backend Repositories',
    role: 'Server runtimes, REST handlers, cryptographic hashing, and static/prototype tooling.',
    usedIn: [
      { label: 'Agentic Placement', slug: 'agentic-placement-intelligence' },
      { label: 'Ascendr.AI', slug: 'ascendr-ai' },
      { label: 'MumbAIR', slug: 'mumbair-prototype' },
    ],
    orbitRing: 2,
  },
  {
    id: 'express',
    name: 'Express',
    category: 'Backend',
    source: 'Backend Repositories',
    role: 'HTTP routing, cookie/JWT middleware, rate limiting, and API integration.',
    usedIn: [
      { label: 'Agentic Placement', slug: 'agentic-placement-intelligence' },
      { label: 'Ascendr.AI', slug: 'ascendr-ai' },
    ],
    orbitRing: 2,
  },
  {
    id: 'flask',
    name: 'Flask',
    category: 'Backend',
    source: 'BusPass Backend',
    role: 'Lightweight Python REST service handling OTP verification and pass management.',
    usedIn: [{ label: 'BusPass', slug: 'bus-pass-management' }],
    orbitRing: 2,
  },

  // Databases
  {
    id: 'sql',
    name: 'SQL',
    category: 'Databases',
    source: 'Academic & Relational Schemas',
    role: 'Relational table modeling, foreign keys, and parameterized persistence queries.',
    usedIn: [
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'Agentic Placement', slug: 'agentic-placement-intelligence' },
    ],
    orbitRing: 3,
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    category: 'Databases',
    source: 'Backend Repositories',
    role: 'Embedded transactional storage powering multi-role workflows and audit ledgers.',
    usedIn: [
      { label: 'Agentic Placement', slug: 'agentic-placement-intelligence' },
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'BusPass', slug: 'bus-pass-management' },
    ],
    orbitRing: 3,
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Databases',
    source: 'Architecture & Schema Design',
    role: 'Target relational schema design with Row-Level Security policies for cloud persistence.',
    usedIn: [{ label: 'MumbAIR Schema Design', slug: 'mumbair-prototype' }],
    orbitRing: 3,
  },

  // Interactive Technologies
  {
    id: 'threejs',
    name: 'Three.js',
    category: 'Interactive Technologies',
    source: '3D Web Builds',
    role: 'Interactive 3D scene rendering, instanced geometry, lighting, and spatial exploration.',
    usedIn: [
      { label: 'Aegis Sustainable Enviro', slug: 'aegis-sustainable-enviro' },
      { label: "Nimesh's Digital Universe" },
    ],
    orbitRing: 3,
  },
  {
    id: 'webgl',
    name: 'WebGL',
    category: 'Interactive Technologies',
    source: '3D Web Builds',
    role: 'Hardware-accelerated 3D graphics and GLSL shader backdrops in the browser.',
    usedIn: [
      { label: 'Aegis Sustainable Enviro', slug: 'aegis-sustainable-enviro' },
      { label: "Nimesh's Digital Universe" },
    ],
    orbitRing: 3,
  },
  {
    id: 'leaflet',
    name: 'Leaflet',
    category: 'Interactive Technologies',
    source: 'Geospatial Builds',
    role: 'Interactive slippy maps, marker layers, and location-based environmental views.',
    usedIn: [
      { label: 'MumbAIR', slug: 'mumbair-prototype' },
      { label: 'Aegis Sustainable Enviro', slug: 'aegis-sustainable-enviro' },
    ],
    orbitRing: 3,
  },

  // Tools
  {
    id: 'git-github',
    name: 'Git / GitHub',
    category: 'Tools',
    source: 'Repositories & CI',
    role: 'Version control, repository organization, and GitHub Pages / Actions workflows.',
    usedIn: [{ label: 'github.com/nimeshsurvegg-lgtm' }],
    orbitRing: 3,
  },
  {
    id: 'wordpress',
    name: 'WordPress',
    category: 'Tools',
    source: 'Client Delivery',
    role: 'Building and deploying responsive websites and hosting setups for local businesses.',
    usedIn: [{ label: 'Freelance Client Websites (2023)' }],
    orbitRing: 3,
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'Tools',
    source: 'Project Tooling',
    role: 'Containerizing multi-service development environments cleanly via Docker Compose.',
    usedIn: [{ label: 'WriteUp Pro', slug: 'writeuppro-antipaste' }],
    orbitRing: 3,
  },
  {
    id: 'canva',
    name: 'Canva',
    category: 'Tools',
    source: 'Resume & Presentations',
    role: 'Product visual layouts and hackathon presentation decks.',
    usedIn: [{ label: 'Hackathons & Demos' }],
    orbitRing: 3,
  },
  {
    id: 'autocad',
    name: 'AutoCAD',
    category: 'Tools',
    source: 'Resume & Coursework',
    role: 'Engineering drafting and technical drawing fundamentals.',
    usedIn: [{ label: 'Engineering Coursework' }],
    orbitRing: 3,
  },
];
