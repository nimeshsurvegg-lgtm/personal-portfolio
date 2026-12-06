export type ProjectVisualKind =
  | 'ascendr'
  | 'writeuppro'
  | 'placement'
  | 'mumbair'
  | 'aegis'
  | 'handwritten';

export interface CaseStudyFeature {
  title: string;
  detail: string;
}

export interface CaseStudyChallenge {
  challenge: string;
  solution: string;
}

export interface ProjectCaseStudy {
  slug: string;
  index: string;
  name: string;
  subtitle: string;
  category: string;
  year: string;
  badge?: string;
  status: string;
  accentHex: string;
  surfaceBgHex: string;
  surfaceTextHex: string;
  isDarkSurface: boolean;
  visualKind?: ProjectVisualKind;
  sampleImage?: string;
  /** Concise homepage preview summary (never repeated as the detail page body). */
  shortDescription: string;
  /** 3-5 relevant technologies displayed on the homepage card. */
  techStack: string[];
  githubUrl: string;
  liveUrl?: string;
  backendUrl?: string;
  demoVideoUrl?: string;
  /** Comprehensive engineering case study shown exclusively on `/projects/:slug`. */
  caseStudy: {
    overview: string[];
    problem: string[];
    solution: string[];
    keyFeatures: CaseStudyFeature[];
    architecture: {
      frontend?: string;
      backend?: string;
      database?: string;
      authentication?: string;
      apisAndLibraries?: string;
      dataFlow: string;
      technicalDecisions: string[];
    };
    engineeringContribution: string[];
    technicalChallenges: CaseStudyChallenge[];
    resultsAndStatus: {
      statusSummary: string;
      implemented: string[];
      verifiedNotes?: string[];
      limitations: string[];
    };
    categorizedTechStack: { label: string; items: string[] }[];
    futureImprovements: string[];
  };
}

