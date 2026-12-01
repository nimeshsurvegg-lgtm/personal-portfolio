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
  y?: number;
  title: string;
  fact: string;
}

export interface WorldNpc {
  id: string;
  name: string;
  role: string;
  district: WorldDistrictId;
  x: number;
  y: number;
  z: number;
  accent: string;
  lines: string[];
}

export interface HiddenDiscovery {
  id: string;
  x: number;
  y: number;
  z: number;
  title: string;
  note: string;
}

export interface WorldCheckpoint {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
}

export interface WorldAchievement {
  id: string;
  title: string;
  description: string;
}

export const WORLD_QUESTS: WorldQuest[] = [
  {
    id: 'q1',
    code: 'QUEST 01',
    title: 'Explore Spawn Kingdom',
    description: 'Inspect the Welcome Monument or speak with Guide Byte in Spawn Kingdom.',
    district: 'spawn',
  },
  {
    id: 'q2',
    code: 'QUEST 02',
    title: 'Enter Project City',
    description: 'Step inside or inspect a project pavilion in Project City.',
    district: 'projects',
  },
  {
    id: 'q3',
    code: 'QUEST 03',
    title: 'Climb Skill Mountains',
    description: 'Inspect the terminals or complete the Challenge at Skill Mountains.',
    district: 'skills',
  },
  {
    id: 'q4',
    code: 'QUEST 04',
    title: 'Tour Academic Campus',
    description: 'Visit Xavier Institute of Engineering, DG Ruparel, and Antonio da Silva.',
    district: 'campus',
  },
  {
    id: 'q5',
    code: 'QUEST 05',
    title: 'Visit Achievement Kingdom',
    description: 'Inspect the verified trophies in Achievement Kingdom.',
    district: 'achievements',
  },
  {
    id: 'q6',
    code: 'QUEST 06',
    title: 'Unlock the Contact Portal',
    description: 'Reach the Northern Contact Portal and open the message terminal.',
    district: 'contact',
  },
];

export const WORLD_LANDMARKS: WorldLandmark[] = [
  {
    id: 'spawn-plaza',
    district: 'spawn',
    title: 'SPAWN KINGDOM // WELCOME MONUMENT',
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
    prompt: 'Press E to enter Aegis 3.0 Showcase',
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
    prompt: 'Press E to enter Ascendr AI Lab',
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
    prompt: 'Press E to enter WriteUp Pro Hall',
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
    prompt: 'Press E to enter Placement Command',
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
    prompt: 'Press E to enter MumbAIR Observatory',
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
    title: 'SKILL MOUNTAINS // TECH TERMINALS',
    subtitle: 'Verified Resume Skills & Summit Challenge',
    prompt: 'Press E to open Skill Mountains Terminal',
    x: 28,
    z: 16,
    interactRadius: 7.4,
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
    title: 'ACHIEVEMENT KINGDOM // TROPHY HALL',
    subtitle: 'Hackathons & Verified Milestones',
    prompt: 'Press E to inspect Trophy Hall',
    x: 0,
    z: 30,
    interactRadius: 7.0,
    accent: '#E85D2A',
    kind: 'achievements',
  },
  {
    id: 'career-portal',
    district: 'career',
    title: 'FUTURE FRONTIER // CAREER PORTAL',
    subtitle: 'Ambitions, Learning Direction & Open Roles',
    prompt: 'Press E to open Future Frontier Portal',
    x: 26,
    z: 36,
    interactRadius: 6.8,
    accent: '#38BDF8',
    kind: 'career',
  },
  {
    id: 'contact-portal',
    district: 'contact',
    title: 'CONTACT PORTAL // NORTHERN SANCTUARY',
    subtitle: 'Live Resend Email Terminal, LinkedIn, GitHub & Resume',
    prompt: 'Press E to unlock Contact Terminal',
    x: 0,
    z: -48,
    interactRadius: 6.8,
    accent: '#E85D2A',
    kind: 'contact',
  },
];

