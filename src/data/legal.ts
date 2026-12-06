export type LegalRouteId = 'privacy' | 'terms' | 'permissions';

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface LegalDocumentData {
  id: LegalRouteId;
  path: `/${LegalRouteId}`;
  label: string;
  metaTitle: string;
  metaDescription: string;
  badge: string;
  title: string;
  lastUpdated: string;
  introParagraphs: string[];
  sections: LegalSection[];
}

export const LEGAL_LAST_UPDATED = 'December 2026';

export const LEGAL_NAV_ITEMS: { id: LegalRouteId; path: string; label: string }[] = [
  { id: 'privacy', path: '/privacy', label: 'Privacy Policy' },
  { id: 'terms', path: '/terms', label: 'Terms of Use' },
  { id: 'permissions', path: '/permissions', label: 'Permissions' },
];

export const LEGAL_DOCUMENTS: Record<LegalRouteId, LegalDocumentData> = {
  privacy: {
    id: 'privacy',
    path: '/privacy',
    label: 'Privacy Policy',
    metaTitle: 'Privacy Policy — Nimesh Surve Portfolio',
    metaDescription:
      'Privacy Policy covering contact and permission enquiry submissions, Resend email delivery, and browser local storage on Nimesh Surve’s portfolio.',
    badge: 'LEGAL // PRIVACY',
    title: 'PRIVACY POLICY',
    lastUpdated: LEGAL_LAST_UPDATED,
    introParagraphs: [
      'This personal portfolio is operated by Nimesh Surve in Mumbai, India.',
    ],
    sections: [
      {
        id: 'information-collected',
        title: 'Information collected',
        paragraphs: [
          'Information voluntarily submitted through the Contact Form or Permissions Portal, such as your name, email address, enquiry purpose and message, is collected to respond to your request.',
        ],
      },
      {
        id: 'third-party-services',
        title: 'Third-party services',
        paragraphs: [
          "Contact submissions are processed through the website's server and Resend email delivery service. Hosting providers may process standard technical information and server logs.",
        ],
      },
      {
        id: 'local-storage',
        title: 'Local storage',
        paragraphs: [
          "The 3D World may store optional game progress in your browser's local storage.",
        ],
      },
      {
        id: 'privacy-requests',
        title: 'Privacy requests',
        paragraphs: [
          'For questions about your submitted information or to request access or deletion, contact nimeshsurvegg@gmail.com. Personal information is not sold or used for advertising.',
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
      'Terms of Use covering responsible usage, original content ownership, third-party open-source attribution, demo limitations, and permission requests.',
    badge: 'LEGAL // TERMS',
    title: 'TERMS OF USE',
    lastUpdated: LEGAL_LAST_UPDATED,
    introParagraphs: [
      'Terms governing responsible browsing, original content rights, third-party tools, and experimental demonstrations across this personal student portfolio.',
    ],
    sections: [
      {
        id: 'responsible-use',
        title: 'Responsible use & external links',
        paragraphs: [
          'You may browse pages and submit genuine enquiries through the contact form. Automated abuse, script injection, or bypassing API rate limits is not permitted.',
          'External links point to repositories, live demos, and platforms (GitHub, Vercel, Render, LinkedIn) operated by third parties with independent availability and privacy practices.',
        ],
      },
      {
        id: 'ownership-and-reuse',
        title: 'Original content, restrictions & third-party rights',
        paragraphs: [
          'Original portfolio copy, layout, custom graphics, 3D Universe assets, and original project repositories by Nimesh Surve remain subject to repository licenses or copyright. Public visibility does not authorize cloning, redistribution, or commercial reuse without prior written permission.',
          'No ownership is claimed over upstream third-party frameworks, fonts, SDKs, or assets (such as React, Three.js, GSAP, Express, TypeScript, Tailwind CSS, Leaflet, or Resend), which retain their own respective licenses and trademarks.',
        ],
      },
      {
        id: 'demo-limitations',
        title: 'Project demonstration limitations',
        paragraphs: [
          'Showcased projects are independent student, coursework, and hackathon prototypes provided "as is" for evaluation and demonstration without uptime warranties or clinical/official service guarantees.',
        ],
      },
      {
        id: 'permission-contact',
        title: 'Permission enquiries',
        paragraphs: [
          'For reproduction, commercial licensing, or attribution enquiries, contact nimeshsurvegg@gmail.com or submit a request via the Permissions page.',
        ],
      },
    ],
  },

  permissions: {
    id: 'permissions',
    path: '/permissions',
    label: 'Permissions',
    metaTitle: 'Permissions — Nimesh Surve Portfolio',
    metaDescription:
      'Request written permission for educational reuse, redistribution, attribution, or commercial licensing of Nimesh Surve’s original work.',
    badge: 'LEGAL // PERMISSIONS',
    title: 'REQUEST PERMISSION',
    lastUpdated: LEGAL_LAST_UPDATED,
    introParagraphs: [
      'My portfolio showcases independent projects, original implementations and development work.',
      'If you wish to reproduce, adapt, redistribute or commercially use my original work, contact me with the specific project, intended use and relevant details.',
      'Permission must be obtained before using material where you do not already have the necessary rights. For enquiries, contact nimeshsurvegg@gmail.com or use the request form below.',
    ],
    sections: [
      {
        id: 'repository-licenses',
        title: 'Repository licenses',
        paragraphs: [
          'Individual GitHub repositories under github.com/nimeshsurvegg-lgtm follow the LICENSE file inside each repository. Unlicensed work and original portfolio design assets require written approval prior to reuse.',
        ],
      },
    ],
  },
};
