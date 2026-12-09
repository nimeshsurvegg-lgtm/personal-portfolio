import { PROFILE } from '../data/profile';
import { FEATURED_PROJECTS } from '../data/projects';

export type WorldDistrictId =
  | 'spawn'
  | 'city'
  | 'projects'
  | 'skills'
  | 'journey'
  | 'contact';

export interface WorldLandmark {
  id: string;
  district: WorldDistrictId;
  title: string;
  subtitle: string;
  prompt: string;
  x: number;
  z: number;
  warpY?: number;
  warpYaw?: number;
  interactRadius: number;
  accent: string;
  kind: 'spawn' | 'project' | 'skills' | 'journey' | 'contact';
  projectSlug?: string;
}

export interface WorldQuest {
  id: string;
  code: string;
  title: string;
  description: string;
  objective: string;
  target: number;
  rewardXp: number;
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
  district: WorldDistrictId;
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
    title: 'Origin Citadel',
    description: 'Meet Guide Byte or inspect the Grand Welcome Monument to unlock your journey.',
    objective: 'Find Guide Byte or activate the Citadel',
    target: 1,
    rewardXp: 125,
    district: 'spawn',
  },
  {
    id: 'q2',
    code: 'QUEST 02',
    title: 'Engineering City',
    description: 'Recover five Knowledge Tokens hidden along the Engineering City routes.',
    objective: 'Collect Knowledge Tokens',
    target: 5,
    rewardXp: 175,
    district: 'projects',
  },
  {
    id: 'q3',
    code: 'QUEST 03',
    title: 'Explore All 6 Projects',
    description: 'Visit every Project Island and uncover the systems behind Nimesh’s featured builds.',
    objective: 'Survey the 6 Project Islands',
    target: 6,
    rewardXp: 300,
    district: 'projects',
  },
  {
    id: 'q4',
    code: 'QUEST 04',
    title: 'Ascend Skill Kingdom',
    description: 'Reach Skill Kingdom or prove your engineering knowledge in the skill trial.',
    objective: 'Reach the summit or clear the Skill Trial',
    target: 1,
    rewardXp: 200,
    district: 'skills',
  },
  {
    id: 'q5',
    code: 'QUEST 05',
    title: 'Walk Journey Path',
    description: 'Follow the trail and meet Archivist Mira to unlock the story behind the builds.',
    objective: 'Meet Mira or inspect the Journey Path',
    target: 1,
    rewardXp: 175,
    district: 'journey',
  },
  {
    id: 'q6',
    code: 'QUEST 06',
    title: 'Contact Observatory',
    description: 'Reach the Northern Observatory and activate its signal beacon.',
    objective: 'Reach the terminal or meet Signal Nova',
    target: 1,
    rewardXp: 250,
    district: 'contact',
  },
];