export const FEATURED_PROJECTS: ProjectCaseStudy[] = [
  {
    slug: 'writeuppro-antipaste',
    index: '01',
    name: 'WRITEUP PRO',
    subtitle: 'Smart Academic Writing & Evaluation Platform',
    category: 'EdTech · Full-Stack Web App',
    year: 'Aug 2026',
    badge: 'HACKDEVENGERS 1.0 HACKATHON',
    status: 'Deployed Frontend & API',
    accentHex: '#E85D2A',
    surfaceBgHex: '#14181F',
    surfaceTextHex: '#F4F1EA',
    isDarkSurface: true,
    visualKind: 'writeuppro',
    shortDescription:
      'An academic writing and evaluation platform designed to bring structured digital submissions, student writing and faculty assessment into one workspace. It combines a browser-based writing experience with academic evaluation and submission management workflows.',
    techStack: ['React', 'TypeScript', 'FastAPI', 'Python', 'SQLite'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/writeuppro-antipaste',
    liveUrl: 'https://writeuppro-antipaste.vercel.app/',
    backendUrl: 'https://writeuppro-antipaste.onrender.com',
    caseStudy: {
      overview: [
        'WriteUp Pro is a full-stack academic workspace built during the Hackdevengers 1.0 hackathon to organize how college laboratory experiments, practical write-ups, and structured assignments are written, submitted, and graded.',
        'Rather than treating student manuscripts as static PDF uploads prepared in external editors, the application brings authoring, diagramming, academic integrity telemetry, rubric evaluation, and batch administration into dedicated browser workspaces for students, faculty, and administrators.',
        'The codebase evolved from an initial single-file prototype (preserved in legacy/index.html) into a structured TypeScript React frontend communicating with a versioned Python FastAPI service (/api/v1) backed by SQLite.',
      ],
      problem: [
        'In typical engineering coursework, students compose assignments in external word processors, paste large blocks of unverified text, and upload static files through disconnected forms. Faculty members then switch across separate spreadsheets, messaging channels, and file folders to check lab batches, assign partial marks across rubrics, and return incomplete write-ups for revision.',
        'Because static uploads erase how a document was constructed, evaluators have no visibility into editing continuity or potential bulk copy-paste behavior. Students also lack integrated engineering diagramming inside their write-up workflow, forcing awkward screenshot pasting for circuit sketches or architecture blocks.',
        'Administrators handling academic term transitions, lab-batch allocations, and faculty subject assignments face further coordination gaps when rubric records live outside a unified system.',
      ],
      solution: [
        'WriteUp Pro unifies student authoring, faculty review, and academic oversight around role-gated JWT APIs and structured evaluation workflows.',
        'Students compose inside a dedicated browser editor paired with an embedded vector drawing canvas and clear submission pipelines. Every writing session emits client-side activity telemetry (paste prevention attempts, drag-drop blocks, window blur transitions, and rapid keystroke bursts) to help highlight unusual composition patterns.',
        'On the evaluator side, faculty inspect submissions beside interactive grading rubrics—Assignments (/10), Lab Experiments (/15), or custom-weighted structures (/100)—alongside on-demand lexical overlap checks across cohort submissions before approving work or exporting A4 portfolio PDFs.',
      ],
      keyFeatures: [
        {
          title: 'Instrumented Student Editor & Engineering Vector Canvas',
          detail:
            'The browser workspace (`DocumentEditor.tsx`) blocks standard clipboard paste and drag-drop insertion events (`e.preventDefault()`) while listening to focus loss (`tab_blur`) and abnormally fast keystroke sequences (< 30ms interval across > 15 consecutive keystrokes). Students can also sketch technical diagrams, waveforms, or flowcharts on an interactive canvas directly alongside their write-up.',
        },
        {
          title: 'Client-Side Integrity Event Logging (Honest Scope)',
          detail:
            'Attempted pastes, drops, blur transitions, and burst typing are posted to `/api/v1/integrity/events` and persisted in the `integrity_events` SQLite table so faculty and administrators can review session patterns. Crucially, these telemetry signals improve visibility into editing activity and act as a deterrent, rather than claiming guaranteed prevention of all forms of academic dishonesty.',
        },
        {
          title: 'Split-Screen Rubric Evaluation & Re-Evaluation Desks',
          detail:
            'Faculty workspaces (`FacultyWorkspace.tsx`, `FacultyClassWorkspace.tsx`) display student manuscripts alongside criteria-weighted grading scales—Assignments (Knowledge 4, Content 3, Punctuality 3), Lab Experiments (Knowledge 4, Performance 5, Content 3, Punctuality 3), and configurable custom rubrics. Evaluators can return drafts for revision, respond to re-evaluation requests, and stamp approvals (`SIG-{uuid8}-IIET-{yymmdd}`).',
        },
        {
          title: 'On-Demand Cohort Similarity Inspection',
          detail:
            'When faculty trigger similarity inspection (`GET /api/v1/evaluations/{submission_id}/similarity`), `similarity_service.py` tokenizes text and computes deterministic Jaccard 4-gram overlap against sibling submissions in the same subject, flagging pairs above a 35.0% lexical overlap threshold for manual review.',
        },
        {
          title: 'ReportLab A4 PDF Portfolios & CSV Ledgers',
          detail:
            '`pdf_service.py` renders multi-page A4 evaluation portfolios via ReportLab `SimpleDocTemplate` and a two-pass `NumberedCanvas`, combining institutional cover sheets, rubric mark breakdowns, approval metadata, and document body content alongside downloadable CSV gradebooks and integrity exports.',
        },
        {
          title: 'Academic Batch, Allotment & Attachment Workflows',
          detail:
            'Administrative endpoints (`academic.py`, `special_submissions.py`) handle 10-step faculty allotments, lab batch rosters (`lab_batches`, `batch_students`), term promotion request windows, and extension-filtered file uploads blocking executable scripts.',
        },
      ],
      architecture: {
        frontend:
          'React 19 with TypeScript, Vite 8, and Tailwind CSS v4 (`@tailwindcss/vite`), organizing Student, Faculty, and Admin views into modular role workspaces.',
        backend:
          'Async Python FastAPI (`backend/app/main.py`) exposing modular `/api/v1` routers (`integrity`, `evaluations`, `academic`, `special_submissions`, `exports`), validated strictly via Pydantic v2 schemas.',
        database:
          'Embedded SQLite (`writeuppro.db`) configured in WAL mode (`PRAGMA journal_mode = WAL`, `PRAGMA foreign_keys = ON`) via Python stdlib `sqlite3` (`backend/app/core/database.py`). Note: while early documentation planned optional PostgreSQL support, the implemented database layer targets SQLite directly with zero external DB driver.',
        authentication:
          'PBKDF2-HMAC-SHA256 password hashing (100,000 iterations + 16-byte random salt) paired with HS256 JWT Bearer tokens via `PyJWT` (7-day expiry) and role guards (`require_roles("student" | "faculty" | "admin")`).',
        apisAndLibraries:
          'FastAPI, Uvicorn, Pydantic v2, PyJWT, ReportLab, Pillow on backend; lucide-react on frontend. Zero third-party AI APIs required.',
        dataFlow:
          'Users authenticate via `/api/v1/auth` to obtain a scoped JWT -> Student editor persists drafts and dispatches integrity telemetry -> Submission freezes text for evaluation -> Faculty review content, compute cohort Jaccard similarity on demand, and commit rubric marks -> Export service compiles ReportLab A4 PDFs and CSV summaries.',
        technicalDecisions: [
          'Choosing SQLite with WAL mode eliminated infrastructure friction during hackathon deployment and CI testing while preserving relational foreign keys.',
          'Separating similarity calculation into pure on-the-fly Jaccard 4-gram comparison kept backend execution deterministic and inspectable without opaque third-party dependencies.',
        ],
      },
      engineeringContribution: [
        'Architected the React 19 + TypeScript frontend refactoring the monolithic legacy HTML prototype into separate Student, Faculty, and Admin workspace components.',
        'Implemented the FastAPI backend API modules, Pydantic request/response validation, PBKDF2 password hashing, and JWT role-based access enforcement.',
        'Designed the SQLite relational schema covering users, submissions, integrity events, custom rubrics, lab batches, faculty allotments, re-evaluation workflows, and promotion windows.',
        'Built the ReportLab two-pass A4 PDF portfolio generator (`pdf_service.py`), client paste/burst telemetry hooks, and pytest/E2E audit scripts.',
      ],
      technicalChallenges: [
        {
          challenge: 'Client-side paste blocking can always be bypassed via browser dev tools',
          solution:
            'Instead of treating DOM `paste` blocking as foolproof security, combined event prevention with server-persisted timing telemetry (`typing_burst` < 30ms intervals and `tab_blur`) plus server-side Jaccard 4-gram cohort comparison so unusual patterns stay visible during evaluation.',
        },
        {
          challenge: 'Keeping multi-role academic workflows testable across term transitions',
          solution:
            'Structured deterministic fixtures (`student` / `faculty` / `admin` seed accounts) alongside automated pytest suites (`test_api.py`, `test_academic_management.py`, `test_role_folders.py`) covering 20 test cases plus semester-lifecycle E2E verification scripts.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Active deployed hackathon prototype — React frontend hosted on Vercel and FastAPI backend deployed on Render.',
        implemented: [
          'Full student writing studio, vector canvas, paste/drop/burst telemetry, faculty split-screen rubric grading, ReportLab PDF export, CSV exports, and role-based batch administration.',
          '20 automated pytest backend functions (`test_api.py`, `test_academic_management.py`, `test_role_folders.py`) plus E2E audit scripts in repository.',
        ],
        limitations: [
          'PostgreSQL driver support referenced in early planning docs is not implemented; persistence currently runs exclusively on SQLite.',
          'Faculty approval stamps use deterministic formatted identifier tokens (`SIG-{uuid8}-IIET-{yymmdd}`) rather than asymmetric PKI certificates.',
          'Browser telemetry deters casual copy-pasting but does not replace live proctoring or semantic plagiarism detection; no institutional college rollout has occurred.',
        ],
      },
      categorizedTechStack: [
        { label: 'Frontend', items: ['React 19', 'TypeScript', 'Tailwind CSS v4', 'Vite 8'] },
        { label: 'Backend & PDF', items: ['Python', 'FastAPI', 'Uvicorn', 'Pydantic v2', 'ReportLab', 'Pillow'] },
        { label: 'Auth & Security', items: ['PyJWT (HS256)', 'PBKDF2-HMAC-SHA256', 'RBAC Guards'] },
        { label: 'Database & Tooling', items: ['SQLite (WAL)', 'Pytest', 'Docker Compose'] },
        { label: 'Deployment', items: ['Vercel (Frontend)', 'Render (Backend)'] },
      ],
      futureImprovements: [
        'Add optional PostgreSQL adapter support alongside SQLite for persistent multi-instance cloud hosting.',
        'Introduce cryptographic asymmetric signing keys if official verifiable academic transcripts are later required.',
        'Support persisted similarity scan history rather than on-demand cohort recalculation.',
      ],
    },
  },
  {
    slug: 'aegis-sustainable-enviro',
    index: '02',
    name: 'AEGIS SUSTAINABLE ENVIRO',
    subtitle: 'Interactive Environmental Sustainability Experience',
    category: 'Hackathon · WebGL 3D & Geospatial',
    year: 'Aug 2026',
    badge: 'PIXXEL 2.0 HACKATHON · 9TH PLACE (TIED)',
    status: 'Live Prototype · 9th Place Tied',
    accentHex: '#2D6A4F',
    surfaceBgHex: '#F4F1EA',
    surfaceTextHex: '#111317',
    isDarkSurface: false,
    visualKind: 'aegis',
    sampleImage: '/projects/aegis-earth-atmos.jpg',
    shortDescription:
      'An interactive sustainability-focused project combining environmental concepts, 3D visualization and mapping experiences. It explores how technology can make environmental awareness more engaging and accessible.',
    techStack: ['Three.js', 'WebGL', 'Leaflet', 'JavaScript', 'HTML5 Canvas'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/aegis-sustainable-enviro',
    liveUrl: 'https://nimeshsurvegg-lgtm.github.io/aegis-sustainable-enviro/',
    caseStudy: {
      overview: [
        'Aegis Sustainable Enviro (also branded inside the app as Aegis 3.0—its active hackathon iteration) is an interactive browser experience developed for the Pixxel 2.0 Hackathon aligned with sustainability awareness themes such as Mission LiFE and urban circular practices.',
        'Created for students, everyday citizens, and hackathon evaluators, the project replaces passive tables and static sustainability infographics with explorable 3D spatial scenes, interactive recycling maps, habit calculators, and lightweight browser mini-games.',
        'In the Pixxel 2.0 Hackathon evaluation, the project placed 9th (Tied) among competing entries.',
      ],
      problem: [
        'Public sustainability platforms frequently present carbon metrics and recycling guidelines as dense static text or disconnected charts. Without tangible feedback or location context, users rarely connect personal habits—like transport choices, water use, or e-waste sorting—with physical city impact.',
        'Most student environmental prototypes also separate visual storytelling from practical utility such as finding nearby recycling points or verifying personal sustainability milestones.',
      ],
      solution: [
        'Aegis Sustainable Enviro combines multiple interactive lenses into a single client-side web application without heavy installation steps.',
        'Visitors can inspect a 3D Three.js Living City and textured Earth Pulse globe, explore stream-coded recycling hubs on a Leaflet map, log daily footprint actions across five categories, earn visual stamps inside a Digital Green Passport, and test sorting knowledge inside an interactive game zone backed by browser storage (`AegisDB 2.0`).',
      ],
      keyFeatures: [
        {
          title: 'Three.js Living City & Earth Pulse Digital Twin',
          detail:
            'Rendered in Three.js (`r128`) over WebGL, the visual core presents a stylized 3D cityscape with day/night atmosphere transitions alongside an interactive Earth globe layered with surface, cloud, and normal textures (`assets/textures/`).',
        },
        {
          title: 'Digital Green Passport & Printable Sustainability Credentials',
          detail:
            'Tracks user participation across 8 themed achievement stamps styled in an ICAO Machine-Readable Zone (MRZ) passport card format, allowing users to view progress tiers and print symbolic sustainability certificates cleanly from the browser.',
        },
        {
          title: 'Leaflet Recycling Discovery Map & EcoScan Helper',
          detail:
            'Integrates Leaflet `1.9.4` interactive mapping with simulated radar scanning and stream-categorized recycling drop-off markers, paired with an assistive EcoScan classification flow explaining how common waste items map to disposal streams.',
        },
        {
          title: 'Daily CO2e Habit Log & 4-in-1 Sustainability Game Zone',
          detail:
            'Includes interactive calculators spanning transport, household energy, waste, water, and food habits plus four mini-activities (waste sorting, HTML5 canvas arcade challenge, sustainability quiz, and memory match) persisted locally via `AegisDB 2.0`.',
        },
      ],
      architecture: {
        frontend:
          'Zero-build modular Vanilla JavaScript, semantic HTML5, responsive CSS3, HTML5 2D Canvas mini-games, Three.js r128 WebGL scenes, and Leaflet 1.9.4 mapping.',
        database:
          'Client-side persistence (`AegisDB 2.0` over browser storage) retaining habit logs, passport stamps, and game states without requiring server provisioning.',
        apisAndLibraries:
          'Three.js (r128), Leaflet 1.9.4, custom atmospheric raster textures in `assets/textures/`, and browser print styling.',
        dataFlow:
          'User habit entries, EcoScan interactions, map selections, and game completions update the in-browser `AegisDB 2.0` state -> Passport credential views and 3D/chart indicators react immediately inside the browser -> Hosted statically via GitHub Pages.',
        technicalDecisions: [
          'Using a static frontend architecture with WebGL and Leaflet enabled instant deployment on GitHub Pages with reliable offline/demo resilience during live hackathon judging.',
          'Bundling Earth atmosphere, cloud, and surface textures directly avoided external runtime asset failures under throttled conference Wi-Fi.',
        ],
      },
      engineeringContribution: [
        'Contributed to designing and implementing the interactive web experience, combining the Three.js visual showcase, Leaflet map integration, modular JavaScript state handling, and responsive mobile-friendly navigation layout.',
        'Clarified the iteration history cleanly: "Aegis 3.0" is the release branding used inside the `aegis-sustainable-enviro` project rather than a separate disconnected codebase.',
      ],
      technicalChallenges: [
        {
          challenge: 'Balancing Three.js WebGL scenes alongside HTML5 Canvas games and Leaflet maps without mobile overflow or frame drops',
          solution:
            'Isolated view panels cleanly, tuned geometry/texture footprints for browser compatibility, and structured dual desktop/mobile navigation rules to preserve responsive bounds on smaller screens.',
        },
        {
          challenge: 'Presenting sustainability education cohesively across multiple mini-modules',
          solution:
            'Unified all activities (habit log, map exploration, quiz/games) around the Digital Green Passport stamp loop so each interaction feeds one visible learner profile.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Deployed live static prototype on GitHub Pages; earned 9th Place (Tied) at Pixxel 2.0 Hackathon.',
        implemented: [
          'Working 3D Three.js Living City & Earth Pulse views, Leaflet recycling map exploration, CO2e calculator, Digital Green Passport credential view, and 4-in-1 Sustainability Game Zone.',
        ],
        verifiedNotes: [
          'Pixxel 2.0 Hackathon — 9th Place (Tied). Recognition reflects hackathon prototype judging rather than production municipal adoption.',
        ],
        limitations: [
          'All data persistence (`AegisDB 2.0`), recycling hub pins, and EcoScan classifications operate client-side with prototype datasets rather than live municipal telemetry or cloud databases.',
        ],
      },
      categorizedTechStack: [
        { label: 'Frontend', items: ['JavaScript', 'HTML5', 'CSS3'] },
        { label: 'Visualization & Geo', items: ['Three.js (r128)', 'WebGL', 'HTML5 Canvas', 'Leaflet 1.9.4'] },
        { label: 'Persistence & Deployment', items: ['Browser Storage (AegisDB 2.0)', 'GitHub Pages'] },
      ],
      futureImprovements: [
        'Connect the Leaflet hub finder to verified municipal open-data directories or crowdsourced verified drop-off APIs.',
        'Back passport stamps and user progress with server authentication if deployed beyond a static hackathon demo.',
      ],
    },
  },
  {
    slug: 'ascendr-ai',
    index: '03',
    name: 'ASCENDR.AI',
    subtitle: 'AI-Powered Student Career Development Platform',
    category: 'Full-Stack · Career & Learning OS',
    year: 'Nov 2026',
    badge: 'DEPLOYED ON RENDER',
    status: 'Deployed Prototype',
    accentHex: '#D9A441',
    surfaceBgHex: '#10141B',
    surfaceTextHex: '#F4F1EA',
    isDarkSurface: true,
    visualKind: 'ascendr',
    shortDescription:
      'An AI-assisted platform exploring how students can assess their capabilities, discover career directions and organize their professional development. It brings career exploration and technical learning into a unified experience.',
    techStack: ['React', 'TypeScript', 'Express', 'Gemini API', 'Tavily API'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/ascendr.ai',
    liveUrl: 'https://ascendr-ai.onrender.com',
    demoVideoUrl:
      'https://drive.google.com/file/d/1ZAfp9qWsiPa-zjgPq0JjP1PQ01R03rfb/view?usp=drive_link',
    caseStudy: {
      overview: [
        'Ascendr.AI is a full-stack student career development prototype created to explore how structured skill assessments, guided CS practice, career research, and project documentation can live in a single workspace.',
        'Designed primarily for engineering undergraduates unsure how classroom coursework maps to software roles, it connects onboarding diagnostics, career comparison, interactive CS concept simulators, coding exercises, and resume/job-scam checks into a unified multi-view application.',
      ],
      problem: [
        'Students frequently jump between disconnected tools: passive video playlists with no structured skill verification, generic quiz sites that offer broad career labels without reasoning, unverified job listings, and separate coding portals disconnected from conceptual systems understanding.',
        'Early-year learners struggle especially to see concrete gaps between their current fundamentals and target roles without getting overwhelmed.',
      ],
      solution: [
        'Ascendr.AI organizes 22 interactive React workspace views around a single evolving student state stored via an Express 5 backend.',
        'Users begin with an onboarding flow (`Astra`) that evaluates skills and goals, review matched career pathways and skill gaps, practice concepts in interactive CS simulators and a browser coding lab, research live industry roles via the Research Agent, and run resume feedback or internship scam heuristics before generating a Skill Passport view.',
      ],
      keyFeatures: [
        {
          title: 'Multi-Stage Career Diagnostic & Recommendation Flow',
          detail:
            'Combines an 11-step structured onboarding intake with career matching, side-by-side role comparisons, pathway simulations, and skill-gap prioritization backed by deterministic rule evaluators in `server/aiService.ts`.',
        },
        {
          title: 'Live Gemini + Tavily Career Research Agent',
          detail:
            '`server/agentService.ts` exposes session-tracked research endpoints (`/api/agent/chat`, `/api/agent/sessions`, `/api/agent/reports`) combining Google Gemini (`gemini-2.0-flash`) synthesis with live web search citations from the Tavily API (with a 12-hour in-memory result cache and graceful fallback templates when keys are absent).',
        },
        {
          title: 'Interactive Core CS Simulators & Browser Coding Lab',
          detail:
            'Visualizes Operating System CPU scheduling, database B-Tree index lookups, and TCP 3-way handshakes alongside a browser coding workspace backed by `/api/coding-lab/run` and a Project Studio supporting oral viva reflection.',
        },
        {
          title: 'Resume Feedback, Interview Simulator & ScamShield Check',
          detail:
            'Inspects submitted resume bullets for structural strength, runs multi-turn interview prompt sessions, and checks job/internship descriptions against common red-flag patterns (`ScamShield`) via local pattern analysis.',
        },
        {
          title: 'Persona Switcher & Skill Passport View',
          detail:
            'Allows testing the workspace across seeded student personas (`/api/personas`) and summarizes completed modules into a shareable Skill Passport card (`ASCENDR-PASSPORT-2027-...`).',
        },
      ],
      architecture: {
        frontend:
          'React 19, TypeScript, Vite 8, and Tailwind CSS v4 spanning 22 workspace views (`src/views/`), `lucide-react` icons, and celebration micro-interactions (`canvas-confetti`).',
        backend:
          'Node.js + Express 5 server run via `tsx` (`server/index.ts`), separated cleanly into `agentService.ts` (external LLM/search agent orchestration), `aiService.ts` (deterministic career/evaluation workflows), and `db.ts`.',
        database:
          'Atomic JSON file persistence on disk (`server/data/database.json` via `server/db.ts`) eliminating external DB provisioning while keeping state serializable across requests.',
        authentication:
          'No login wall or production auth system is active; uses a single active student session (`student_me`) with demo persona switching (`/api/student/persona/:id`) for rapid showcase testing.',
        apisAndLibraries:
          'Google Gemini API (`gemini-2.0-flash`) and Tavily Search API (`api.tavily.com/search`) integrated exclusively inside `server/agentService.ts`; Express 5, TypeScript, Tailwind CSS v4.',
        dataFlow:
          'Frontend views call Express REST routes -> `/api/agent/*` queries Tavily search + Gemini 2.0 Flash (or local fallback if API keys are missing/throttled) -> Onboarding, resume analysis, scam detection, and simulator endpoints run local rule logic and commit updates atomically to `database.json`.',
        technicalDecisions: [
          'Isolating Gemini + Tavily calls exclusively inside `agentService.ts` with cached search queries and local fallbacks prevented API quota exhaustion from breaking the entire application.',
          'Separating rule-based career heuristics (`aiService.ts`) made multi-step flows deterministic and fast to debug via `server/test-suite.ts`.',
        ],
      },
      engineeringContribution: [
        'Designed and built the 22-view React + TypeScript interface alongside the Express 5 REST server and atomic JSON persistence layer (`server/db.ts`).',
        'Implemented the Gemini + Tavily career research agent (`server/agentService.ts`) with in-memory caching and fallback handling, plus the heuristic career/resume/scam pipelines (`server/aiService.ts`) and HTTP test suite (`server/test-suite.ts`).',
      ],
      technicalChallenges: [
        {
          challenge: 'Keeping live AI research responsive without burning rate limits or failing offline demos',
          solution:
            'Added a 12-hour in-memory Tavily query cache and structured deterministic fallback reasoning (`generateLocalReasoningResponse` / `generateVerifiedFallbackCitations`) whenever API keys are absent or external calls fail.',
        },
        {
          challenge: 'Safely distinguishing real external AI features from heuristic prototype modules',
          solution:
            'Kept clear separation between `agentService.ts` (real Gemini + Tavily orchestration) and `aiService.ts` (rule-based diagnostic/viva/scam evaluators) rather than mislabeling heuristic checks as live LLM inference.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Deployed live prototype on Render with an automated Express integration test suite (`server/test-suite.ts`) and recorded video walkthrough.',
        implemented: [
          'Live Render prototype with 22 interactive frontend views, Express API routes, atomic JSON storage, live Gemini + Tavily career research integration (with key-less fallbacks), CS visualizers, and persona switching.',
        ],
        limitations: [
          'Only the Research Agent (`agentService.ts`) uses Gemini/Tavily; onboarding, Socratic tutor, viva, resume ATS check, ScamShield, and Digital Twin run on deterministic local heuristics.',
          'The Coding Lab executes JavaScript using `new Function(...)` in the Node process rather than an isolated V8 container, and Python test runs return mocked passing states; Skill Passport tokens are formatted identifiers rather than cryptographic hashes.',
          'No user account authentication or production SQL/cloud database is currently wired.',
        ],
      },
      categorizedTechStack: [
        { label: 'Frontend', items: ['React 19', 'TypeScript', 'Vite 8', 'Tailwind CSS v4'] },
        { label: 'Backend', items: ['Node.js', 'Express 5', 'tsx'] },
        { label: 'External AI & Search', items: ['Google Gemini API (gemini-2.0-flash)', 'Tavily Search API'] },
        { label: 'Storage & Testing', items: ['Atomic JSON (`database.json`)', 'HTTP Test Suite', 'Render'] },
      ],
      futureImprovements: [
        'Execute user-submitted code inside isolated Web Workers or sandboxed runtime containers supporting real Python execution.',
        'Replace JSON file storage with authenticated relational persistence (`PostgreSQL` or `SQLite`) and real password/session management.',
        'Upgrade Skill Passport identifiers with verifiable server-signed tokens tied to actual submitted test artifacts.',
      ],
    },
  },
  {
    slug: 'agentic-placement-intelligence',
    index: '04',
    name: 'AGENTIC PLACEMENT INTELLIGENCE',
    subtitle: 'Evidence-Backed Campus Placement Platform',
    category: 'Multi-Tenant · Governance & Records',
    year: 'Nov 2026',
    badge: '42-TABLE SQLITE · SHA-256 LEDGER',
    status: 'Deployed on Render',
    accentHex: '#E85D2A',
    surfaceBgHex: '#EAE5DA',
    surfaceTextHex: '#111317',
    isDarkSurface: false,
    visualKind: 'placement',
    shortDescription:
      'A campus placement information platform built around structured records, evidence collection and human verification workflows. It explores how students, recruiters and placement administrators can interact with more transparent placement information.',
    techStack: ['Node.js', 'Express', 'SQLite', 'JavaScript', 'JWT'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/agentic-placement-intelligence',
    liveUrl: 'https://agentic-placement-intelligence.onrender.com',
    caseStudy: {
      overview: [
        'Agentic Placement Intelligence is a multi-tenant web platform engineered to model structured campus placement coordination across four stakeholder perspectives: Students, Training & Placement Officers (TPOs), Recruiters, and University Administrators.',
        'Rather than treating placement readiness as self-declared checkboxes or scattered spreadsheets, the system centers every student skill claim around an explicit verification lifecycle (`Claimed -> Observed -> Evidence-linked -> Verified -> Expired`), human approval workflows, and tamper-evident audit logging.',
      ],
      problem: [
        'Campus placement cells commonly coordinate hundreds of student profiles, company eligibility rules, academic backlogs, and interview shortlists across manual spreadsheets and ad-hoc email threads.',
        'This fragmentation makes it hard for recruiters to distinguish verified practical proof from inflated resume keywords, creates inconsistent eligibility interpretations, and leaves placement officers without traceable audit histories when disputes or accreditation reviews arise.',
      ],
      solution: [
        'The platform structures campus placement data inside an Express 5 + native Node `node:sqlite` backend implementing multi-tenant isolation (`req.tenantId` and `dbService.forTenant()`), role-based portals, explainable rule matching, and cryptographic hash chaining for audit logs.',
        'Students track readiness pillars and attach supporting artifacts to skill records (`Claimed -> Observed -> Verified`). TPO administrators review evidence queues, enforce eligibility criteria, inspect fairness diagnostics, and export structured ExcelJS reports, while recruiters browse verified profiles and universities monitor multi-campus governance.',
      ],
      keyFeatures: [
        {
          title: 'Four Distinct Role-Based Portals & Six RBAC Permission Tiers',
          detail:
            'Middleware (`middleware/auth.js`) enforces tenant-scoped access across `STUDENT`, `TP_OFFICER`, `RECRUITER`, `UNIVERSITY_ADMIN`, `COLLEGE_ADMIN`, and `DEPARTMENT_HEAD` roles, surfacing dedicated Student, TPO Admin, Recruiter Discovery, and University Governance views in the browser UI.',
        },
        {
          title: 'Claimed -> Observed -> Verified Skill Lifecycle',
          detail:
            'Tracks each competency in SQLite (`student_skills` and `evidence` tables) through formal states (`Claimed`, `Observed`, `Evidence-linked`, `Verified`, `Expired`), ensuring self-reported skills are visually distinguished from human-reviewed verified capabilities.',
        },
        {
          title: 'SHA-256 Chained Audit Ledger & Integrity Check',
          detail:
            'System actions append entries to a prev-hash linked SHA-256 chain (`crypto.createHash(\'sha256\')`) across `audit_logs` (`services/db.js`, `services/auditLedger.js`) with an integrity verification routine (`verifyAuditIntegrity()`). Crucially, this proves internal record sequence integrity after logging—not independent external truth of self-submitted claims, which still require human evidence review.',
        },
        {
          title: 'Declarative Eligibility Rules, Fairness Monitor & Cross-Tenant Checks',
          detail:
            'Separates rule evaluation (`declarativeEligibility.js`), parity checks (`fairnessMonitor.js`), accreditation workbook generation via `exceljs`, and automated cross-tenant isolation tests (`crossTenantLeakTest.js`).',
        },
        {
          title: 'Prototype W3C Verifiable Credential Endpoint (Scoped Honestly)',
          detail:
            'Includes `GET /api/students/:id/w3c-vc` demonstrating W3C credential JSON shaping (`Ed25519Signature2020`). In the current implementation, the Ed25519 signature envelope is a structural stub/placeholder paired with the live SHA-256 ledger rather than live asymmetric key signing.',
        },
      ],
      architecture: {
        frontend:
          'Zero-build ES2024 Vanilla JavaScript (`public/js/app.js`, `app-v2.js`), custom CSS dashboards, and vendored Chart.js (`public/vendor/chart.min.js`) for readiness/cohort charts.',
        backend:
          'Node.js 22+ and Express 5 (`server.js`, `routes/auth.js`, `routes/api.js`) with Zod request validation and `exceljs` spreadsheet generation.',
        database:
          'Native `node:sqlite` (`DatabaseSync` in `services/db.js`, `data/placement.db`) initialized from `data/schema.sql` containing 42 `CREATE TABLE IF NOT EXISTS` statements, alongside in-memory prototype fixtures (`data/db.js`) used by some analytical modules.',
        authentication:
          '`bcryptjs` (cost 12), HS256 JWT tokens stored via `httpOnly` cookie (`auth_token`) or Bearer headers, SHA-256 hashed session records in SQLite `sessions` with 30-minute inactivity timeout, 5-attempt/15-min login rate limiting, and optional 6-digit in-memory 2FA flow.',
        apisAndLibraries:
          'Express 5, `node:sqlite`, `bcryptjs`, `jsonwebtoken`, `zod`, `cookie-parser`, `exceljs`, `cors`, Node `crypto`.',
        dataFlow:
          'User signs in via `/api/auth/login` -> `middleware/auth.js` validates hashed session + extracts `req.tenantId` -> Portal requests validate payloads via Zod -> SQLite queries scope data to tenant -> State changes record prev-hash chained SHA-256 audit entries.',
        technicalDecisions: [
          'Using Node 22 built-in `node:sqlite` avoided native C++ SQLite addon compilation issues on Render deployments while enabling synchronous relational transactions across 42 tables.',
          'Separating tenant boundaries at the middleware/query helper level enabled running automated cross-tenant leak test assertions in CI.',
        ],
      },
      engineeringContribution: [
        'Designed the 42-table SQLite relational schema (`data/schema.sql`), tenant isolation pattern, authentication middleware (`bcryptjs` + JWT + session hashing), and Express API routing.',
        'Built the multi-portal frontend interface (`public/`), SHA-256 audit hash chaining (`audit_logs`), ExcelJS export handlers, and 17-test automated Node `assert` test suite + GitHub Actions CI workflow.',
      ],
      technicalChallenges: [
        {
          challenge: 'Preventing accidental cross-campus data leakage in shared multi-tenant endpoints',
          solution:
            'Centralized `req.tenantId` injection and `dbService.forTenant()` query scoping, reinforced by automated cross-tenant leak assertions in `tests/test-suite.js`.',
        },
        {
          challenge: 'Balancing structured cryptographic auditability without overclaiming PKI maturity',
          solution:
            'Implemented real SHA-256 prev-hash chaining on `audit_logs` while explicitly scoping the W3C VC (`Ed25519Signature2020`) endpoint as an experimental JSON-LD schema demonstration pending key-management infrastructure.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Deployed live on Render with 17 automated Node `assert` tests (`tests/test-suite.js`), `scripts/test_v2_endpoints.js`, and GitHub Actions CI.',
        implemented: [
          'Authenticated multi-tenant portals for Students, TPOs, Recruiters, and University Admins; 42-table SQLite database; SHA-256 audit ledger; Chart.js analytics; and ExcelJS exports.',
        ],
        limitations: [
          'Several analytics helpers (`declarativeEligibility.js`, `fairnessMonitor.js`, `crossTenantLeakTest.js`) currently query the seeded `data/db.js` fixture store rather than migrating completely onto SQLite.',
          'The W3C Verifiable Credential endpoint (`Ed25519Signature2020`) emits a stubbed signature string, and `sync-github` populates simulated repository metadata rather than querying live GitHub/AST parsers.',
          '2FA OTP verification and login rate limits store state in-memory per process.',
        ],
      },
      categorizedTechStack: [
        { label: 'Frontend', items: ['JavaScript (ES2024)', 'HTML5 / CSS3', 'Chart.js'] },
        { label: 'Backend & Validation', items: ['Node.js 22+', 'Express 5', 'Zod', 'ExcelJS'] },
        { label: 'Database & Auth', items: ['Native `node:sqlite` (42 Tables)', 'bcryptjs', 'JWT + HttpOnly Cookies', 'SHA-256 Ledger'] },
        { label: 'Testing & Hosting', items: ['Node `assert` Suite', 'GitHub Actions CI', 'Render'] },
      ],
      futureImprovements: [
        'Migrate remaining in-memory eligibility/fairness services completely onto parameterized SQLite queries.',
        'Replace the W3C VC Ed25519 stub with genuine asymmetric key signing (`node:crypto` Ed25519 keypairs) and tenant DID rotation.',
        'Integrate live GitHub API / webhook evidence fetching for verified repository ownership checks.',
      ],
    },
  },
  {
    slug: 'mumbair-prototype',
    index: '05',
    name: 'MUMBAIR',
    subtitle: 'Interactive Urban Air Quality Exploration',
    category: 'Civic Tech · Geospatial Prototype',
    year: 'Jul 2026',
    badge: '24 WARDS · CPCB NAQI ENGINE',
    status: 'Working Prototype',
    accentHex: '#D9A441',
    surfaceBgHex: '#11161A',
    surfaceTextHex: '#F4F1EA',
    isDarkSurface: true,
    visualKind: 'mumbair',
    shortDescription:
      "A prototype exploring Mumbai's air-quality information through geographic visualization, pollutant data and interactive maps. It aims to make environmental information easier to explore and understand.",
    techStack: ['JavaScript', 'Leaflet', 'Chart.js', 'Open-Meteo API', 'HTML5'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/mumbair-prototype',
    liveUrl: 'https://nimeshsurvegg-lgtm.github.io/mumbair-prototype/',
    caseStudy: {
      overview: [
        'MumbAIR is a mobile-first civic and environmental web prototype tailored to Greater Mumbai’s 24 municipal wards. Built for residents, students, and civic reviewers, it makes regional air-quality readings easier to explore spatially while modeling how ward-level civic incident reporting workflows could operate.',
        'Rather than displaying opaque third-party AQI badges without explanation, MumbAIR exposes Indian CPCB National Air Quality Index (NAQI) breakpoint math alongside ward maps, individual pollutant series, and clear provenance labeling distinguishing forecast grid models from offline fallback baselines.',
      ],
      problem: [
        'Urban residents often see a single city-wide AQI figure that masks sharp neighborhood variation across wards, omits dominant pollutants (such as PM2.5 vs. PM10 or NO2), and rarely clarifies whether a reading comes from a ground sensor, satellite/reanalysis grid, or fallback estimate.',
        'At the same time, citizen reports of local pollution sources—such as construction dust or waste burning—lack structured ward-level routing and transparent status tracking.',
      ],
      solution: [
        'MumbAIR pairs a Leaflet interactive map covering Greater Mumbai’s 24 BMC wards with a client-side CPCB NAQI computation engine, Open-Meteo / Copernicus CAMS live telemetry retrieval, and an interactive civic workflow simulation across citizen and authority views persisted in browser storage.',
      ],
      keyFeatures: [
        {
          title: 'Official CPCB NAQI Linear Breakpoint Engine',
          detail:
            '`js/utils.js` computes sub-indices via India’s Central Pollution Control Board piecewise linear formula across 7 pollutants (PM2.5, PM10, NO2, SO2, CO, O3, NH3), automatically normalizing CO µg/m³ to mg/m³ and enforcing the CPCB minimum 3-parameter (with particulate) validity check (`isOfficial`).',
        },
        {
          title: 'Explicit Data Provenance (Model Grid vs. Offline Simulation)',
          detail:
            '`js/api.js` queries Open-Meteo Copernicus CAMS grid endpoints (`air-quality-api.open-meteo.com`) and weather feeds with 15-minute coordinate caching. When offline or unreachable, it switches cleanly to a simulated diurnal baseline explicitly labeled `SIMULATION_BASELINE` (`isSimulated: true`) rather than masquerading as live readings.',
        },
        {
          title: 'Interactive 24-Ward Mumbai Map & Chart Exploration',
          detail:
            'Built with Leaflet `1.9.4` and Chart.js `4.4.1`, displaying Mumbai’s coastline, 24 BMC wards, CAAQMS reference markers, and four switchable base layers (street, satellite, light gray, OSM HOT).',
        },
        {
          title: 'Citizen Incident Flow & Authority Triage Prototype',
          detail:
            'Demonstrates a multi-role browser state machine (`js/auth.js`, `CONFIG.STATUS_LIFECYCLE`) spanning 16 report states, role-filtered operations queues, XSS HTML escaping, and CSV formula-injection neutralization.',
        },
      ],
      architecture: {
        frontend:
          'Zero-build modular ES5/ES6 JavaScript (`window.MumbAIR` namespace), HTML5, CSS3, with vendored `Leaflet 1.9.4` and `Chart.js 4.4.1`.',
        backend:
          'Lightweight static Node.js HTTP server (`serve.js`) for local development, deployed statically via GitHub Pages; zero custom API backend is running in production.',
        database:
          'Browser `localStorage` (`mumbair_state_v4`, `mumbair_auth_session_v4`) for prototype persistence. The repository also includes an authored 12-table PostgreSQL / Supabase Row-Level Security blueprint (`supabase/schema.sql`) prepared as a target backend architecture, currently unconnected in JS.',
        authentication:
          'Client-side demo persona switching (`CITIZEN`, `FIELD_OFFICER`, `WARD_OFFICER`, `DEPARTMENT_HEAD`, `CITY_ADMIN`, `SUPER_ADMIN`) saved locally to inspect role workflows.',
        apisAndLibraries:
          'Open-Meteo Air Quality (Copernicus CAMS grid estimates) and Forecast APIs; Leaflet 1.9.4; Chart.js 4.4.1.',
        dataFlow:
          'Leaflet ward selection reads cached 15-min Open-Meteo/CAMS responses (or tagged offline baseline) -> `utils.js` computes CPCB sub-indices and dominant pollutant -> Chart.js & ward overlays update -> Prototype citizen reports write to sanitized `localStorage` state.',
        technicalDecisions: [
          'Implementing CPCB NAQI equations client-side with unit tests (`tests/run-tests.js`) kept calculation logic auditable and independent of vendor AQI scales.',
          'Bundling Leaflet and Chart.js assets directly inside `vendor/` ensured deterministic offline-ready static hosting.',
        ],
      },
      engineeringContribution: [
        'Engineered the CPCB NAQI interpolation utility, Open-Meteo/CAMS fetch layer with offline fallback tagging, 24-ward Leaflet mapping config, Chart.js views, and `tests/run-tests.js` Node test suite (38 unit checks covering math, sanitization, RBAC, and SLA logic).',
        'Authored the target Supabase/PostgreSQL RLS schema (`supabase/schema.sql`) and static Node development server.',
      ],
      technicalChallenges: [
        {
          challenge: 'Distinguishing modeled atmospheric grid estimates from physical ground monitoring stations',
          solution:
            'Tagged Copernicus CAMS API outputs clearly as model-grid estimates and separated offline fallback datasets under explicit `SIMULATION_BASELINE` flags inside both API handlers and UI labels.',
        },
        {
          challenge: 'Supporting repeatable automated testing on vanilla browser modules without a bundler',
          solution:
            'Built `tests/run-tests.js` using Node environment mocks (`window`/`localStorage`) to verify CPCB breakpoints, CO unit scaling, XSS escaping, and state transitions offline.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Working interactive frontend prototype live on GitHub Pages with 38 passing automated Node unit checks.',
        implemented: [
          'Live Leaflet map across 24 Mumbai wards, Open-Meteo / Copernicus CAMS integration, CPCB NAQI 7-pollutant interpolation, Chart.js views, and local prototype civic workflow.',
        ],
        verifiedNotes: [
          'Node unit test suite (`tests/run-tests.js`, 38 tests documented) covers NAQI formulas, sanitization, and state rules.',
        ],
        limitations: [
          'This is a client-side educational/engineering prototype with zero official BMC or Maharashtra government integration.',
          'Atmospheric numbers come from global Copernicus CAMS grid models or offline baseline simulation rather than live municipal sensor hardware.',
          'The `supabase/schema.sql` PostgreSQL database schema is an architectural blueprint only and is not connected in live code.',
        ],
      },
      categorizedTechStack: [
        { label: 'Frontend & Geo', items: ['JavaScript (ES6+)', 'HTML5 / CSS3', 'Leaflet 1.9.4', 'Chart.js 4.4.1'] },
        { label: 'Data & Calculations', items: ['Open-Meteo API', 'Copernicus CAMS Grid', 'CPCB NAQI Breakpoints'] },
        { label: 'Architecture Blueprint', items: ['Node.js (`serve.js`)', 'LocalStorage', 'PostgreSQL/Supabase SQL Blueprint'] },
        { label: 'Testing & Hosting', items: ['Node Test Runner (`tests/run-tests.js`)', 'GitHub Pages'] },
      ],
      futureImprovements: [
        'Wire `supabase/schema.sql` with live Supabase Auth and PostgREST APIs to persist multi-user civic tickets securely across devices.',
        'Integrate live verified open physical CAAQMS station feeds alongside Copernicus CAMS gridded estimates for direct station-to-grid comparison.',
      ],
    },
  },
  {
    slug: 'text-to-handwritten',
    index: '06',
    name: 'TEXT TO HANDWRITTEN',
    subtitle: 'Java-Based Handwriting-Style Text Rendering',
    category: 'Java · Graphics & Studio App',
    year: 'Jul 2026',
    badge: 'PURE JAVA AWT RENDERER',
    status: 'Working CLI & Studio',
    accentHex: '#E85D2A',
    surfaceBgHex: '#F4F1EA',
    surfaceTextHex: '#111317',
    isDarkSurface: false,
    visualKind: 'handwritten',
    sampleImage: '/projects/text-to-handwritten-sample.png',
    shortDescription:
      'A Java application that transforms digital text into customizable handwriting-style images using graphics rendering and image transformations.',
    techStack: ['Java', 'Java AWT', 'BufferedImage', 'AffineTransform', 'PNG Export'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/text-to-handwritten',
    caseStudy: {
      overview: [
        'Text to Handwritten (expanded in the repository as Handwrite Studio alongside the root `TextToHandwritten.java` CLI) is a Java graphics engineering project that transforms digital text into organic, human-like handwritten pages.',
        'Rather than relying on generative AI image models, the renderer uses deterministic procedural geometry and Java 2D transforms to break mechanical font uniformity across words, baselines, ink thickness, and paper textures.',
      ],
      problem: [
        'Applying a standard handwriting TrueType font onto a plain document still looks unmistakably computer-generated: every letter sits along a pixel-perfect horizontal baseline, repeats identical glyph spacing, has uniform slant, and never shows subtle human variation or natural corrections.',
      ],
      solution: [
        'The application builds a procedural rendering pipeline in Java AWT (`Graphics2D`, `BufferedImage`, `Font`, `FontMetrics`, and `AffineTransform`) that applies controlled randomization to every word and glyph while rendering ruled, grid, vintage, or exam-sheet paper substrates.',
        'Alongside the standalone interactive Java CLI (`TextToHandwritten.java`), the repository includes a zero-dependency Java HTTP server (`HandwriteServer.java`) paired with a React + TypeScript Handwrite Studio UI for interactive customization, `.docx`/`.pdf` document import, and multi-page PNG/PDF/ZIP export.',
      ],
      keyFeatures: [
        {
          title: 'AffineTransform Slant Derivation & Word Rendering (`renderProceduralWord`)',
          detail:
            '`FontManager.java` loads 9 bundled handwriting `.ttf` fonts (`Caveat`, `Patrick Hand`, `Kalam`, `Dancing Script`, etc.) and applies configurable slant via `AffineTransform.shear(slantAngle, 0)`. `HandwritingEngine.java` iterates character-by-character inside `renderProceduralWord`, saving `Graphics2D` transforms and applying randomized vertical baseline jitter (`yJitter`) and rotation (`angle`) per glyph.',
        },
        {
          title: 'Simulated Ink Reinforcement & Natural Cross-Out Mistakes',
          detail:
            'When ink stroke weight exceeds `1.2`, the renderer overlays an offset `g2d.translate(0.35, 0.25)` pass to give glyphs fuller ballpoint/gel presence. Enabling `mistakeSimulation` invokes `scrambleWord(word, rng)` on longer words (> 3 chars), renders the misspelled token, draws a strike-through line (`g2d.drawLine`), and continues with the corrected word.',
        },
        {
          title: '11 Procedural Paper Presets & Ink Palette Customization',
          detail:
            '`PaperRenderer.java` paints procedurally textured paper styles defined in `PaperStyle.Type` (`BLANK_WHITE`, `RULED`, `RULED_RED_MARGIN`, `DOUBLE_LINE`, `GRID`, `GRAPH`, `DOTTED`, `CREAM_PARCHMENT`, `VINTAGE`, `EXAM_SHEET`, `CUSTOM_IMAGE`) with customizable ink colors.',
        },
        {
          title: 'CLI Pipeline & Handwrite Studio Multi-Format Exports',
          detail:
            'Outputs standard paginated `handwritten_page*.png` via `ImageIO.write`, custom zero-dependency PDF 1.4 documents (`PdfRenderer.java` embedding JPEG streams), and ZIP archives (`ZipExporter.java`) over `com.sun.net.httpserver.HttpServer` (`port 8080`) consumed by a React 18 Studio frontend.',
        },
      ],
      architecture: {
        frontend:
          'Optional Handwrite Studio UI built with React 18, TypeScript, Vite 6, and Tailwind CSS v3 featuring HTML5 Canvas preview plus client `.docx` (`mammoth`) and `.pdf` (`pdfjs-dist`) text extraction.',
        backend:
          'Dual entry: standalone Java CLI (`TextToHandwritten.java`) AND a zero-external-JAR pure JDK `HttpServer` (`HandwriteServer.java`) exposing `/api/render`, `/api/fonts`, `/api/documents`, `/api/export/pdf`, and `/api/export/zip`.',
        database:
          'Local filesystem JSON persistence (`data/documents/*.json` via `DocumentStorage.java`) for Studio documents alongside generated PNG/PDF outputs.',
        apisAndLibraries:
          'JDK 8+ (`java.awt.Graphics2D`, `BufferedImage`, `AffineTransform`, `FontMetrics`, `javax.imageio.ImageIO`, `com.sun.net.httpserver.HttpServer`); optional UI uses `jspdf`, `jszip`, `mammoth`, `pdfjs-dist`. Strictly procedural graphics—zero AI models used.',
        dataFlow:
          'Plain text (CLI stdin, `.txt`, or imported `.docx`/`.pdf`) -> Line wrapper measures margins via `FontMetrics` -> `PaperRenderer` paints sheet backdrop onto `BufferedImage` -> `HandwritingEngine` applies `AffineTransform` slant, per-char translation/rotation jitter, and optional `scrambleWord` cross-outs -> `ImageIO` / `PdfRenderer` / `ZipExporter` encodes output.',
        technicalDecisions: [
          'Using pure JDK standard libraries (`Graphics2D` + `HttpServer`) eliminated Maven/Gradle external JAR dependencies for the backend renderer, making compilation portable with standard `javac`.',
          'Generating pages deterministically with procedural Java 2D transforms keeps output legible, customizable, and fast without needing neural synthesis.',
        ],
      },
      engineeringContribution: [
        'Implemented the procedural `Graphics2D` & `AffineTransform` handwriting renderer (`HandwritingEngine.java`, `FontManager.java`), 11 procedural paper styles (`PaperRenderer.java`), zero-dependency PDF/ZIP writers, pure-JDK HTTP server (`HandwriteServer.java`), and React/TypeScript Studio frontend.',
      ],
      technicalChallenges: [
        {
          challenge: 'Adding natural irregularity to glyphs without drifting off ruled lines or clipping page margins',
          solution:
            'Bounded per-character `yJitter` and rotation amplitudes around line baselines while restoring the `Graphics2D` transform state (`origTx`) after every character and wrapping words using exact `FontMetrics` advance measurements.',
        },
        {
          challenge: 'Exporting multi-page PDF files in pure Java without heavyweight external PDF libraries',
          solution:
            'Built `PdfRenderer.java` to write compact PDF 1.4 object streams directly embedding rendered page `BufferedImage` JPEG buffers.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Working pure Java CLI tool + modular full-stack Handwrite Studio backend/frontend with sample rendered PNG output (`sample_output.png`) in the repository.',
        implemented: [
          '9 bundled `.ttf` handwriting fonts, 11 `PaperStyle.Type` sheets, CLI generator (`TextToHandwritten.java`), JDK HTTP REST server, PNG/PDF/ZIP export, and React 18 Studio frontend.',
        ],
        limitations: [
          'This tool applies procedural jitter and geometric transforms to TrueType glyphs—it does not learn personalized handwriting strokes using AI/ML.',
          'While compiled test classes (`FullTestSuite.class`) exist in `backend/bin`, the original `FullTestSuite.java` source file is missing from the checked-in source tree.',
        ],
      },
      categorizedTechStack: [
        { label: 'Core Graphics Engine', items: ['Java 8+', 'Java AWT Graphics2D', 'BufferedImage', 'AffineTransform', 'ImageIO'] },
        { label: 'Java HTTP & Export', items: ['JDK `HttpServer`', 'Custom PDF 1.4 Writer', 'ZipExporter', 'JSON File Storage'] },
        { label: 'Studio Frontend (Optional)', items: ['React 18', 'TypeScript', 'Vite 6', 'Tailwind CSS', 'HTML5 Canvas'] },
      ],
      futureImprovements: [
        'Restore and check in the complete `FullTestSuite.java` automated regression suite source alongside visual golden-image checks.',
        'Add Bezier ligature connectors between adjacent cursive characters for smoother script joins.',
      ],
    },
  },
];

export const ARCHIVE_PROJECTS: ProjectCaseStudy[] = [
  {
    slug: 'plagiarism-detector',
    index: '07',
    name: 'PLAGIARISM DETECTOR PRO',
    subtitle: 'Multithreaded Java Swing Batch Document Comparison Tool',
    category: 'Desktop · Concurrency & Algorithms',
    year: 'Jul 2026',
    badge: 'JAVA SWING · LCS ENGINE',
    status: 'Desktop Utility',
    accentHex: '#E85D2A',
    surfaceBgHex: '#14181F',
    surfaceTextHex: '#F4F1EA',
    isDarkSurface: true,
    shortDescription:
      'A desktop Java application that compares multiple text documents concurrently to measure lexical overlap and export structured similarity reports.',
    techStack: ['Java 11+', 'Java Swing', 'ExecutorService', 'LCS Algorithm'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/plagiarism-detector',
    caseStudy: {
      overview: [
        'Plagiarism Detector Pro is a desktop Java application designed to help compare batches of plain-text student submissions or articles side-by-side without uploading files to external cloud servers.',
        'It combines dynamic programming sequence matching with Java desktop concurrency (`ExecutorService` and `SwingWorker`) to evaluate pairwise textual similarity across multi-document batches and export tabular CSV reports.',
      ],
      problem: [
        'Checking a batch of dozens of text files manually or running sequential nested comparisons on the UI thread causes desktop applications to freeze and quickly becomes impractical as file counts grow ($n(n-1)/2$ pairs).',
        'At the same time, basic word-count comparisons ignore word ordering, whereas keeping comparisons purely algorithmic and local preserves student privacy without requiring paid web services.',
      ],
      solution: [
        'The application offloads all pairwise Longest Common Subsequence (LCS) dynamic-programming comparisons into a background thread pool managed by `ExecutorService` while driving UI progress updates cleanly through `SwingWorker`.',
        'Before comparison, stop-word filtering reduces noise from common filler terms so similarity percentages focus more on meaningful shared phrasing, with final pairwise scores exportable to CSV.',
      ],
      keyFeatures: [
        {
          title: 'Batch Pairwise Comparison (Up to 63 Documents)',
          detail:
            'Evaluates combinations across multi-file batches locally on the user’s machine, surfacing ranked document pairs and computed similarity percentages in the Swing table UI.',
        },
        {
          title: 'Longest Common Subsequence (LCS) Alignment & Stop-Word Filtering',
          detail:
            'Normalizes document tokens with stop-word removal before executing LCS dynamic programming to identify longest ordered token matches between pairs.',
        },
        {
          title: 'Non-Blocking Concurrency (`ExecutorService` & `SwingWorker`)',
          detail:
            'Executes CPU-bound pairwise DP tasks across worker threads while marshaling incremental progress updates safely back to Java Swing’s Event Dispatch Thread (EDT).',
        },
        {
          title: 'CSV Similarity Reporting & Ethical Interpretation',
          detail:
            'Exports comparison results to CSV spreadsheets for manual review. Importantly, shared LCS similarity measures textual overlap—it does not independently verify intent or automatically prove plagiarism without human inspection of citations and context.',
        },
      ],
      architecture: {
        frontend: 'Java Swing desktop GUI coordinated on the Event Dispatch Thread (`SwingWorker`).',
        backend: 'Local Java 11+ computation engine using `ExecutorService` thread pools.',
        apisAndLibraries: 'Pure Java standard library (`java.util.concurrent`, `javax.swing`, file I/O).',
        dataFlow:
          'User selects a directory/batch of files -> Stop-word preprocessing tokenizes files -> `SwingWorker` dispatches pairwise LCS dynamic programming tasks onto `ExecutorService` -> Aggregated similarity percentages populate Swing views and export to CSV.',
        technicalDecisions: [
          'Pairing `SwingWorker` with a bounded `ExecutorService` kept the desktop interface responsive during batch runs instead of locking Swing repaint cycles.',
        ],
      },
      engineeringContribution: [
        'Built the Java Swing interface, LCS tokenization/preprocessing logic with stop-word filtering, multithreaded batch scheduler (`ExecutorService`/`SwingWorker`), and CSV report writer.',
      ],
      technicalChallenges: [
        {
          challenge: 'Preventing UI thread freezes during quadratic pairwise LCS execution',
          solution:
            'Isolated batch comparisons inside background `SwingWorker` and `ExecutorService` threads while pushing only completed metrics back onto the Swing EDT.',
        },
        {
          challenge: 'Avoiding misleading overlap inflation from common articles and conjunctions',
          solution:
            'Added stop-word filtering prior to LCS token matching while framing output strictly as similarity metrics needing manual reviewer judgment.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Completed desktop Java utility supporting local batch text comparison (tested up to 63-document batches) and CSV reporting.',
        implemented: [
          'Multi-file Swing selector, stop-word normalization, LCS comparison engine, multithreaded execution, and CSV report export.',
        ],
        limitations: [
          'Operates strictly on lexical overlap—it cannot detect paraphrased ideas across different wording or replace academic judgment.',
          'LCS computation focuses on plain text inputs rather than rich binary `.pdf`/`.docx` layout parsing.',
        ],
      },
      categorizedTechStack: [
        { label: 'Language & Desktop UI', items: ['Java 11+', 'Java Swing'] },
        { label: 'Concurrency & Algorithms', items: ['ExecutorService', 'SwingWorker', 'Longest Common Subsequence (LCS)'] },
        { label: 'Data Output', items: ['Stop-Word Filtering', 'CSV Export'] },
      ],
      futureImprovements: [
        'Add optional PDF/DOCX text extractors so formatted assignments can be compared without converting to `.txt` first.',
        'Include an interactive side-by-side diff highlight window showing exact matched subsequences.',
      ],
    },
  },
  {
    slug: 'bus-pass-management',
    index: '08',
    name: 'BUSPASS',
    subtitle: 'Full-Stack Transit Pass & Ticket Management Workshop App',
    category: 'Full-Stack · Workshop Prototype',
    year: 'Oct 2026',
    badge: 'FLASK · SQLITE · MINIMOTH OTP',
    status: 'Workshop Prototype',
    accentHex: '#D9A441',
    surfaceBgHex: '#F4F1EA',
    surfaceTextHex: '#111317',
    isDarkSurface: false,
    shortDescription:
      'A full-stack web prototype exploring commuter pass registration, phone OTP login, active ticket display, and pass cancellation workflows.',
    techStack: ['React', 'Flask', 'SQLite', 'Minimoth OTP'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/bus-pass-management',
    caseStudy: {
      overview: [
        'BusPass is a focused full-stack web application built for a 45-minute technical workshop demonstrating how mobile OTP login, relational ticket storage, and browser QR pass rendering connect end-to-end.',
        'It models a commuter transit pass lifecycle—phone authentication, route and plan selection, active ticket generation, and pass cancellation—using a React + Vite frontend backed by Python Flask and SQLite.',
      ],
      problem: [
        'Workshop learners often build isolated frontend screens without understanding how authentication tokens, relational tables, and cancellation/verification routes fit together inside a working web application.',
      ],
      solution: [
        'BusPass implements a compact but complete client-server stack: React pages (`Login`, `Passes`, `BuyPass`, `PassModal` with a custom `QRCodeSVG` renderer) communicate with a single-module Flask REST API (`backend/app.py`) backed by transactional SQLite storage (`buspass.db`).',
      ],
      keyFeatures: [
        {
          title: 'Phone OTP Authentication (Minimoth API + Development Fallback)',
          detail:
            '`POST /api/otp/send` and `/api/otp/verify` integrate with `api.minimoth.dev/v1/otp` (falling back to a configurable `DEV_OTP_MODE` code `123456` when keys aren’t configured) and issue random hex Bearer tokens stored in SQLite `sessions`.',
        },
        {
          title: 'Plan Selection & Active Pass Booking',
          detail:
            '`GET /api/config` serves static transit routes alongside three plan tiers (Weekly ₹250, Monthly ₹800, Quarterly ₹2100); `POST /api/passes` generates unique `BP-XXXXXXXX` pass codes rendered with custom SVGs (`QRCodeSVG.jsx`).',
        },
        {
          title: 'Ticket Inspection, Public Verification & Cancellation',
          detail:
            'Commuters inspect active tickets in `PassModal` or cancel them via `DELETE /api/passes/<id>`. A public verification endpoint (`GET /api/passes/verify/<code>`) checks validity while masking the passenger’s last name.',
        },
      ],
      architecture: {
        frontend: 'React 18 + Vite 5 (`frontend/package.json`) with modular pages and pure SVG QR ticket rendering (`QRCodeSVG.jsx`).',
        backend: 'Single-module Python Flask REST server (`backend/app.py` on port `5001`) with HTTP Bearer token extraction.',
        database: 'SQLite (`backend/buspass.db`, WAL mode + `PRAGMA foreign_keys = ON`) indexing `users`, `sessions`, and `passes` tables.',
        authentication: 'Phone OTP verification via Minimoth API issuing random `secrets.token_hex(24)` Bearer tokens saved in `sessions`.',
        apisAndLibraries: 'Flask, `requests`, `python-dotenv`, Minimoth OTP API (`api.minimoth.dev`); React 18, Vite 5.',
        dataFlow:
          'Commuter enters phone number -> Flask dispatches/verifies Minimoth OTP -> Creates session Bearer token in SQLite -> Frontend buys pass -> Flask writes `BP-XXXXXXXX` ticket -> Conductor verify route reads pass status with masked surname.',
        technicalDecisions: [
          'Bundling a zero-dependency SVG QR encoder inside React (`QRCodeSVG.jsx`) and keeping Flask in one clear module made the codebase straightforward to step through during a 45-minute workshop.',
        ],
      },
      engineeringContribution: [
        'Developed both the React frontend pages/SVG pass modal and the Python Flask API with SQLite schema design, Minimoth OTP integration, and the 5-test `unittest` backend suite (`backend/tests/test_app.py`).',
      ],
      technicalChallenges: [
        {
          challenge: 'Demonstrating live SMS OTP flows smoothly during workshops without external SMS billing failures',
          solution:
            'Integrated real Minimoth OTP HTTP requests while cleanly separating `DEV_OTP_MODE` fallback handling so local setups could test login flows reliably.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Completed full-stack workshop prototype with 5 passing Python `unittest` backend integration tests.',
        implemented: [
          'OTP login flow, session token auth, pass creation/cancellation, custom SVG QR pass modal, public conductor verify route, and SQLite persistence.',
        ],
        verifiedNotes: ['5 `unittest` integration tests (`backend/tests/test_app.py`) validate OTP, sessions, and pass CRUD lifecycle against SQLite.'],
        limitations: [
          'Built strictly as an instructional prototype—there is zero integration with any public transit authority or bus operator.',
          'No payment gateway is integrated (purchasing creates a pass directly), routes/fares are static config, `DEV_OTP_MODE` defaults to enabled for workshops, and `sessions` lacks automatic expiry.',
        ],
      },
      categorizedTechStack: [
        { label: 'Frontend', items: ['React 18', 'Vite 5', 'Custom CSS', 'SVG Ticket Renderer'] },
        { label: 'Backend & Auth', items: ['Python', 'Flask', 'Minimoth OTP API', 'Bearer Sessions'] },
        { label: 'Database & Tests', items: ['SQLite (WAL)', 'Python `unittest`'] },
      ],
      futureImprovements: [
        'Enforce server-side session token TTL expiry and disable `DEV_OTP_MODE` automatically in production.',
        'Add payment intent verification before finalizing active `BP-XXXXXXXX` pass records.',
      ],
    },
  },
  {
    slug: 'skiniq-prototype',
    index: '09',
    name: 'SKINIQ PROTOTYPE',
    subtitle: 'Interactive Skincare Questionnaire & Routine Explorer',
    category: 'Frontend & Full-Stack Prototype',
    year: 'Jul 2026',
    badge: 'PROTOTYPE · V1 + NEXT.JS V2',
    status: 'Non-Medical Prototype',
    accentHex: '#2D6A4F',
    surfaceBgHex: '#10141B',
    surfaceTextHex: '#F4F1EA',
    isDarkSurface: true,
    shortDescription:
      'An interactive prototype exploring guided skincare questionnaires, multi-angle photo capture flows, and personalized routine organization in the browser.',
    techStack: ['HTML5', 'CSS3', 'JavaScript', 'Next.js', 'Prisma / SQLite'],
    githubUrl: 'https://github.com/nimeshsurvegg-lgtm/skiniq-prototype',
    caseStudy: {
      overview: [
        'SkinIQ began as a zero-dependency single-file browser prototype (`legacy/index.html`) exploring guided lifestyle questionnaires, webcam/upload capture flows, and cosmetic routine suggestions, before expanding into a Next.js 14 + Prisma experiment (`v2.0.0`).',
        'Both iterations focus cleanly on user experience design—guiding users through structured habit inputs and cosmetic product/routine organization while explicitly framing all insights as informational rather than medical guidance.',
      ],
      problem: [
        'People exploring basic skincare routines often encounter overwhelming product lists and unclear compatibility guidance without an accessible questionnaire to organize routine steps, track personal habits, and review ingredient conflicts safely.',
      ],
      solution: [
        'SkinIQ pairs a multi-step lifestyle & skin questionnaire, optional front/left/right camera or image-upload step, routine tracker, and Light/Dark interface customization.',
        'The original single-file HTML/CSS/JS build preserves zero-setup portability using browser `localStorage`, while the expanded Next.js 14 codebase models relational user profiles, ingredients, conflicts, and Gemini-assisted image calls (with heuristic Demo Mode fallback).',
      ],
      keyFeatures: [
        {
          title: '13-Question Lifestyle & Preference Questionnaire',
          detail:
            'Walks users cleanly through hydration, sleep, climate, sensitivity, and routine preferences to tailor suggested cosmetic skincare habits and step ordering.',
        },
        {
          title: 'Multi-Angle Capture Flow (`getUserMedia` / File Upload)',
          detail:
            'Supports guided front, left, and right photo framing steps in the browser with an optional questionnaire-only path for users who prefer not to upload images.',
        },
        {
          title: 'Routine Explorer, History & Theme Persistence',
          detail:
            'In the single-file HTML version, `localStorage` retains user session state, past check histories (`history_${email}`), and Light/Dark theme state without server calls. The Next.js v2 expansion adds Prisma/SQLite models for routine logs, wishlists, bookmarks, and ingredient conflict checks.',
        },
        {
          title: 'Clear Non-Medical Cosmetic Boundary',
          detail:
            'Built strictly as an informational software experiment: outputs never claim dermatological diagnosis or medical treatment.',
        },
      ],
      architecture: {
        frontend:
          'Preserves both the original zero-dependency Vanilla HTML/CSS/JS interface (`legacy/index.html`) and a Next.js 14.2 + React 18 + TypeScript + Tailwind CSS v3 + Framer Motion v2 app (`src/`).',
        backend:
          'Standalone browser runtime in v1; Next.js App Router API routes (`src/app/api/*`) with `bcryptjs` + JWT cookie auth (`skiniq_token`) in v2.',
        database:
          '`localStorage` in the standalone prototype; Prisma ORM (`prisma/dev.db` SQLite) across 14 domain models in the Next.js v2 codebase.',
        apisAndLibraries:
          'Browser MediaDevices API (`getUserMedia`), `localStorage`, `@google/generative-ai` (`gemini-1.5-flash` optional when configured), Prisma, Next.js 14, Tailwind CSS, `jspdf`.',
        dataFlow:
          'User completes questionnaire and optional camera/image steps -> v1 evaluates deterministic rules + randomized prototype scores (`legacy/index.html`) and saves to `localStorage`; v2 routes `/api/scan/analyze` through Gemini (single front image only) or deterministic Demo Mode -> Stores reports and routines in SQLite.',
        technicalDecisions: [
          'Retaining `legacy/index.html` alongside the Next.js v2 codebase keeps an instant zero-install browser demonstration intact while documenting the full-stack schema evolution.',
        ],
      },
      engineeringContribution: [
        'Designed and built the complete standalone HTML/CSS/JS prototype (`localStorage` persistence, multi-step questionnaire, `getUserMedia` capture flow, Light/Dark themes) and structured the Next.js 14 + Prisma/SQLite v2 architecture with automated verification checks (`scripts/test-runner.js`).',
      ],
      technicalChallenges: [
        {
          challenge: 'Validating capture flows and multi-step inputs reliably without an active AI vision backend',
          solution:
            'Implemented a clean questionnaire-only mode alongside an explicit Demo Mode heuristic pipeline when `GEMINI_API_KEY` is absent.',
        },
        {
          challenge: 'Communicating honest capabilities between UI capture controls and AI analysis',
          solution:
            'Explicitly scoped limitations: the v1 build generates simulated/heuristic outputs, and the v2 `analyzeSkinWithAI` helper sends only the front image (`frontImageBase64`) rather than multi-angle computer-vision stitching, while preprocessing estimates image properties from payload byte size.',
        },
      ],
      resultsAndStatus: {
        statusSummary:
          'Dual-stage software prototype (standalone single-file HTML/CSS/JS v1 + Next.js 14 / Prisma SQLite v2) with automated v2 sanity checks (`scripts/test-runner.js`).',
        implemented: [
          'Guided 13-question intake, multi-angle browser capture UI, Light/Dark UI themes, `localStorage` state in v1, and full-stack Next.js/Prisma ingredient conflict & routine logging structure in v2.',
        ],
        limitations: [
          'Not a medical or clinical product—strictly an informational UI/software prototype with zero dermatological validation.',
          'The v1 prototype uses heuristic and randomized demo scoring; the v2 pipeline submits only the front capture to Gemini when configured and falls back to Demo Mode otherwise.',
        ],
      },
      categorizedTechStack: [
        { label: 'Standalone Prototype (v1)', items: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'LocalStorage', 'MediaDevices API'] },
        { label: 'Expanded Architecture (v2)', items: ['Next.js 14', 'React 18', 'TypeScript', 'Tailwind CSS', 'Prisma + SQLite'] },
        { label: 'Auth & Optional AI', items: ['bcryptjs + JWT', 'Gemini 1.5 Flash (Optional)', 'jsPDF'] },
      ],
      futureImprovements: [
        'Send all three captured angles together with client-side pixel brightness/blur histograms when performing API analysis.',
        'Expand dermatologist-reviewed ingredient conflict datasets with transparent reference citations.',
      ],
    },
  },
];

export const ALL_CASE_STUDIES: ProjectCaseStudy[] = [...FEATURED_PROJECTS, ...ARCHIVE_PROJECTS];