export const WORLD_NPCS: WorldNpc[] = [
  {
    id: 'npc-byte',
    name: 'Byte',
    role: 'Spawn Kingdom Guide',
    district: 'spawn',
    x: -4.6,
    y: 0.5,
    z: 3.4,
    accent: '#E85D2A',
    lines: [
      'Welcome to Nimesh’s Digital World! Every region here maps directly to Nimesh Surve’s verified engineering journey.',
      'Cross the wooden bridges north into Project City—each building has an opening doorway and an interactive showcase inside.',
      'Hold Shift to sprint, press V to toggle 3rd/1st-person view, and look for secret discoveries behind the waterfall and mountain tunnel!',
    ],
  },
  {
    id: 'npc-archivist',
    name: 'Archivist Mira',
    role: 'Campus Historian',
    district: 'campus',
    x: -20.5,
    y: 0.35,
    z: 15,
    accent: '#D9A441',
    lines: [
      'Welcome to Academic Campus! Nimesh is currently a second-year B.Tech Computer Engineering student at Xavier Institute of Engineering, Mumbai (CGPA 8.55).',
      'Before XIE, he studied Computer Science at DG Ruparel College (73.67%) after scoring 93.40% in SSC at Dr. Antonio da Silva High School.',
      'Press E near the central campus pavilion to inspect the full verified academic timeline.',
    ],
  },
  {
    id: 'npc-nova',
    name: 'Nova',
    role: 'Future Frontier Curator',
    district: 'career',
    x: 22.5,
    y: 0.4,
    z: 31.5,
    accent: '#38BDF8',
    lines: [
      'You made it through the Mountain Tunnel into Future Frontier!',
      'Everything displayed at this portal represents Nimesh’s active learning goals—Software Engineering, AI, Full-Stack Systems, and Cloud Computing—never inflated claims.',
      'Head north to the Contact Portal anytime to send him a real email via Resend!',
    ],
  },
];

export const KNOWLEDGE_TOKENS: KnowledgeToken[] = [
  {
    id: 'tok-1',
    x: -9,
    z: -9,
    title: 'B.Tech Computer Engineering',
    fact: '2nd Year at Xavier Institute of Engineering, Mahim, Mumbai with an 8.55 CGPA.',
  },
  {
    id: 'tok-2',
    x: 10,
    z: -9,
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
    fact: 'WriteUp Pro pairs an anti-paste telemetry editor with a vector canvas and ReportLab A4 PDF exports.',
  },
  {
    id: 'tok-5',
    x: 0,
    z: -18,
    title: 'Official CPCB NAQI',
    fact: 'MumbAIR models 7 air pollutants across 24 Greater Mumbai municipal wards using CPCB interpolation.',
  },
  {
    id: 'tok-6',
    x: 20,
    z: 6,
    title: 'Resume Core Languages',
    fact: 'Verified on Resume: Java, Python, C, C++, JavaScript, HTML, and SQL (Basic).',
  },
  {
    id: 'tok-7',
    x: -16,
    z: 8,
    title: 'HSC Computer Science',
    fact: 'Completed 12th Computer Science at DG Ruparel College, Mumbai (Aug 2023 – May 2025, 73.67%).',
  },
  {
    id: 'tok-8',
    x: -12,
    z: 27,
    title: 'SSC Milestone (93.40%)',
    fact: 'Graduated S.S.C (10th) from Dr. Antonio da Silva High School, Mumbai in March 2023.',
  },
  {
    id: 'tok-9',
    x: 10,
    z: 33,
    title: 'Mountain Tunnel Path',
    fact: 'Connecting Achievement Kingdom to Future Frontier—seeking internships in Software Engineering & Cloud.',
  },
  {
    id: 'tok-10',
    x: 0,
    z: -41,
    title: 'Direct Contact Channels',
    fact: `Email ${PROFILE.email}, GitHub (@${PROFILE.githubUsername}), or ${PROFILE.linkedinHandle}.`,
  },
];