export const WORLD_LANDMARKS: WorldLandmark[] = [
  {
    id: 'spawn-plaza',
    district: 'spawn',
    title: "ORIGIN // NIMESH'S DIGITAL UNIVERSE",
    subtitle: 'Central Spawn Island & Welcome Archway',
    prompt: 'Press E to inspect Origin Monument',
    x: 0,
    z: 0,
    warpY: 0.55,
    interactRadius: 6.5,
    accent: '#E85D2A',
    kind: 'spawn',
  },
  {
    id: 'proj-writeuppro',
    district: 'projects',
    title: 'WRITEUP PRO',
    subtitle: 'Academic Manuscript Hall & Integrity Library',
    prompt: 'Press E to inspect WriteUp Pro',
    x: -24,
    z: -18,
    warpY: 0.35,
    interactRadius: 6.6,
    accent: '#E85D2A',
    kind: 'project',
    projectSlug: 'writeuppro-antipaste',
  },
  {
    id: 'proj-aegis',
    district: 'projects',
    title: 'AEGIS SUSTAINABLE ENVIRO',
    subtitle: 'Living Eco-Sanctuary & Earth Dome',
    prompt: 'Press E to inspect Aegis Sustainable Enviro',
    x: -18,
    z: -32,
    warpY: 0.35,
    interactRadius: 6.6,
    accent: '#2D6A4F',
    kind: 'project',
    projectSlug: 'aegis-sustainable-enviro',
  },
  {
    id: 'proj-ascendr',
    district: 'projects',
    title: 'ASCENDR.AI',
    subtitle: 'Futuristic Career Academy Citadel',
    prompt: 'Press E to inspect Ascendr.AI',
    x: 18,
    z: -32,
    warpY: 0.35,
    interactRadius: 6.6,
    accent: '#D9A441',
    kind: 'project',
    projectSlug: 'ascendr-ai',
  },
  {
    id: 'proj-placement',
    district: 'projects',
    title: 'AGENTIC PLACEMENT INTELLIGENCE',
    subtitle: 'Institutional Verification & Ledger Tower',
    prompt: 'Press E to inspect Agentic Placement',
    x: 24,
    z: -18,
    warpY: 0.35,
    interactRadius: 6.6,
    accent: '#E85D2A',
    kind: 'project',
    projectSlug: 'agentic-placement-intelligence',
  },
  {
    id: 'proj-mumbair',
    district: 'projects',
    title: 'MUMBAIR',
    subtitle: 'Coastal Civic Observatory & Sea-Link Span',
    prompt: 'Press E to inspect MumbAIR',
    x: 0,
    z: -28,
    warpY: 0.35,
    interactRadius: 6.6,
    accent: '#38BDF8',
    kind: 'project',
    projectSlug: 'mumbair-prototype',
  },
  {
    id: 'proj-handwritten',
    district: 'projects',
    title: 'TEXT TO HANDWRITTEN',
    subtitle: 'Typography & Manuscript Workshop',
    prompt: 'Press E to inspect Text to Handwritten',
    x: -28,
    z: -4,
    warpY: 0.35,
    interactRadius: 6.6,
    accent: '#E85D2A',
    kind: 'project',
    projectSlug: 'text-to-handwritten',
  },
  {
    id: 'skill-kingdom',
    district: 'skills',
    title: 'SKILL KINGDOM // 5 ENGINEERING CITADELS',
    subtitle: 'Programming · Frontend · Backend · Databases · Interactive Tech',
    prompt: 'Press E to explore Skill Kingdom',
    x: 28,
    z: 16,
    warpY: 0.85,
    interactRadius: 7.5,
    accent: '#D9A441',
    kind: 'skills',
  },
  {
    id: 'journey-path',
    district: 'journey',
    title: 'JOURNEY PATH // ENGINEERING TIMELINE',
    subtitle: 'Education · Freelance Websites · Hackathons · Growth',
    prompt: 'Press E to explore Journey Path',
    x: -24,
    z: 18,
    warpY: 0.4,
    interactRadius: 7.5,
    accent: '#D9A441',
    kind: 'journey',
  },
  {
    id: 'contact-observatory',
    district: 'contact',
    title: 'CONTACT OBSERVATORY // SKYWARD CITADEL',
    subtitle: 'Direct Email, GitHub, LinkedIn & Portfolio Return',
    prompt: 'Press E to enter Contact Observatory',
    x: 0,
    z: -48,
    warpY: 0.85,
    interactRadius: 7.0,
    accent: '#38BDF8',
    kind: 'contact',
  },
];

export const WORLD_NPCS: WorldNpc[] = [
  {
    id: 'npc-byte',
    name: 'Guide Byte',
    role: 'Universe Navigator',
    district: 'spawn',
    x: -4.8,
    y: 0.55,
    z: 3.8,
    accent: '#E85D2A',
    lines: [
      "Welcome to Nimesh's Digital Universe! This multi-island world maps Nimesh Surve's real engineering journey, projects, and toolkit.",
      'Head north across the skybridge into Engineering City to visit all 6 Project Islands, east to climb Skill Kingdom, or west along Journey Path.',
      'Press M anytime to open the Universe Atlas for guided fast travel, V to switch 1st/3rd person view, or Shift to sprint!',
    ],
  },
  {
    id: 'npc-mira',
    name: 'Archivist Mira',
    role: 'Journey Path Curator',
    district: 'journey',
    x: -18.5,
    y: 0.4,
    z: 16.5,
    accent: '#D9A441',
    lines: [
      'Welcome along Journey Path! Nimesh is a Computer Engineering undergraduate at Xavier Institute of Engineering, Mumbai (CGPA 8.55).',
      'He began shipping WordPress websites for local businesses in 2023 before progressing to full-stack platforms, relational databases, and 2026 hackathons.',
      'Step onto the Journey Path monument nearby to inspect the full verified progression.',
    ],
  },
  {
    id: 'npc-nova',
    name: 'Signal Nova',
    role: 'Observatory Operator',
    district: 'contact',
    x: 4.2,
    y: 0.85,
    z: -44.5,
    accent: '#38BDF8',
    lines: [
      'You reached the Northern Contact Observatory overlooking Engineering City!',
      'Nimesh is open to software engineering internships, full-stack opportunities, applied AI collaborations, and technical builds.',
      'Activate the Observatory terminal to send an email directly via the server Resend integration or return to the portfolio.',
    ],
  },
];

