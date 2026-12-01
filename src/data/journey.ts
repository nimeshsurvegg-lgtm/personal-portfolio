export interface JourneyMilestone {
  id: string;
  period: string;
  kind: 'EDUCATION' | 'EXPERIENCE' | 'HACKATHON' | 'ENGINEERING';
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
}

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'ssc-2023',
    period: 'MARCH 2023',
    kind: 'EDUCATION',
    title: 'Secondary School Certificate (S.S.C – 10th)',
    subtitle: 'Dr. Antonio da Silva High School · Mumbai',
    description:
      'Completed secondary schooling with a 93.40% score, building early analytical discipline.',
    tags: ['Score: 93.40%', 'Mumbai'],
  },
  {
    id: 'freelance-2023',
    period: '2023',
    kind: 'EXPERIENCE',
    title: 'Freelance Web Developer (Self-Employed)',
    subtitle: 'Mumbai, Maharashtra · 3 Live Client Websites',
    description:
      'Designed, developed, and deployed 3 responsive WordPress business websites for local clients—including Samartha Enterprises and Siddhi Computer System—handling requirement gathering, domain setup, Hostinger hosting, and mobile responsiveness.',
    tags: ['WordPress', 'Hostinger', 'Client Delivery', 'siddhicomputersystem.com'],
  },
  {
    id: 'hsc-2023-2025',
    period: 'AUG 2023 — MAY 2025',
    kind: 'EDUCATION',
    title: 'Higher Secondary Certificate (H.S.C – 12th), Computer Science',
    subtitle: 'DG Ruparel College of Arts, Science and Commerce · Mumbai',
    description:
      'Focused on Computer Science fundamentals in junior college (73.67%), strengthening programming logic ahead of engineering studies.',
    tags: ['Computer Science', 'Score: 73.67%'],
  },
  {
    id: 'xie-2025',
    period: 'SEPT 2025 — PRESENT',
    kind: 'EDUCATION',
    title: 'B.Tech in Computer Engineering (2nd Year)',
    subtitle: 'Xavier Institute of Engineering · Mahim, Mumbai',
    description:
      'Currently a second-year Computer Engineering undergraduate maintaining a 8.55 CGPA while actively building full-stack, AI, and systems projects alongside coursework.',
    tags: ['CGPA: 8.55', 'B.Tech Computer Engineering'],
  },
  {
    id: 'july-2026',
    period: 'JULY 2026',
    kind: 'ENGINEERING',
    title: 'Algorithms, Java Graphics & Civic Telemetry',
    subtitle: 'GitHub Public Build Sprint',
    description:
      'Shipped foundational tools across multiple paradigms: MumbAIR (24-ward CPCB AQI & municipal ops), Text to Handwritten (Java AWT procedural graphics), Plagiarism Detector Pro (multithreaded Java Swing LCS), and SkinIQ.',
    tags: ['mumbair-prototype', 'text-to-handwritten', 'plagiarism-detector'],
  },
  {
    id: 'aug-2026-hackathons',
    period: 'AUGUST 2026',
    kind: 'HACKATHON',
    title: 'Hackdevengers 1.0 & Pixxel 2.0 Hackathon (9th Place, Tied)',
    subtitle: 'Competitive Product Sprints',
    description:
      'Built WriteUp Pro (React, TypeScript, FastAPI anti-paste academic platform) for Hackdevengers 1.0, and Aegis 3.0 (Three.js WebGL 3D Living City & Digital Green Passport) earning 9th Place (Tied) at Pixxel 2.0 Hackathon.',
    tags: ['WriteUp Pro', 'Aegis 3.0 · 9th Place Tied', 'Three.js', 'FastAPI'],
  },
  {
    id: 'nov-2026-ai',
    period: 'NOV 2026 — ONGOING',
    kind: 'ENGINEERING',
    title: 'Agentic AI & Multi-Tenant Career Systems',
    subtitle: 'Software Engineering & Cloud Direction',
    description:
      'Built Agentic Placement Intelligence (42-table SQLite + SHA-256 ledger) and Ascendr AI (Gemini + Tavily agent + V8 coding lab + CS simulators), while deepening Software Engineering and Cloud Computing skills.',
    tags: ['ascendr.ai', 'agentic-placement-intelligence', 'Cloud & Systems'],
  },
];
