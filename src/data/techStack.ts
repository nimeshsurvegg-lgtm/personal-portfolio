export type TechCategory =
  | 'All'
  | 'Programming Languages'
  | 'Tools & Technologies'
  | 'Core Competencies';

export interface TechItem {
  id: string;
  name: string;
  category: Exclude<TechCategory, 'All'>;
  source: 'Resume';
  role: string;
  usedIn: { label: string; slug?: string }[];
  orbitRing: 1 | 2 | 3;
}

export const TECH_CATEGORIES: TechCategory[] = [
  'All',
  'Programming Languages',
  'Tools & Technologies',
  'Core Competencies',
];

export const TECH_STACK: TechItem[] = [
  // Programming Languages (Resume)
  {
    id: 'java',
    name: 'Java',
    category: 'Programming Languages',
    source: 'Resume',
    role: 'Object-oriented programming, desktop tooling, and procedural graphics coursework & projects.',
    usedIn: [
      { label: 'Text to Handwritten', slug: 'text-to-handwritten' },
      { label: 'Plagiarism Detector Pro' },
    ],
    orbitRing: 1,
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Programming Languages',
    source: 'Resume',
    role: 'Backend scripting, APIs, and hackathon prototyping.',
    usedIn: [
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'BusPass' },
    ],
    orbitRing: 1,
  },
  {
    id: 'c',
    name: 'C',
    category: 'Programming Languages',
    source: 'Resume',
    role: 'Foundational systems programming, pointers, and structured problem solving in B.Tech Computer Engineering.',
    usedIn: [{ label: 'B.Tech Computer Engineering' }],
    orbitRing: 1,
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'Programming Languages',
    source: 'Resume',
    role: 'Data structures, algorithms, and object-oriented programming coursework.',
    usedIn: [{ label: 'B.Tech Computer Engineering' }],
    orbitRing: 1,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Programming Languages',
    source: 'Resume',
    role: 'Interactive frontend logic, web prototypes, and hackathon builds.',
    usedIn: [
      { label: 'Aegis 3.0', slug: 'aegis-sustainable-enviro' },
      { label: 'MumbAIR', slug: 'mumbair-prototype' },
      { label: 'Agentic Placement', slug: 'agentic-placement-intelligence' },
    ],
    orbitRing: 1,
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'Programming Languages',
    source: 'Resume',
    role: 'Semantic document structure and responsive web interfaces.',
    usedIn: [
      { label: 'Aegis 3.0', slug: 'aegis-sustainable-enviro' },
      { label: 'MumbAIR', slug: 'mumbair-prototype' },
      { label: 'SkinIQ Prototype' },
    ],
    orbitRing: 1,
  },
  {
    id: 'sql-basic',
    name: 'SQL (Basic)',
    category: 'Programming Languages',
    source: 'Resume',
    role: 'Basic relational querying and table modeling across academic and hackathon projects.',
    usedIn: [
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'Agentic Placement', slug: 'agentic-placement-intelligence' },
    ],
    orbitRing: 1,
  },

  // Tools & Technologies (Resume)
  {
    id: 'wordpress',
    name: 'WordPress',
    category: 'Tools & Technologies',
    source: 'Resume',
    role: 'Designed, developed, and deployed 3 responsive client business websites in 2023 including Samartha Enterprises and Siddhi Computer System.',
    usedIn: [{ label: 'Freelance Web Developer (2023)' }],
    orbitRing: 2,
  },
  {
    id: 'canva',
    name: 'Canva',
    category: 'Tools & Technologies',
    source: 'Resume',
    role: 'Visual layouts, presentation decks, and product graphics.',
    usedIn: [{ label: 'Hackathons & Client Work' }],
    orbitRing: 2,
  },
  {
    id: 'git-github',
    name: 'Git / GitHub',
    category: 'Tools & Technologies',
    source: 'Resume',
    role: 'Version control, repository maintenance, and collaborative hackathon codebases.',
    usedIn: [{ label: 'github.com/nimeshsurvegg-lgtm' }],
    orbitRing: 2,
  },
  {
    id: 'autocad',
    name: 'AutoCAD',
    category: 'Tools & Technologies',
    source: 'Resume',
    role: 'Engineering drafting and technical drawing fundamentals.',
    usedIn: [{ label: 'Engineering Coursework' }],
    orbitRing: 2,
  },
  {
    id: 'ai-productivity-tools',
    name: 'AI Productivity Tools',
    category: 'Tools & Technologies',
    source: 'Resume',
    role: 'Leveraging AI assistants and workflows to accelerate research, documentation, and rapid prototyping.',
    usedIn: [{ label: 'Hackathons & Learning Workflows' }],
    orbitRing: 2,
  },

  // Core Competencies (Resume)
  {
    id: 'fullstack-concepts',
    name: 'Full-Stack Web Concepts',
    category: 'Core Competencies',
    source: 'Resume',
    role: 'Connecting frontend UI, backend APIs, and persistent storage across hackathon and workshop builds.',
    usedIn: [
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'Ascendr AI', slug: 'ascendr-ai' },
    ],
    orbitRing: 3,
  },
  {
    id: 'technical-documentation',
    name: 'Technical Documentation',
    category: 'Core Competencies',
    source: 'Resume',
    role: 'Writing clear READMEs, architecture guides, and structured engineering specifications.',
    usedIn: [
      { label: 'WriteUp Pro', slug: 'writeuppro-antipaste' },
      { label: 'MumbAIR', slug: 'mumbair-prototype' },
    ],
    orbitRing: 3,
  },
  {
    id: 'responsive-ui-ux',
    name: 'Responsive UI/UX',
    category: 'Core Competencies',
    source: 'Resume',
    role: 'Cross-browser desktop and mobile responsiveness across client websites and web apps.',
    usedIn: [
      { label: 'Freelance Client Sites (2023)' },
      { label: 'Aegis 3.0', slug: 'aegis-sustainable-enviro' },
    ],
    orbitRing: 3,
  },
  {
    id: 'prompt-engineering',
    name: 'Prompt Engineering',
    category: 'Core Competencies',
    source: 'Resume',
    role: 'Structuring clear prompts and evaluation criteria for AI-assisted workflows and prototypes.',
    usedIn: [{ label: 'Ascendr AI', slug: 'ascendr-ai' }],
    orbitRing: 3,
  },
];
