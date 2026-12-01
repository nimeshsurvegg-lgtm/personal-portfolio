# Nimesh Surve — Interactive Developer Portfolio & 3D Voxel Odyssey

Personal developer portfolio featuring:
1. **Interactive WebGL & Physics Portfolio (`/`, `/projects/:slug`)** — React 19, TypeScript, Three.js GLSL shaders, GSAP ScrollTrigger, Lenis smooth scroll, custom Cyber-Simian cursor, cursor-reactive `NIMESH SURVE` canvas wordmark, and interactive Resume PDF viewer/downloader.
2. **Nimesh's Digital World (`/world`)** — Cinematic Three.js indie-adventure 3D voxel game featuring a live orbital Title Screen (`PLAY` / `CONTINUE EXPLORING` / `NEW JOURNEY` / `Controls` / `Settings` / `Credits`), articulated 3rd-person & 1st-person explorer avatar (`[V]` toggle), enterable Project City pavilions with animated doors, Mountain Tunnel & waterfall grotto secrets, Skill Mountains summit stairs + interactive Skill Challenge quiz, 3 voiced/conversational NPCs (`Byte`, `Archivist Mira`, `Nova`), 6 quests, 10 collectible tokens, 3 hidden discoveries, 5 achievements, checkpoints & `localStorage` save progress, 4-phase Sunrise/Day/Sunset/Night cycle, Web Audio music & water/SFX controls, and 2D Quick Explorer fallback.
3. **Production Email Delivery via Official Resend SDK (`POST /api/contact`, `GET /api/health`)** — Express 5 + Vercel serverless endpoints using the official `resend` Node.js SDK with validation, CRLF injection blocking, HTML escaping, honeypot spam protection, rate limiting, duplicate guards, and truthful error handling.

---

## Game Controls (`/world`)

### Desktop
- **`W A S D` / Arrow Keys** — Move across terrain, bridges, enterable buildings, and stepped mountains
- **`Shift`** — Sprint (with animated sprint stride & dynamic FOV)
- **`Space`** — Jump (step/climb up ledges and Advance Dialogue)
- **`Mouse` (Click canvas for Pointer Lock, or click & drag)** — 360° look around
- **`E`** — Interact with nearby buildings, terminals, Skill Challenge, portals, or NPCs
- **`V`** — Toggle between 3rd-Person Voxel Avatar and 1st-Person Explorer view
- **`Esc` / `P`** — Open Pause Menu (`Resume`, `Return to Checkpoint`, `Controls`, `Settings`, `Restart`, `Exit`)

### Mobile & Tablet
- **Left Virtual Analog Joystick** — Move around
- **Drag Screen** — Look around
- **`RUN` / `JUMP` Buttons** — Toggle sprint or jump
- **Tap Contextual Prompt** — Inspect landmark or speak to NPCs
- **2D Quick Explorer** — Accessible simplified district navigation

---

## Architecture

- `src/pages/HomePage.tsx` & `src/pages/ProjectCaseStudyPage.tsx` — Main portfolio & case studies
- `src/pages/WorldPage.tsx` — Lazy-loaded 3D adventure game engine, Title Screen, Pause Menu, Checkpoints, Achievements, NPC Dialogue, Compass/Minimap HUD, & Mobile controls
- `src/world/buildWorld.ts`, `playerAvatar.ts`, `textures.ts`, `sound.ts`, `voxelData.ts`, `LandmarkModal.tsx` — Procedural voxel engine, articulated avatar, generative Web Audio synth, interactive Skill Challenge, & verified Resume/Project content
- `src/components/ContactFormCard.tsx` & `ContactSection.tsx` — Validated contact form used on `/` and inside the `/world` Contact Portal
- `server/contactHandler.ts`, `server/index.ts`, `api/contact.ts`, `api/health.ts` — Shared official `resend` SDK handler for Express 5 (local/Node) and Vercel serverless (`vercel.json` + `tsconfig.server.json`)

---

## Email Provider Setup & Environment Variables

Copy `.env.example` to `.env` (for local runs) and set `RESEND_API_KEY` (and optional overrides) in Vercel Project Settings:

```env
RESEND_API_KEY=re_xxxxxxxxx
CONTACT_EMAIL=nimeshsurvegg@gmail.com
CONTACT_FROM_EMAIL="Portfolio <onboarding@resend.dev>"
SEND_VISITOR_ACK=false
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:4173
```

### Domain-Free Resend Testing & Vercel Checklist
1. Create an API key at [resend.com](https://resend.com) (`RESEND_API_KEY`).
2. **Domain-free testing:** Keep `CONTACT_FROM_EMAIL="Portfolio <onboarding@resend.dev>"` (also the server default when omitted) and `CONTACT_EMAIL=nimeshsurvegg@gmail.com`. Resend's `@resend.dev` sandbox only permits sending to your own Resend account email (`nimeshsurvegg@gmail.com`), so third-party visitor acknowledgements remain disabled automatically in testing mode.
3. Never expose `RESEND_API_KEY` in client code or commit `.env`.
4. `vercel.json` excludes `/api/*` from the SPA catch-all rewrite so `api/contact.ts` and `api/health.ts` execute cleanly as serverless functions.

---

## Local Development, Verification & Build

```bash
# Install dependencies
npm install

# Type-check both frontend (tsconfig.app.json) and backend/serverless (tsconfig.server.json)
npm run typecheck

# Run backend Resend contact tests
npm run test:contact

# Run Express backend server (port 3001) & Vite frontend dev server (port 5173)
npm run server
npm run dev

# Build production bundle & run unified Express + SPA server
npm run build
npm start
```
