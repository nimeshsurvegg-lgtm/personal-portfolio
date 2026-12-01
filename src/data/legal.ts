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
      'Essential Privacy Policy explaining voluntary contact form collection via Resend, local game storage, and visitor privacy rights on Nimesh Surve’s portfolio.',
    badge: 'LEGAL // 01 PRIVACY POLICY',
    title: 'PRIVACY POLICY',
    subtitle: 'Essential overview of how your data is handled.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary:
      'Personal portfolio operated by Nimesh Surve, an independent Computer Engineering student developer in Mumbai, India. No personal data is sold or used for advertising.',
    sections: [
      {
        id: 'information-collected',
        number: '01',
        title: 'Information You Submit',
        paragraphs: [
          'This website only collects information you voluntarily enter in the Contact Form or Permissions Portal to send an enquiry:',
        ],
        bullets: [
          'Name and Email Address (to identify and reply to you)',
          'Purpose, Subject, and Message content',
        ],
      },
      {
        id: 'how-used-and-shared',
        number: '02',
        title: 'Purpose, Resend Delivery & Hosting Logs',
        paragraphs: [
          'Your submission is used solely to deliver your message and reply to you—never sold or added to marketing lists.',
          'When active, POST /api/contact transmits messages through Resend (resend.com) for email delivery. Standard web hosting logs and brief in-memory IP rate limiting may process technical request metadata for spam and abuse protection.',
        ],
      },
      {
        id: 'cookies-and-storage',
        number: '03',
        title: 'Cookies, Tracking & Local Storage',
        paragraphs: [
          'No advertising networks, third-party analytics trackers, or marketing cookies are enabled on this site.',
          'The 3D Voxel World (/world) uses browser localStorage strictly on your device to save optional game progress (position, checkpoints, quests, and trophies).',
        ],
      },
      {
        id: 'retention-and-security',
        number: '04',
        title: 'Retention & Security',
        paragraphs: [
          'Messages are kept only as long as needed for correspondence. Server-side validation, input sanitization, rate limiting, and private environment variables protect email credentials and submitted payloads.',
        ],
      },
      {
        id: 'rights-and-contact',
        number: '05',
        title: 'Access, Deletion & Privacy Contact',
        paragraphs: [
          'You may request access to, correction of, or deletion of messages you have sent anytime by emailing nimeshsurvegg@gmail.com or selecting "Privacy concern" in the Contact Form.',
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
      'Terms of Use covering acceptable site usage, intellectual property boundaries, experimental student demos, third-party links, and reasonable liability limits.',
    badge: 'LEGAL // 02 TERMS OF USE',
    title: 'TERMS OF USE',
    subtitle: 'Guidelines for browsing and interacting with this portfolio.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary:
      'By accessing or using this personal developer portfolio, you agree to use the site lawfully, respect intellectual property notices, and acknowledge its purpose as an independent student portfolio and technical showcase.',
    sections: [
      {
        id: 'acceptable-use',
        number: '01',
        title: 'Acceptable Website Usage',
        paragraphs: [
          'You may browse all public portfolio sections, view verified resume information, inspect interactive 3D scenes, test demo links, and submit genuine enquiries through the contact system.',
        ],
        bullets: [
          'Do not attempt automated scraping, denial-of-service flooding, or abuse of the /api/contact rate limits.',
          'Do not submit deceptive headers, injected scripts, spam payloads, or impersonated sender details.',
          'Do not attempt unauthorized access to server configuration, environment variables, or restricted endpoints.',
        ],
      },
      {
        id: 'ip-and-attribution',
        number: '02',
        title: 'Intellectual Property, Copyright & Reuse Restrictions',
        paragraphs: [
          'All original portfolio design, UI layout, custom Three.js shaders and 3D world architecture, written descriptions, graphics, and custom photography remain the intellectual property of Nimesh Surve unless governed by a separate repository license.',
          'Public visibility on the web does not grant permission to copy, clone, commercially exploit, republish, or present Nimesh Surve’s original site design or assets as your own work without prior written permission. See the Copyright and Permissions pages for details.',
        ],
      },
      {
        id: 'project-demonstrations',
        number: '03',
        title: 'Experimental & Educational Nature of Demonstrations',
        paragraphs: [
          'Several showcased projects are student builds, hackathon prototypes, or active learning experiments built while pursuing a B.Tech in Computer Engineering.',
          'Live external deployments, third-party APIs, and interactive prototypes may pause, enter cold-start sleep states, undergo updates, or become unavailable without prior notice.',
        ],
      },
      {
        id: 'external-links',
        number: '04',
        title: 'External Links & Third-Party Services',
        paragraphs: [
          'Links to GitHub, LinkedIn, Google Drive, Vercel, Render, or client websites direct you to independently operated platforms. Nimesh Surve does not control the uptime, content changes, or policies of external sites.',
        ],
      },
      {
        id: 'accuracy-and-changes',
        number: '05',
        title: 'Portfolio Accuracy & Updates',
        paragraphs: [
          'Every effort is made to keep education metrics, project scopes, skills, and achievements accurate and verified. Portfolio content, layouts, and Terms of Use may be updated as academic progress or software projects evolve.',
        ],
      },
      {
        id: 'limitation-of-liability',
        number: '06',
        title: 'Disclaimer of Warranties & Limitation of Liability',
        paragraphs: [
          'This website and its experimental demonstrations are provided on an "as is" and "as available" basis for informational and portfolio showcase purposes, without warranties of uninterrupted availability or fitness for a particular commercial purpose.',
          'To the maximum extent permitted by applicable law, Nimesh Surve shall not be liable for indirect, incidental, or consequential damages resulting from temporary downtime, third-party host outages, or reliance on experimental student prototypes.',
        ],
      },
      {
        id: 'permission-contact',
        number: '07',
        title: 'Contact for Permission & Legal Enquiries',
        paragraphs: [
          'For written permission requests, attribution questions, or concerns regarding these Terms, please contact nimeshsurvegg@gmail.com or submit a request via the Permissions page.',
        ],
      },
    ],
  },

  copyright: {
    id: 'copyright',
    path: '/copyright',
    label: 'Copyright',
    metaTitle: 'Copyright & Intellectual Property Policy — Nimesh Surve',
    metaDescription:
      'Intellectual property notice protecting Nimesh Surve’s original portfolio design, 3D world implementation, custom code, writing, and photography while respecting open-source licenses.',
    badge: 'LEGAL // 03 COPYRIGHT & IP',
    title: 'INTELLECTUAL PROPERTY & COPYRIGHT',
    subtitle: 'Original creative work vs. open-source and third-party components.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary: `Copyright © ${COPYRIGHT_YEAR} Nimesh Surve. All rights reserved. Displaying creative or technical work publicly online demonstrates engineering capability; it does not waive authorship or grant automatic reuse rights.`,
    sections: [
      {
        id: 'protected-original-work',
        number: '01',
        title: 'Scope of Original Protected Work',
        paragraphs: [
          'Unless explicitly covered by an individual open-source license, the following original elements of this website belong to Nimesh Surve:',
        ],
        bullets: [
          'Original portfolio layout, visual composition, typography pairing, color system, and custom UI components.',
          'Custom interaction systems, including the interactive NIMESH SURVE wordmark canvas and Cyber-Simian cursor mechanics.',
          'Original 3D Voxel World architecture (/world), custom region layouts, procedural voxel textures, articulated avatar rig, NPC dialogue, quests, and procedural Web Audio synthesis.',
          'Original project summaries, documentation, case studies, and personal biography text.',
          'Custom portrait photography (nimesh-profile.jpg) and personal resume document (Nimesh_Surve_Resume.pdf).',
        ],
      },
      {
        id: 'no-unauthorized-reuse',
        number: '02',
        title: 'No Unauthorized Copying, Cloning, or Misattribution',
        paragraphs: [
          'Visitors must not copy, mirror, clone, redistribute, commercially exploit, or present Nimesh Surve’s original portfolio work as their own without prior written consent.',
          'While anything served to a web browser can technically be viewed in client source or developer tools, legal copyright protection still applies—just as reading a book does not permit reprinting it.',
        ],
        bullets: [
          'Copying substantial portions of custom source code or shaders into another site or template.',
          'Cloning or reproducing the portfolio design system, layout, or wordmark interactions as your own.',
          'Extracting or reusing original 3D Voxel World layout logic, dialogue, or procedural audio code without authorization.',
          'Republishing original project write-ups, case study descriptions, or removing copyright/attribution notices.',
          'Packaging or reselling original assets inside commercial products without a written license.',
        ],
      },
      {
        id: 'third-party-distinction',
        number: '03',
        title: 'Third-Party Libraries & Open-Source Ownership Boundaries',
        paragraphs: [
          'Nimesh Surve does NOT claim copyright over open-source libraries, frameworks, APIs, or external tools used to build or run this website. All such dependencies belong to their respective authors and remain governed by their original licenses:',
        ],
        bullets: [
          'React & React Router — Open-source MIT libraries owned by Meta & Remix Software contributors.',
          'Three.js — MIT-licensed WebGL 3D library.',
          'GSAP & Lenis — Third-party animation & smooth-scroll libraries under their respective licenses.',
          'Tailwind CSS, Lucide React, Vite, Express, TypeScript & Resend Node SDK — Open-source packages under their respective licenses.',
          'Google Fonts (Syne, Space Grotesk, Newsreader, IBM Plex Mono) — Served under open font licenses via Google Fonts.',
        ],
      },
      {
        id: 'written-permission',
        number: '04',
        title: 'Requesting Authorization or Reporting IP Concerns',
        paragraphs: [
          'Written permission may be granted for academic references, educational study, collaborative reuse, or licensed integrations upon request. Use the Permissions page or email nimeshsurvegg@gmail.com with specific details.',
        ],
      },
    ],
  },

  disclaimer: {
    id: 'disclaimer',
    path: '/disclaimer',
    label: 'Attribution & Disclaimer',
    metaTitle: 'Disclaimer & Third-Party Attribution — Nimesh Surve',
    metaDescription:
      'Professional disclaimer clarifying personal student portfolio status, experimental software demonstrations, and third-party trademark neutrality.',
    badge: 'LEGAL // 04 DISCLAIMER',
    title: 'ATTRIBUTION & DISCLAIMER',
    subtitle: 'Transparent context for a student developer showcase.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary:
      'This website is an independent student developer portfolio maintained by Nimesh Surve (B.Tech Computer Engineering student, Mumbai, India). It is not operated on behalf of any corporation, agency, or legal entity.',
    sections: [
      {
        id: 'student-portfolio-status',
        number: '01',
        title: 'Personal Student Portfolio Nature',
        paragraphs: [
          'All biographies, education records, project breakdowns, hackathon placements, and freelance client website references reflect Nimesh Surve’s personal student and freelance engineering journey.',
          'Future frontier and career interest sections (including in the 3D World Career Portal) explicitly represent learning directions and open opportunities—not past employment titles or formal certifications.',
        ],
      },
      {
        id: 'experimental-prototypes',
        number: '02',
        title: 'Educational Demos & Evolving Technologies',
        paragraphs: [
          'Featured projects range from hackathon builds and academic prototypes to deployed student tools. Underlying frameworks, APIs, and live hosting environments may evolve over time.',
          'Demonstrated metrics or hackathon notes apply strictly to the specific project versions built for those events and should not be construed as enterprise SLA guarantees.',
        ],
      },
      {
        id: 'third-party-trademarks',
        number: '03',
        title: 'Third-Party Names, Logos & Non-Endorsement',
        paragraphs: [
          'Product, language, framework, institution, hackathon, and service names mentioned across the portfolio (including Java, Python, GitHub, Vercel, Render, Resend, Three.js, React, FastAPI, WordPress, Hostinger, Xavier Institute of Engineering, Pixxel, and Hackdevengers) belong strictly to their respective owners.',
          'Mentioning a technology stack, university, hackathon, or hosting platform accurately documents tools or venues associated with Nimesh Surve’s work and does NOT imply official partnership, sponsorship, or endorsement by those organizations.',
        ],
      },
      {
        id: 'external-sites',
        number: '04',
        title: 'Independently Operated External Links',
        paragraphs: [
          'External repositories, live application demos, and social profiles are hosted on independent services. Clicking out of this site transfers browsing activity to those third-party platforms.',
        ],
      },
    ],
  },

  permissions: {
    id: 'permissions',
    path: '/permissions',
    label: 'Project Licensing & Permissions',
    metaTitle: 'Licensing & Permissions — Nimesh Surve Portfolio',
    metaDescription:
      'Project-specific licensing guide and direct permission request portal for educational code reuse, research, collaboration, commercial licensing, and attribution.',
    badge: 'LEGAL // 05 LICENSING & PERMISSIONS',
    title: 'LICENSING & PERMISSIONS',
    subtitle: 'Repository-specific licenses and formal permission requests.',
    lastUpdated: LEGAL_LAST_UPDATED,
    summary:
      'Different software projects have different licensing terms. Please respect existing repository licenses, never assume unlicensed code is open source, and submit a quick request below whenever permission is needed.',
    sections: [
      {
        id: 'repo-specific-licensing',
        number: '01',
        title: 'Individual GitHub Repository Licenses Always Govern',
        paragraphs: [
          'Projects linked from this portfolio reside in separate repositories on GitHub (github.com/nimeshsurvegg-lgtm). Each repository’s own LICENSE file determines what you may do with that codebase.',
        ],
        bullets: [
          'If a repository carries an explicit open-source license (such as MIT or Apache-2.0), you may use it strictly under those license terms including required attribution.',
          'If a repository does NOT include a LICENSE file, copyright defaults apply—it must NOT be assumed or represented as open-source software.',
          'This portfolio website itself (its UI layout, graphics, WebGL wordmark, and 3D Voxel World) is protected by Nimesh Surve’s copyright and is not licensed for cloning.',
          'Third-party packages listed in package.json retain their own upstream licenses.',
        ],
      },
      {
        id: 'eligible-requests',
        number: '02',
        title: 'When to Request Written Permission',
        paragraphs: [
          'Nimesh Surve welcomes constructive dialogue and frequently collaborates with students, researchers, and engineering teams. Please submit a request using the form below for:',
        ],
        bullets: [
          'Educational code usage or classroom reference beyond brief fair citation.',
          'Research, academic studies, or technical case-study benchmarking.',
          'Project collaboration or open-source licensing clarifications.',
          'Commercial licensing or custom adaptations of original software modules.',
          'Reproduction, media, screenshot, or formal attribution permissions.',
        ],
      },
      {
        id: 'how-to-apply',
        number: '03',
        title: 'Submitting a Request via the Official Contact System',
        paragraphs: [
          'Select the appropriate request category in the Permission Request Form below. Submissions route directly through the server-side Resend email integration to Nimesh Surve, with direct email fallback available anytime at nimeshsurvegg@gmail.com.',
        ],
      },
    ],
  },
};