export const KNOWLEDGE_TOKENS: KnowledgeToken[] = [
  {
    id: 'tok-1',
    x: 0,
    z: -10,
    y: 1.5,
    title: 'Engineering City Avenue',
    fact: 'Connecting all 6 featured projects across structured islands, elevated skybridges, and glowing data conduits.',
  },
  {
    id: 'tok-2',
    x: -11,
    z: -24,
    y: 1.35,
    title: 'Pixxel 2.0 Hackathon',
    fact: 'Aegis Sustainable Enviro earned 9th Place (Tied) combining Three.js 3D scenes, Leaflet maps, and Digital Green Passport concepts.',
  },
  {
    id: 'tok-3',
    x: 11,
    z: -24,
    y: 1.35,
    title: 'Applied AI Research',
    fact: 'Ascendr.AI combines Google Gemini (gemini-2.0-flash) and Tavily live search with deterministic CS interactive simulators.',
  },
  {
    id: 'tok-4',
    x: -17,
    z: -10,
    y: 1.35,
    title: 'WriteUp Pro Architecture',
    fact: 'Pairs a React 19 + TypeScript editor and Engineering Vector Canvas with Python FastAPI, SQLite, and ReportLab A4 PDF exports.',
  },
  {
    id: 'tok-5',
    x: 17,
    z: -10,
    y: 1.35,
    title: 'Evidence-Backed Records',
    fact: 'Agentic Placement models 42 relational SQLite tables, RBAC portals, and a SHA-256 hash-chained audit ledger.',
  },
  {
    id: 'tok-6',
    x: -22,
    z: -4,
    y: 1.35,
    title: 'Pure Java 2D Graphics',
    fact: 'Text to Handwritten uses Java AWT Graphics2D, BufferedImage, and AffineTransform shear + jitter to produce natural handwritten pages.',
  },
  {
    id: 'tok-7',
    x: 0,
    z: -20,
    y: 1.5,
    title: 'CPCB NAQI Math',
    fact: 'MumbAIR calculates 7-pollutant CPCB breakpoint AQI across 24 Greater Mumbai wards with transparent Copernicus CAMS provenance.',
  },
  {
    id: 'tok-8',
    x: 18,
    z: 10,
    y: 1.35,
    title: '5 Engineering Domains',
    fact: 'Skill Kingdom spans Programming Languages, Frontend, Backend, Databases, and Interactive Technologies.',
  },
  {
    id: 'tok-9',
    x: -14,
    z: 14,
    y: 1.35,
    title: 'Freelance Roots (2023)',
    fact: 'Delivered 3 responsive WordPress business websites for local Mumbai clients before starting B.Tech Computer Engineering.',
  },
  {
    id: 'tok-10',
    x: -10,
    z: 27,
    y: 1.35,
    title: 'Engineering Documentation',
    fact: 'Consistent emphasis on clear API specs, database schemas, and automated verification suites across projects.',
  },
  {
    id: 'tok-11',
    x: 12,
    z: 28,
    y: 1.35,
    title: 'Desktop & Workshop Builds',
    fact: 'Built Plagiarism Detector Pro (Java Swing LCS), BusPass (Flask OTP), and SkinIQ alongside featured web apps.',
  },
  {
    id: 'tok-12',
    x: 0,
    z: -40,
    y: 1.5,
    title: 'Direct Contact Channels',
    fact: `Connect via ${PROFILE.email}, github.com/${PROFILE.githubUsername}, or ${PROFILE.linkedinHandle}.`,
  },
];

