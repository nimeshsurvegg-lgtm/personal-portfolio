import { PROFILE } from '../data/profile';
import { FEATURED_PROJECTS } from '../data/projects';

export type WorldDistrictId =
  | 'spawn'
  | 'projects'
  | 'skills'
  | 'campus'
  | 'achievements'
  | 'career'
  | 'contact';

export interface WorldLandmark {
  id: string;
  district: WorldDistrictId;
  title: string;
  subtitle: string;
  prompt: string;
  x: number;
  z: number;
  interactRadius: number;
  accent: string;
  kind: 'spawn' | 'project' | 'skills' | 'campus' | 'achievements' | 'career' | 'contact';
  projectSlug?: string;
}

export interface WorldQuest {
  id: string;
  code: string;
  title: string;
  description: string;
  district: WorldDistrictId;
}

export interface KnowledgeToken {
  id: string;
  x: number;
  z: number;
  title: string;
  fact: string;
}

export const WORLD_QUESTS: WorldQuest[] = [
  {
    id: 'q1',
    code: 'QUEST 01',
    title: 'Explore the Spawn Village',
    description: 'Inspect the Nimesh Surve Welcome Monument in Spawn Plaza.',
    district: 'spawn',
  },
  {
    id: 'q2',
    code: 'QUEST 02',
    title: 'Discover My Projects',
    description: 'Approach and inspect a building in Project City.',
    district: 'projects',
  },
  {
    id: 'q3',
    code: 'QUEST 03',
    title: 'Visit the Skill Forge',
    description: 'Inspect the terminals and workbenches at The Skill Forge.',
    district: 'skills',
  },
  {
    id: 'q4',
    code: 'QUEST 04',
    title: 'Explore the Academic Campus',
    description: 'Visit Xavier Institute of Engineering, DG Ruparel, or Antonio da Silva.',
    district: 'campus',
  },
  {
    id: 'q5',
    code: 'QUEST 05',
    title: 'Discover the Achievement Hall',
    description: 'Inspect the trophy pedestals inside Achievement Hall.',
    district: 'achievements',
  },
  {
    id: 'q6',
    code: 'QUEST 06',
    title: 'Unlock the Contact Portal',
    description: 'Reach the Northern Contact Beacon to connect or send a message.',
    district: 'contact',
  },
];

export const WORLD_LANDMARKS: WorldLandmark[] = [
  {
    id: 'spawn-plaza',
    district: 'spawn',
    title: 'SPAWN VILLAGE // WELCOME MONUMENT',
    subtitle: 'Welcome to my digital world.',
    prompt: 'Press E to inspect Welcome Monument',
    x: 0,
    z: 0,
    interactRadius: 6.5,
    accent: '#E85D2A',
    kind: 'spawn',
  },
  {
    id: 'proj-aegis',
    district: 'projects',
    title: 'AEGIS — SUSTAINABLE ENVIRO TOWER',
    subtitle: 'Pixxel 2.0 Hackathon (9th Place, Tied)',
    prompt: 'Press E to explore Aegis 3.0',
    x: -20,
    z: -22,
    interactRadius: 6.8,
    accent: '#2D6A4F',
    kind: 'project',
    projectSlug: 'aegis-sustainable-enviro',
  },
  {
    id: 'proj-ascendr',
    district: 'projects',
    title: 'ASCENDR — AI CAREER INTELLIGENCE LAB',
    subtitle: 'Autonomous Student Career OS',
    prompt: 'Press E to explore Ascendr AI',
    x: 20,
    z: -22,
    interactRadius: 6.8,
    accent: '#D9A441',
    kind: 'project',
    projectSlug: 'ascendr-ai',
  },
  {
    id: 'proj-writeuppro',
    district: 'projects',
    title: 'WRITEUP PRO — ACADEMIC TECH CAMPUS',
    subtitle: 'Hackdevengers 1.0 Hackathon',
    prompt: 'Press E to explore WriteUp Pro',
    x: -28,
    z: -6,
    interactRadius: 6.8,
    accent: '#E85D2A',
    kind: 'project',
    projectSlug: 'writeuppro-antipaste',
  },
  {
    id: 'proj-placement',
    district: 'projects',
    title: 'AGENTIC PLACEMENT — COMMAND CENTER',
    subtitle: 'Evidence-Driven Campus Placement Platform',
    prompt: 'Press E to explore Agentic Placement',
    x: 28,
    z: -6,
    interactRadius: 6.8,
    accent: '#E85D2A',
    kind: 'project',
    projectSlug: 'agentic-placement-intelligence',
  },
  {
    id: 'proj-mumbair',
    district: 'projects',
    title: 'MUMBAIR — ENVIRONMENTAL OBSERVATORY',
    subtitle: '24-Ward Mumbai AQI & Municipal Suite',
    prompt: 'Press E to explore MumbAIR',
    x: 0,
    z: -32,
    interactRadius: 6.8,
    accent: '#38BDF8',
    kind: 'project',
    projectSlug: 'mumbair-prototype',
  },
  {
    id: 'skill-forge',
    district: 'skills',
    title: 'THE SKILL FORGE',
    subtitle: 'Verified Resume Languages, Tools & Competencies',
    prompt: 'Press E to inspect The Skill Forge',
    x: 26,
    z: 16,
    interactRadius: 7.2,
    accent: '#D9A441',
    kind: 'skills',
  },
  {
    id: 'academic-campus',
    district: 'campus',
    title: 'ACADEMIC CAMPUS',
    subtitle: 'XIE Mumbai · DG Ruparel · Dr. Antonio da Silva',
    prompt: 'Press E to explore Academic Campus',
    x: -26,
    z: 18,
    interactRadius: 7.5,
    accent: '#D9A441',
    kind: 'campus',
  },
  {
    id: 'achievement-hall',
    district: 'achievements',
    title: 'ACHIEVEMENT HALL',
    subtitle: 'Hackathons & Verified Milestones',
    prompt: 'Press E to inspect Achievement Hall',
    x: 0,
    z: 28,
    interactRadius: 7.0,
    accent: '#E85D2A',
    kind: 'achievements',
  },
  {
    id: 'career-portal',
    district: 'career',
    title: 'CAREER PORTAL // FUTURE AMBITIONS',
    subtitle: 'Engineering Direction & Open Opportunities',
    prompt: 'Press E to open Career Portal',
    x: 24,
    z: 34,
    interactRadius: 6.5,
    accent: '#38BDF8',
    kind: 'career',
  },
  {
    id: 'contact-portal',
    district: 'contact',
    title: 'CONTACT PORTAL // NORTHERN BEACON',
    subtitle: 'Direct Email, LinkedIn, GitHub & Resume',
    prompt: 'Press E to unlock Contact Portal',
    x: 0,
    z: -48,
    interactRadius: 6.8,
    accent: '#E85D2A',
    kind: 'contact',
  },
];