export const HIDDEN_DISCOVERIES: HiddenDiscovery[] = [
  {
    id: 'disc-waterfall',
    x: -12,
    y: 0.4,
    z: -14,
    title: 'Secret Behind the Cascade',
    note: 'Nimesh started shipping production client websites in 2023—handling Hostinger hosting, domains, and mobile responsiveness directly for local businesses.',
  },
  {
    id: 'disc-summit',
    x: 33.5,
    y: 2.2,
    z: 18,
    title: 'Skill Mountain Summit',
    note: 'At the peak of Skill Mountains: Nimesh focuses on learning core Computer Engineering systems deeply alongside practical Cloud & AI tooling.',
  },
  {
    id: 'disc-tunnel',
    x: 15,
    y: 0.2,
    z: 33,
    title: 'Tunnel Echoes',
    note: 'Hidden insight: Several of Nimesh’s repositories include automated test suites, schema docs, and explicit verification scripts rather than bare UI mocks.',
  },
];

export const WORLD_CHECKPOINTS: WorldCheckpoint[] = [
  { id: 'cp-spawn', label: 'Spawn Kingdom Plaza', x: 0, y: 0.5, z: 6 },
  { id: 'cp-city', label: 'Project City Boulevard', x: 0, y: 0.15, z: -22 },
  { id: 'cp-achieve', label: 'Achievement Courtyard', x: 0, y: 0.35, z: 22 },
];

export const WORLD_ACHIEVEMENTS: WorldAchievement[] = [
  {
    id: 'ach-first',
    title: 'World Walker',
    description: 'Visited your first landmark inside Nimesh’s Digital World.',
  },
  {
    id: 'ach-architect',
    title: 'City Explorer',
    description: 'Inspected 3 or more Project City pavilions.',
  },
  {
    id: 'ach-lore',
    title: 'Lore Collector',
    description: 'Collected at least 5 Knowledge Tokens across the map.',
  },
  {
    id: 'ach-secret',
    title: 'Pathfinder',
    description: 'Uncovered a Hidden Discovery behind the waterfall, summit, or tunnel.',
  },
  {
    id: 'ach-master',
    title: 'Digital Voyager',
    description: 'Completed all 6 exploration quests across the kingdom.',
  },
];

export const SKILL_CHALLENGE_QUESTIONS = [
  {
    question: 'Which platform did Nimesh build for Hackdevengers 1.0 Hackathon with an anti-paste telemetry editor?',
    options: ['WriteUp Pro', 'SkinIQ', 'BusPass'],
    answerIndex: 0,
    explanation: 'WriteUp Pro combines React, TypeScript, and FastAPI with keystroke-burst & anti-paste integrity logging.',
  },
  {
    question: 'Which project earned 9th Place (Tied) at Pixxel 2.0 Hackathon with a Three.js 3D Living City?',
    options: ['MumbAIR', 'Aegis – Sustainable Enviro', 'Text to Handwritten'],
    answerIndex: 1,
    explanation: 'Aegis 3.0 features Three.js WebGL 3D Living City and Earth Pulse digital twins plus a Digital Green Passport.',
  },
  {
    question: 'Which programming languages are explicitly listed on Nimesh’s Resume?',
    options: [
      'Java, Python, C, C++, JavaScript, HTML, SQL (Basic)',
      'Rust, Go, Swift, Kotlin',
      'PHP, Ruby, Perl',
    ],
    answerIndex: 0,
    explanation: 'His Resume lists Java, Python, C, C++, JavaScript, HTML, and SQL (Basic).',
  },
];

export const DISTRICT_LABELS: Record<WorldDistrictId, string> = {
  spawn: 'Spawn Kingdom',
  projects: 'Project City',
  skills: 'Skill Mountains',
  campus: 'Academic Campus',
  achievements: 'Achievement Kingdom',
  career: 'Future Frontier',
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