export const HIDDEN_DISCOVERIES: HiddenDiscovery[] = [
  {
    id: 'disc-waterfall',
    x: -12,
    y: 0.45,
    z: -14,
    title: 'Crystal Behind the Cascade',
    note: 'Hidden grotto insight: Nimesh built his first production client sites in 2023 managing domain setup, Hostinger hosting, and mobile responsiveness end-to-end.',
  },
  {
    id: 'disc-summit',
    x: 34,
    y: 2.35,
    z: 17,
    title: 'Skill Kingdom Summit',
    note: 'Summit beacon unlocked: Continuous practice across Java, Python, TypeScript, SQL, FastAPI, Node.js, and Three.js.',
  },
  {
    id: 'disc-skyisland',
    x: 0,
    y: 0.45,
    z: 30,
    title: 'Southern Sanctuary Arch',
    note: 'Built to connect storytelling with real code—every showcased project links directly to its full repository and technical case study.',
  },
  {
    id: 'disc-observatory',
    x: -5.5,
    y: 0.9,
    z: -49.5,
    title: 'Northern Telemetry Relic',
    note: 'Signal relay active: Server-side Resend contact pipelines and verified routes protect personal email delivery with zero ad tracking.',
  },
];

export const WORLD_CHECKPOINTS: WorldCheckpoint[] = [
  { id: 'cp-spawn', label: 'Origin Spawn Plaza', district: 'spawn', x: 0, y: 0.55, z: 7 },
  { id: 'cp-city', label: 'Engineering City Boulevard', district: 'projects', x: 0, y: 0.15, z: -20 },
  { id: 'cp-skills', label: 'Skill Kingdom Courtyard', district: 'skills', x: 22, y: 0.15, z: 16 },
  { id: 'cp-journey', label: 'Journey Path Grove', district: 'journey', x: -16, y: 0.15, z: 18 },
  { id: 'cp-contact', label: 'Contact Observatory', district: 'contact', x: 0, y: 0.85, z: -43 },
];

export const WORLD_ACHIEVEMENTS: WorldAchievement[] = [
  {
    id: 'ach-first',
    title: 'Universe Traveler',
    description: "Inspected your first landmark inside Nimesh's Digital Universe.",
  },
  {
    id: 'ach-architect',
    title: 'Island Architect',
    description: 'Explored 3 or more Project Islands across Engineering City.',
  },
  {
    id: 'ach-lore',
    title: 'Knowledge Seeker',
    description: 'Collected at least 6 Knowledge Tokens across the universe.',
  },
  {
    id: 'ach-secret',
    title: 'Secret Pathfinder',
    description: 'Uncovered a hidden discovery crystal across waterfalls, summits, or arches.',
  },
  {
    id: 'ach-master',
    title: 'Universe Voyager',
    description: 'Completed all 6 exploration quests across every district.',
  },
];

export const SKILL_CHALLENGE_QUESTIONS = [
  {
    question: 'Which backend stack and database does WriteUp Pro actually run in code?',
    options: ['Python FastAPI + SQLite', 'Ruby on Rails + MongoDB', 'PHP + MySQL'],
    answerIndex: 0,
    explanation: 'WriteUp Pro uses Python FastAPI routers (/api/v1) backed by SQLite (writeuppro.db) and ReportLab PDF exports.',
  },
  {
    question: 'Which project earned 9th Place (Tied) at Pixxel 2.0 Hackathon?',
    options: ['MumbAIR', 'Aegis Sustainable Enviro', 'Text to Handwritten'],
    answerIndex: 1,
    explanation: 'Aegis Sustainable Enviro combines Three.js 3D scenes, Leaflet recycling maps, and a Digital Green Passport.',
  },
  {
    question: 'How does Text to Handwritten create natural variation without AI image generation?',
    options: [
      'Diffusion models in the cloud',
      'Java AWT Graphics2D & AffineTransform shear/jitter geometry',
      'Static CSS filter overlays',
    ],
    answerIndex: 1,
    explanation: 'Pure Java AWT applies AffineTransform slant, randomized glyph baseline jitter, and procedural paper sheets.',
  },
];

export const DISTRICT_LABELS: Record<WorldDistrictId, string> = {
  spawn: 'Origin Island',
  city: 'Engineering City',
  projects: 'Project Islands',
  skills: 'Skill Kingdom',
  journey: 'Journey Path',
  contact: 'Contact Observatory',
};

export const UNIVERSE_WELCOME = {
  heading: "WELCOME TO NIMESH'S DIGITAL UNIVERSE",
  subheading: 'A world built around the projects, technologies and ideas that shape my engineering journey.',
};

export function getProjectForLandmark(slug?: string) {
  return FEATURED_PROJECTS.find((p) => p.slug === slug);
}
