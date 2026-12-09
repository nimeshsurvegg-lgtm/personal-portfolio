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
  { id: 'q1', code: 'TASK 01', title: 'Open My Profile', description: 'Find the Profile app and meet Nimesh.', objective: 'Open the Profile app', target: 1, rewardXp: 100, district: 'spawn' },
  { id: 'q2', code: 'TASK 02', title: 'Try Three Apps', description: 'Pick any three project apps from the home screen.', objective: 'Explore project apps', target: 3, rewardXp: 150, district: 'projects' },
  { id: 'q3', code: 'TASK 03', title: 'Collect Six Quick Facts', description: 'Pick up the glowing fact chips to learn what Nimesh has built.', objective: 'Collect fact chips', target: 6, rewardXp: 175, district: 'projects' },
  { id: 'q4', code: 'TASK 04', title: 'Check the Skills App', description: 'Open the skills app to see Nimesh’s toolkit and try the mini challenge.', objective: 'Open the Skills app', target: 1, rewardXp: 125, district: 'skills' },
  { id: 'q5', code: 'TASK 05', title: 'Scroll the Timeline', description: 'Open the timeline app to discover Nimesh’s education and experience.', objective: 'Open the Timeline app', target: 1, rewardXp: 125, district: 'journey' },
  { id: 'q6', code: 'TASK 06', title: 'Say Hello Online', description: 'Visit LinkedIn and GitHub, then follow or connect from those profiles.', objective: 'Open LinkedIn and GitHub', target: 2, rewardXp: 200, district: 'contact' },
];

export const WORLD_LANDMARKS: WorldLandmark[] = [
  {
    id: 'spawn-plaza', district: 'spawn', title: 'PROFILE APP',
    subtitle: 'Meet Nimesh · Computer Engineering · Mumbai',
    prompt: 'Press E to open Profile', x: 0, z: 25, warpY: 0.35,
    interactRadius: 6.5, accent: '#38BDF8', kind: 'spawn',
  },
  {
    id: 'proj-writeuppro', district: 'projects', title: 'WRITEUP PRO',
    subtitle: 'AI assisted academic writing app', prompt: 'Press E to open WriteUp Pro',
    x: -18, z: -15, warpY: 0.2, interactRadius: 5.6, accent: '#A78BFA',
    kind: 'project', projectSlug: 'writeuppro-antipaste',
  },
  {
    id: 'proj-aegis', district: 'projects', title: 'AEGIS',
    subtitle: 'Environmental monitoring app', prompt: 'Press E to open Aegis',
    x: -6, z: -15, warpY: 0.2, interactRadius: 5.6, accent: '#34D399',
    kind: 'project', projectSlug: 'aegis-sustainable-enviro',
  },
  {
    id: 'proj-ascendr', district: 'projects', title: 'ASCENDR.AI',
    subtitle: 'AI powered career development app', prompt: 'Press E to open Ascendr.AI',
    x: 6, z: -15, warpY: 0.2, interactRadius: 5.6, accent: '#FBBF24',
    kind: 'project', projectSlug: 'ascendr-ai',
  },
  {
    id: 'proj-placement', district: 'projects', title: 'PLACEMENT',
    subtitle: 'Verified campus placement platform', prompt: 'Press E to open Placement',
    x: 18, z: -15, warpY: 0.2, interactRadius: 5.6, accent: '#FB7185',
    kind: 'project', projectSlug: 'agentic-placement-intelligence',
  },
  {
    id: 'proj-mumbair', district: 'projects', title: 'MUMBAIR',
    subtitle: 'Air quality insights for Mumbai', prompt: 'Press E to open MumbAIR',
    x: -6, z: 2, warpY: 0.2, interactRadius: 5.6, accent: '#22D3EE',
    kind: 'project', projectSlug: 'mumbair-prototype',
  },
  {
    id: 'proj-handwritten', district: 'projects', title: 'HANDWRITTEN',
    subtitle: 'Turn typed text into handwriting', prompt: 'Press E to open Handwritten',
    x: 6, z: 2, warpY: 0.2, interactRadius: 5.6, accent: '#FB923C',
    kind: 'project', projectSlug: 'text-to-handwritten',
  },
  {
    id: 'skill-kingdom', district: 'skills', title: 'SKILLS APP',
    subtitle: 'Languages · Full stack · Databases · Interactive tech',
    prompt: 'Press E to open Skills', x: 19, z: 24, warpY: 0.2,
    interactRadius: 6.5, accent: '#FBBF24', kind: 'skills',
  },
  {
    id: 'journey-path', district: 'journey', title: 'TIMELINE APP',
    subtitle: 'Education · Freelance work · Hackathons · Growth',
    prompt: 'Press E to open Timeline', x: -19, z: 24, warpY: 0.2,
    interactRadius: 6.5, accent: '#A78BFA', kind: 'journey',
  },
  {
    id: 'contact-observatory', district: 'contact', title: 'CONNECT APP',
    subtitle: 'LinkedIn · GitHub · Email · Resume',
    prompt: 'Press E to open Connect', x: 0, z: -32, warpY: 0.2,
    interactRadius: 6.5, accent: '#38BDF8', kind: 'contact',
  },
];