export const KNOWLEDGE_TOKENS: KnowledgeToken[] = [
  {
    id: 'tok-1',
    x: -9,
    z: -10,
    title: 'B.Tech Computer Engineering',
    fact: 'Currently in 2nd Year at Xavier Institute of Engineering, Mahim, Mumbai with a 8.55 CGPA.',
  },
  {
    id: 'tok-2',
    x: 10,
    z: -10,
    title: 'Freelance Foundations (2023)',
    fact: 'Delivered 3 responsive WordPress business websites including Samartha Enterprises and Siddhi Computer System.',
  },
  {
    id: 'tok-3',
    x: -14,
    z: -29,
    title: 'Pixxel 2.0 Hackathon',
    fact: 'Aegis 3.0 tied for 9th Place at Pixxel 2.0 with a Three.js 3D Living City and Digital Green Passport.',
  },
  {
    id: 'tok-4',
    x: 14,
    z: -29,
    title: 'Hackdevengers 1.0',
    fact: 'WriteUp Pro integrates an anti-paste telemetry editor, vector engineering canvas, and ReportLab A4 PDF exports.',
  },
  {
    id: 'tok-5',
    x: 0,
    z: -17,
    title: 'Official CPCB NAQI',
    fact: 'MumbAIR models 7 air pollutants across 24 Greater Mumbai municipal wards using CPCB breakpoint math.',
  },
  {
    id: 'tok-6',
    x: 20,
    z: 4,
    title: 'Resume Core Languages',
    fact: 'Listed on Resume: Java, Python, C, C++, JavaScript, HTML, and SQL (Basic).',
  },
  {
    id: 'tok-7',
    x: -16,
    z: 8,
    title: 'HSC Computer Science',
    fact: 'Completed 12th Computer Science at DG Ruparel College, Mumbai (2023–2025, 73.67%).',
  },
  {
    id: 'tok-8',
    x: -12,
    z: 27,
    title: 'SSC Milestone (93.40%)',
    fact: 'Graduated S.S.C (10th) from Dr. Antonio da Silva High School, Mumbai in March 2023 with 93.40%.',
  },
  {
    id: 'tok-9',
    x: 12,
    z: 28,
    title: 'Career Focus',
    fact: 'Seeking opportunities in Software Engineering, AI Engineering, Full-Stack Development, and Cloud Computing.',
  },
  {
    id: 'tok-10',
    x: 0,
    z: -41,
    title: 'Verified Channels',
    fact: `Reach Nimesh at ${PROFILE.email}, GitHub (@${PROFILE.githubUsername}), or ${PROFILE.linkedinHandle}.`,
  },
];

export const DISTRICT_LABELS: Record<WorldDistrictId, string> = {
  spawn: 'Spawn Village',
  projects: 'Project City',
  skills: 'The Skill Forge',
  campus: 'Academic Campus',
  achievements: 'Achievement Hall',
  career: 'Career Portal',
  contact: 'Contact Portal',
};

export function getProjectForLandmark(slug?: string) {
  return FEATURED_PROJECTS.find((p) => p.slug === slug);
}

export const CAREER_AMBITIONS = {
  headline: 'Future Direction & Engineering Ambitions',
  disclaimer:
    'These represent areas I am actively learning, exploring, and seeking opportunities in—not past titles.',
  interests: [
    'Software Engineering',
    'AI Engineering & Agentic Workflows',
    'Full-Stack Web Development',
    'Cloud Computing & Deployment',
    'Technical Research & Rapid Experimentation',
    'Engineering Internships',
    'Open-Source & Hackathon Collaboration',
  ],
};
