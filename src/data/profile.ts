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
    'Exploring technology. Building software. Turning ideas into experiences.',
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
  aboutHeadline: 'THE PERSON BEHIND THE CODE.',
  aboutQuote:
    'I value continuous learning, thorough technical documentation, and shipping software that actually holds up outside a slide deck.',
  aboutParagraphs: [
    'I am a second-year B.Tech Computer Engineering student at Xavier Institute of Engineering, Mahim, Mumbai (CGPA 8.55), drawn to the intersection of software engineering, applied AI, and interactive web technology.',
    'Long before building multi-tenant placement platforms or WebGL 3D environmental twins in competitive hackathons like Hackdevengers 1.0 and Pixxel 2.0, I started by shipping 3 responsive freelance business websites for local Mumbai clients in 2023—handling everything from requirement gathering to Hostinger deployment.',
    'Today, my GitHub repositories span Java, Python, C/C++, TypeScript, React, FastAPI, Node.js, and Three.js—driven by a simple habit: learn fast by building complete systems.',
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
      tag: 'DOCUMENTATION',
      title: 'Writing Clear Engineering Specs',
      description:
        'As reflected across both my resume and repositories (with dedicated API, database schema, and audit docs), I treat technical documentation as part of the engineering craft.',
    },
    {
      index: '02',
      tag: 'HACKATHONS',
      title: 'Building Under Pressure',
      description:
        'Competitive sprints like Hackdevengers 1.0 and Pixxel 2.0 (9th Place, Tied) push me to turn ambitious ideas—like 3D climate twins or anti-paste editors—into live demos quickly.',
    },
    {
      index: '03',
      tag: 'EXPLORATION',
      title: 'Cloud & Systems Direction',
      description:
        'Currently strengthening core Computer Engineering fundamentals alongside Software Engineering and Cloud Computing concepts to bridge classroom theory with production software.',
    },
  ],
};
