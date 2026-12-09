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
    title: 'Freelance Website Development',
    subtitle: 'Mumbai, Maharashtra · Client Delivery',
    description:
      'Designed and deployed 3 responsive WordPress business websites—including Samartha Enterprises and Siddhi Computer System—handling client requirements, domains, and hosting.',
    tags: ['WordPress', 'Hostinger', 'Client Websites'],
  },
  {
    id: 'hsc-2023-2025',
    period: 'AUG 2023 — MAY 2025',
    kind: 'EDUCATION',
    title: 'Higher Secondary Certificate (H.S.C – 12th), Computer Science',
    subtitle: 'DG Ruparel College of Arts, Science and Commerce · Mumbai',
    description:
      'Completed 12th Computer Science coursework (73.67%), strengthening programming fundamentals and analytical problem solving.',
    tags: ['Computer Science', 'Score: 73.67%'],
  },
  {
    id: 'xie-2025',
    period: 'SEPT 2025 — PRESENT',
    kind: 'EDUCATION',
    title: 'B.Tech in Computer Engineering',
    subtitle: 'Xavier Institute of Engineering · Mahim, Mumbai',
    description:
      'Pursuing undergraduate Computer Engineering studies (CGPA 8.55, subject to latest academic verification), pairing core CS fundamentals with hands-on software development.',
    tags: ['CGPA: 8.55', 'XIE Mumbai'],
  },
  {
    id: 'july-2026',
    period: 'JULY 2026',
    kind: 'ENGINEERING',
    title: 'Independent Software & Java Graphics Builds',
    subtitle: 'Desktop Utilities & Civic Prototypes',
    description:
      'Focused on algorithms, desktop tooling, and interactive mapping—moving from foundational programming exercises toward multi-module applications.',
    tags: ['Java Desktop', 'Geospatial UI', 'Algorithms'],
  },
  {
    id: 'aug-2026-hackathons',
    period: 'AUGUST 2026',
    kind: 'HACKATHON',
    title: 'Hackdevengers 1.0 & Pixxel 2.0 Hackathon',
    subtitle: 'Competitive Rapid Prototyping · 9th Place (Tied) at Pixxel 2.0',
    description:
      'Applied time-boxed sprint execution across educational technology and environmental 3D visualization challenges.',
    tags: ['Hackdevengers 1.0', 'Pixxel 2.0 · 9th Place Tied'],
  },
  {
    id: 'ai-career-development-hackathon-2026',
    period: 'NOVEMBER 2026',
    kind: 'HACKATHON',
    title: 'AI-Powered Career Development Hackathon',
    subtitle: 'November 2026',
    description: 'Participated in the AI-Powered Career Development Hackathon.',
    tags: ['AI', 'Career Development'],
  },
  {
    id: 'nexsorsha-ai-mi-internship',
    period: '30 NOV 2026 — 5 JAN 2027',
    kind: 'EXPERIENCE',
    title: 'AI & MI Intern',
    subtitle: 'Nexsorsha Technologies · AI & MI',
    description: 'Internship focused on AI & MI.',
    tags: ['Nexsorsha Technologies', 'AI & MI'],
  },
  {
    id: 'nov-2026-ai',
    period: 'NOV 2026 — ONGOING',
    kind: 'ENGINEERING',
    title: 'Full-Stack, AI-Assisted & Verification Systems',
    subtitle: 'Backend Architecture & Deployment Practice',
    description:
      'Expanded into relational database design, authenticated multi-role APIs, AI research integration, and live cloud deployments on Render and Vercel.',
    tags: ['Full-Stack APIs', 'Applied AI', 'Deployment'],
  },
];
