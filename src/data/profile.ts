export interface EducationEntry {
  institution: string;
  location: string;
  degree: string;
  period: string;
  metric: string;
  current?: boolean;
}

export interface ExperienceEntry {
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
  clients: { name: string; url?: string }[];
}

export interface ProfileConfig {
  name: string;
  monogram: string;
  roleBadge: string;
  headlineLines: [string, string, string];
  highlightWord: string;
  heroSummary: string;
  portraitUrl: string;
  resumePdfUrl: string;
  location: string;
  phone: string;
  email: string;
  githubUsername: string;
  githubUrl: string;
  linkedinUrl: string;
  linkedinHandle: string;
  /**
   * Optional Formspree or custom JSON endpoint for direct API submissions.
   * When blank, the contact form cleanly opens a pre-filled email in the visitor's mail client.
   */
  contactEndpoint: string;
  resumeSummary: string;
  aboutHeadline: string;
  aboutQuote: string;
  aboutParagraphs: string[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  resumeSkills: {
    programming: string[];
    tools: string[];
    competencies: string[];
    softSkills: string[];
  };
  beyondScreen: {
    index: string;
    tag: string;
    title: string;
    description: string;
  }[];
}

export const PROFILE: ProfileConfig = {
  name: 'Nimesh Surve',
  monogram: 'NS',
  roleBadge: 'B.TECH COMPUTER ENGINEERING · XIE MUMBAI · SOFTWARE & AI',
  headlineLines: ['ENGINEERING', 'IDEAS INTO', 'REALITY.'],
  highlightWord: 'IDEAS',
  heroSummary:
    'Computer Engineering undergraduate building full-stack applications, AI-powered platforms and interactive software experiences. I enjoy turning complex ideas into practical solutions through engineering, experimentation and continuous learning.',
  portraitUrl: '/nimesh-profile.jpg',
  resumePdfUrl: '/Nimesh_Surve_Resume.pdf',
  location: 'Mumbai, Maharashtra',
  phone: '+91-8928814287',
  email: 'nimeshsurvegg@gmail.com',
  githubUsername: 'nimeshsurvegg-lgtm',
  githubUrl: 'https://github.com/nimeshsurvegg-lgtm',
  linkedinUrl: 'https://linkedin.com/in/nimesh-surve',
  linkedinHandle: 'linkedin.com/in/nimesh-surve',
  contactEndpoint: '',
  resumeSummary:
    'Second-year Computer Engineering student working with Java, Python, C/C++, and full-stack web concepts. Experienced in delivering business websites through freelance development and building applications in competitive hackathons. Seeking opportunities in Software Engineering and Cloud Computing.',
  aboutHeadline: 'BEYOND THE CODE.',
  aboutQuote:
    'I believe the best way to understand technology is to build with it.',
  aboutParagraphs: [
    "I'm Nimesh Surve, a Computer Engineering undergraduate at Xavier Institute of Engineering, Mumbai.",
    'My interests lie at the intersection of software engineering, full-stack development and applied AI. I enjoy taking an idea from an initial concept to a working application — understanding the problem, designing the solution, developing the system and making it accessible through deployment.',
    'My journey has progressed from developing WordPress websites for local businesses to building more complex applications involving frontend interfaces, backend services, databases, authentication and interactive technologies.',
    "Through independent projects and hackathons, I've explored different engineering challenges — from academic writing and campus placement systems to environmental monitoring and AI-assisted career development.",
    'I believe the best way to understand technology is to build with it. I continuously experiment with new tools, strengthen my engineering fundamentals and work towards becoming a well-rounded software engineer.',
  ],
  education: [
    {
      institution: 'Xavier Institute of Engineering',
      location: 'Mahim, Mumbai',
      degree: 'Bachelor of Technology (B.Tech) in Computer Engineering',
      period: 'Sept 2025 – Present',
      metric: 'CGPA: 8.55 · 2nd Year',
      current: true,
    },
    {
      institution: 'DG Ruparel College of Arts, Science and Commerce',
      location: 'Mumbai',
      degree: 'Higher Secondary Certificate (H.S.C – 12th), Computer Science',
      period: 'Aug 2023 – May 2025',
      metric: 'Score: 73.67%',
    },
    {
      institution: 'Dr. Antonio da Silva High School',
      location: 'Mumbai',
      degree: 'Secondary School Certificate (S.S.C – 10th)',
      period: 'March 2023',
      metric: 'Score: 93.40%',
    },
  ],
  experience: [
    {
      role: 'AI & MI Intern',
      organization: 'Nexsorsha Technologies',
      location: 'AI & MI Domain',
      period: '30 NOV 2026 — 5 JAN 2027',
      highlights: ['Internship focused on AI & MI.'],
      clients: [],
    },
    {
      role: 'Freelance Web Developer',
      organization: 'Self-Employed',
      location: 'Mumbai, Maharashtra',
      period: '2023',
      highlights: [
        'Designed, developed, and deployed 3 responsive WordPress business websites for local clients, including Samartha Enterprises and Siddhi Computer System.',
        'Managed end-to-end site setup, domain configuration, Hostinger hosting deployment, and cross-browser mobile responsiveness.',
        'Configured site structure, integrated essential plugins, and resolved layout and technical issues.',
        'Gathered requirements directly from local business owners to deliver maintainable production sites.',
      ],
      clients: [
        { name: 'Samartha Enterprises' },
        { name: 'Siddhi Computer System', url: 'https://siddhicomputersystem.com' },
      ],
    },
  ],
  resumeSkills: {
    programming: ['Java', 'Python', 'C', 'C++', 'JavaScript', 'HTML', 'SQL (Basic)'],
    tools: ['WordPress', 'Canva', 'Git / GitHub', 'AutoCAD', 'AI Productivity Tools'],
    competencies: [
      'Full-Stack Web Concepts',
      'Technical Documentation',
      'Responsive UI/UX',
      'Prompt Engineering',
    ],
    softSkills: [
      'Quick Learner',
      'Problem-Solving',
      'Adaptability',
      'Team Collaboration',
      'Time Management',
      'Clear Communication',
    ],
  },
  beyondScreen: [
    {
      index: '01',
      tag: 'SPECS & DOCS',
      title: 'Writing Clear Engineering Specs',
      description:
        'I value clear technical documentation because good engineering involves more than writing code. Understanding requirements, structuring APIs and documenting implementation decisions makes software easier to develop and maintain.',
    },
    {
      index: '02',
      tag: 'EXECUTION',
      title: 'Building Under Pressure',
      description:
        'Hackathons and time-constrained projects have helped me explore rapid prototyping, prioritization and practical problem-solving.',
    },
    {
      index: '03',
      tag: 'ARCHITECTURE',
      title: 'Cloud & Systems Direction',
      description:
        "I'm continuing to strengthen my understanding of backend systems, application architecture, deployment and cloud technologies.",
    },
  ],
};