export const WORLD_NPCS: WorldNpc[] = [
  {
    id: 'npc-byte', name: 'Pixel', role: 'Phone Guide', district: 'spawn',
    x: -4, y: 0.2, z: 26, accent: '#38BDF8',
    lines: [
      "Welcome inside Nimesh’s phone! Each bright icon opens a real part of his profile.",
      'Explore three project apps, collect the fact chips, then visit Skills and Timeline.',
      'Open Connect when you are ready to find LinkedIn, GitHub, email, and the resume.',
    ],
  },
  {
    id: 'npc-mira', name: 'Mira', role: 'Timeline Guide', district: 'journey',
    x: -21, y: 0.2, z: 25, accent: '#A78BFA',
    lines: [
      'This timeline follows Nimesh from school to Computer Engineering at Xavier Institute of Engineering.',
      'It also shares freelance websites, hackathons, and what he wants to build next.',
    ],
  },
  {
    id: 'npc-nova', name: 'Nova', role: 'Connect Guide', district: 'contact',
    x: 4, y: 0.2, z: -32, accent: '#22D3EE',
    lines: [
      'Want to keep in touch? Open LinkedIn or GitHub, then choose Follow or Connect on that profile.',
      'You can also email Nimesh directly or download his resume from this Connect app.',
    ],
  },
];

export const KNOWLEDGE_TOKENS: KnowledgeToken[] = [
  { id: 'tok-1', x: -12, z: -15, y: 1.2, title: 'Building full stack', fact: 'Nimesh builds interfaces, APIs, databases, and deployable software.' },
  { id: 'tok-2', x: 0, z: -15, y: 1.2, title: 'Aegis project', fact: 'Aegis explores environmental monitoring and sustainability.' },
  { id: 'tok-3', x: 12, z: -15, y: 1.2, title: 'Career tools', fact: 'Ascendr.AI turns career development into an interactive learning experience.' },
  { id: 'tok-4', x: -18, z: -5, y: 1.2, title: 'Placement platform', fact: 'Agentic Placement focuses on verified records and transparent workflows.' },
  { id: 'tok-5', x: -6, z: -5, y: 1.2, title: 'MumbAIR', fact: 'MumbAIR makes air quality information easier to explore across Mumbai.' },
  { id: 'tok-6', x: 6, z: -5, y: 1.2, title: 'Handwriting tool', fact: 'Text to Handwritten transforms typed content into styled handwritten pages.' },
  { id: 'tok-7', x: 18, z: -5, y: 1.2, title: 'Student builder', fact: 'Nimesh studies Computer Engineering at Xavier Institute of Engineering in Mumbai.' },
  { id: 'tok-8', x: -18, z: 12, y: 1.2, title: 'Frontend toolkit', fact: 'His frontend work includes React, TypeScript, and interactive user interfaces.' },
  { id: 'tok-9', x: 18, z: 12, y: 1.2, title: 'Backend toolkit', fact: 'His backend toolkit includes Python, FastAPI, Node.js, and SQL databases.' },
  { id: 'tok-10', x: -12, z: 25, y: 1.2, title: 'Freelance start', fact: 'Nimesh began building websites for local businesses in 2023.' },
  { id: 'tok-11', x: 12, z: 25, y: 1.2, title: 'Hackathon maker', fact: 'Hackathons gave him a place to prototype ideas with a team and learn quickly.' },
  { id: 'tok-12', x: 0, z: -27, y: 1.2, title: 'Say hello', fact: `You can reach Nimesh at ${PROFILE.email} or through LinkedIn and GitHub.` },
];

export const HIDDEN_DISCOVERIES: HiddenDiscovery[] = [
  { id: 'disc-corner-1', x: -25, y: 0.2, z: -33, title: 'Battery Saver', note: 'A hidden corner of the home screen. Keep exploring to uncover Nimesh’s profile.' },
  { id: 'disc-corner-2', x: 25, y: 0.2, z: -33, title: 'Secret Setting', note: 'Nimesh likes making complex tools feel simple and approachable.' },
  { id: 'disc-corner-3', x: -25, y: 0.2, z: 34, title: 'Hidden Widget', note: 'Outside the apps, Nimesh enjoys trying new tools and turning ideas into small experiments.' },
  { id: 'disc-corner-4', x: 25, y: 0.2, z: 34, title: 'Bonus Shortcut', note: 'Every app icon links back to real work and real details from Nimesh’s portfolio.' },
];

export const WORLD_CHECKPOINTS: WorldCheckpoint[] = [
  { id: 'cp-spawn', label: 'Profile App', district: 'spawn', x: 0, y: 0.2, z: 31 },
  { id: 'cp-city', label: 'Project Apps', district: 'projects', x: 0, y: 0.2, z: -9 },
  { id: 'cp-skills', label: 'Skills App', district: 'skills', x: 19, y: 0.2, z: 24 },
  { id: 'cp-journey', label: 'Timeline App', district: 'journey', x: -19, y: 0.2, z: 24 },
  { id: 'cp-contact', label: 'Connect App', district: 'contact', x: 0, y: 0.2, z: -32 },
];

export const WORLD_ACHIEVEMENTS: WorldAchievement[] = [
  { id: 'ach-first', title: 'Profile Found', description: 'Opened Nimesh’s profile app.' },
  { id: 'ach-architect', title: 'App Explorer', description: 'Visited at least three project apps.' },
  { id: 'ach-lore', title: 'Fact Collector', description: 'Collected at least six profile fact chips.' },
  { id: 'ach-secret', title: 'Shortcut Finder', description: 'Found a hidden phone shortcut.' },
  { id: 'ach-master', title: 'Phone Complete', description: 'Finished all six profile discovery tasks.' },
];

export const DISTRICT_LABELS: Record<WorldDistrictId, string> = {
  spawn: 'Profile App',
  city: 'Home Screen',
  projects: 'Project Apps',
  skills: 'Skills App',
  journey: 'Timeline App',
  contact: 'Connect App',
};

export const UNIVERSE_WELCOME = {
  heading: 'INSIDE NIMESH’S PHONE',
  subheading: 'Explore the apps, skills, projects, and story behind the profile.',
};

export function getProjectForLandmark(slug?: string) {
  return FEATURED_PROJECTS.find((p) => p.slug === slug);
}
