export type LegalRouteId = 'privacy' | 'terms' | 'copyright' | 'disclaimer' | 'permissions';

export interface LegalSection {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocumentData {
  id: LegalRouteId;
  path: `/${LegalRouteId}`;
  label: string;
  metaTitle: string;
  metaDescription: string;
  badge: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  summary: string;
  sections: LegalSection[];
}

export const LEGAL_LAST_UPDATED = 'December 1, 2026';
export const COPYRIGHT_YEAR = new Date().getFullYear();

export const LEGAL_NAV_ITEMS: { id: LegalRouteId; path: string; label: string }[] = [
  { id: 'privacy', path: '/privacy', label: 'Privacy Policy' },
  { id: 'terms', path: '/terms', label: 'Terms of Use' },
  { id: 'copyright', path: '/copyright', label: 'Copyright' },
  { id: 'disclaimer', path: '/disclaimer', label: 'Disclaimer' },
  { id: 'permissions', path: '/permissions', label: 'Permissions' },
];

export const LEGAL_DOCUMENTS: Record<LegalRouteId, LegalDocumentData> = {
  privacy: {
    id: 'privacy',
    path: '/privacy',
    label: 'Privacy Policy',
    metaTitle: 'Privacy Policy — Nimesh Surve Portfolio',
    metaDescription:
      'Essential Privacy Policy covering contact form delivery via Resend, local 3D world storage, and data rights on Nimesh Surve’s student portfolio.',
    badge: 'LEGAL // 01 PRIVACY',
    title: 'PRIVACY POLICY',
    subtitle: 'Essential overview of data handling.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary:
      'Personal student developer portfolio operated by Nimesh Surve (Mumbai, India). Personal data is never sold or used for advertising.',
    sections: [
      {
        id: 'data-collected',
        number: '01',
        title: 'Submitted Data & Resend Delivery',
        paragraphs: [
          'Only details you voluntarily submit via the Contact Form or Permissions Portal (Name, Email, Purpose, Subject, Message) are collected—used strictly to deliver and reply to your enquiry.',
          'Submissions route through POST /api/contact via Resend (resend.com). Hosting servers may log standard technical metadata, and transient IP rate limiting protects against spam.',
        ],
      },
      {
        id: 'cookies-storage',
        number: '02',
        title: 'Cookies, Tracking & Local Storage',
        paragraphs: [
          'No ad trackers, analytics SDKs, or marketing cookies are enabled. Only the 3D World (/world) stores optional game progress locally in your browser’s localStorage.',
        ],
      },
      {
        id: 'security-rights',
        number: '03',
        title: 'Security & Deletion Requests',
        paragraphs: [
          'API keys remain strictly server-side with input validation and sanitization. Email nimeshsurvegg@gmail.com or select "Privacy concern" in the Contact Form to request access or deletion anytime.',
        ],
      },
    ],
  },

  terms: {
    id: 'terms',
    path: '/terms',
    label: 'Terms of Use',
    metaTitle: 'Terms of Use — Nimesh Surve Portfolio',
    metaDescription:
      'Concise Terms of Use for Nimesh Surve’s personal developer portfolio covering lawful use, IP rules, experimental demos, and liability.',
    badge: 'LEGAL // 02 TERMS',
    title: 'TERMS OF USE',
    subtitle: 'Key rules for using this portfolio.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary:
      'By browsing this independent student portfolio, you agree to use it lawfully, respect copyright notices, and acknowledge that live demos are experimental.',
    sections: [
      {
        id: 'lawful-usage',
        number: '01',
        title: 'Acceptable Use',
        paragraphs: [
          'You may browse all sections and send genuine enquiries. Automated scraping, header/script injection, or bypassing /api/contact rate limits is prohibited.',
        ],
      },
      {
        id: 'ip-rules',
        number: '02',
        title: 'Intellectual Property Boundaries',
        paragraphs: [
          'Original UI design, 3D Voxel World assets, shaders, copy, and photography remain Nimesh Surve’s work. Public visibility does not permit cloning or commercial reuse without prior written permission.',
        ],
      },
      {
        id: 'demos-and-links',
        number: '03',
        title: 'Student Demos & External Links',
        paragraphs: [
          'Showcased projects include student and hackathon prototypes hosted on external platforms (GitHub, Vercel, Render) that operate independently and may sleep or change without notice.',
        ],
      },
      {
        id: 'liability',
        number: '04',
        title: 'Limitation of Liability & Contact',
        paragraphs: [
          'Content is provided "as is" for showcase purposes without uptime warranties. Direct permission enquiries to nimeshsurvegg@gmail.com or /permissions.',
        ],
      },
    ],
  },

  copyright: {
    id: 'copyright',
    path: '/copyright',
    label: 'Copyright',
    metaTitle: 'Copyright & IP Policy — Nimesh Surve',
    metaDescription:
      'Copyright and intellectual property notice for Nimesh Surve’s original code, 3D World, design, and photography while respecting open-source licenses.',
    badge: 'LEGAL // 03 COPYRIGHT',
    title: 'COPYRIGHT & IP',
    subtitle: 'Original portfolio work vs. third-party open-source tools.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary: `Copyright © ${COPYRIGHT_YEAR} Nimesh Surve. All rights reserved. Public display showcases engineering work and does not grant automatic reuse rights.`,
    sections: [
      {
        id: 'original-work',
        number: '01',
        title: 'Protected Original Elements',
        paragraphs: [
          'Original portfolio layout, Cyber-Simian cursor & wordmark interactions, 3D Voxel World (/world) architecture/textures/audio, written case studies, portrait photo, and Resume PDF belong to Nimesh Surve.',
        ],
      },
      {
        id: 'no-copying',
        number: '02',
        title: 'No Unauthorized Copying or Misattribution',
        paragraphs: [
          'Do not clone the design system, extract 3D World assets or custom shaders for redistribution, strip copyright notices, or present Nimesh’s work as your own without written approval.',
        ],
      },
      {
        id: 'open-source-boundary',
        number: '03',
        title: 'Open-Source Libraries Respected',
        paragraphs: [
          'Nimesh Surve claims zero ownership over upstream libraries and fonts used (React, Three.js, GSAP, Lenis, Vite, Express, TypeScript, Tailwind CSS, Resend SDK, Google Fonts), which keep their original licenses.',
        ],
      },
    ],
  },

  disclaimer: {
    id: 'disclaimer',
    path: '/disclaimer',
    label: 'Disclaimer',
    metaTitle: 'Disclaimer — Nimesh Surve Portfolio',
    metaDescription:
      'Concise disclaimer clarifying student portfolio status, evolving prototypes, and third-party trademark neutrality.',
    badge: 'LEGAL // 04 DISCLAIMER',
    title: 'DISCLAIMER',
    subtitle: 'Personal student showcase context.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary:
      'This site is a personal portfolio created by an independent B.Tech Computer Engineering student in Mumbai—not a company or registered commercial agency.',
    sections: [
      {
        id: 'student-context',
        number: '01',
        title: 'Student Portfolio & Career Goals',
        paragraphs: [
          'Biographies, education grades, and projects reflect verified student and freelance builds. Future Frontier / Career Portal topics represent learning ambitions rather than past job titles.',
        ],
      },
      {
        id: 'prototypes',
        number: '02',
        title: 'Evolving Demonstrations',
        paragraphs: [
          'Several projects are hackathon or academic experiments whose APIs, datasets, and hosting tiers may evolve over time.',
        ],
      },
      {
        id: 'trademarks',
        number: '03',
        title: 'Third-Party Names & Non-Endorsement',
        paragraphs: [
          'Framework, college, hackathon, and host names belong to their respective owners and are cited purely for factual accuracy—never implying official sponsorship or endorsement.',
        ],
      },
    ],
  },

  permissions: {
    id: 'permissions',
    path: '/permissions',
    label: 'Permissions',
    metaTitle: 'Licensing & Permissions — Nimesh Surve Portfolio',
    metaDescription:
      'Project-specific licensing overview and permission request form for educational reuse, research, collaboration, commercial licensing, and attribution.',
    badge: 'LEGAL // 05 PERMISSIONS',
    title: 'LICENSING & PERMISSIONS',
    subtitle: 'Check repo licenses or request written permission below.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary:
      'Individual GitHub repositories follow their own LICENSE file. Unlicensed repositories and this portfolio design require written consent prior to reuse.',
    sections: [
      {
        id: 'repo-licenses',
        number: '01',
        title: 'Repository-Specific Licenses Apply',
        paragraphs: [
          'Open-source repositories on github.com/nimeshsurvegg-lgtm follow their respective LICENSE file with attribution. Repositories without a LICENSE file are not open-source and require permission.',
        ],
      },
      {
        id: 'request-process',
        number: '02',
        title: 'Submit a Written Permission Request',
        paragraphs: [
          'Use the form below for educational code reuse, research citations, collaboration, commercial licensing, attribution, or copyright/privacy enquiries—delivered directly via Resend.',
        ],
      },
    ],
  },
};
