# Nimesh Surve — Interactive Developer Portfolio & 3D Voxel World

Personal developer portfolio featuring:
1. **Interactive WebGL & Physics Portfolio (`/`, `/projects/:slug`)** — React 19, TypeScript, Three.js GLSL shaders, GSAP ScrollTrigger, Lenis smooth scroll, custom Cyber-Simian cursor, cursor-reactive `NIMESH SURVE` canvas wordmark, and interactive Resume PDF viewer/downloader.
2. **Nimesh's Digital World (`/world`)** — Playable Three.js 3D voxel sandbox world with procedural textures, instanced terrain, day/night cycle, animated water/clouds, 7 distinct districts, 6 exploration quests, 10 collectible knowledge tokens, AABB collision detection, and 2D fallback explorer.
3. **Real Server-Side Email Contact System (`POST /api/contact`)** — Express 5 + Vercel serverless endpoint delivering verified emails via Resend with validation, sanitization, honeypot spam protection, rate limiting, duplicate guards, and optional visitor acknowledgements.

---

## Game Controls (`/world`)

### Desktop
- **`W A S D` / Arrow Keys** — Move forward, backward, strafe left/right
- **`Mouse` (Click canvas for Pointer Lock, or click & drag)** — Look around
- **`E`** — Interact with nearby buildings, terminals, and portals
- **`Space`** — Jump
- **`Escape`** — Close active modal / release pointer lock

### Mobile & Tablet
- **Left Virtual Joystick** — Move around
- **Drag Right Half of Screen** — Look around
- **`JUMP` Button** — Jump
- **Tap Contextual Prompt** — Inspect nearby landmark
- **2D Quick Explorer (`MAP` button)** — Simplified district card navigation

---

## Architecture

- `src/pages/HomePage.tsx` & `src/pages/ProjectCaseStudyPage.tsx` — Main portfolio & case studies
- `src/pages/WorldPage.tsx` — Lazy-loaded 3D voxel game loop, collision physics, HUD, minimap, quests, and settings (`Low` / `Medium` / `High`, `Auto` / `Day` / `Night`, Sound)
- `src/world/buildWorld.ts`, `textures.ts`, `sound.ts`, `voxelData.ts`, `LandmarkModal.tsx` — Modular 3D world engine & verified district content
- `src/components/ContactFormCard.tsx` & `ContactSection.tsx` — Validated contact form used on `/` and inside the `/world` Contact Portal
- `server/contactHandler.ts`, `server/index.ts`, `api/contact.ts` — Shared server-side email delivery handler for Express (local/Render) and Vercel serverless

---

## Email Provider Setup & Environment Variables

Copy `.env.example` to `.env` and configure:

```env
RESEND_API_KEY=re_xxxxxxxxx
CONTACT_EMAIL=nimeshsurvegg@gmail.com
CONTACT_FROM_EMAIL="Nimesh Portfolio <contact@yourdomain.com>"
SEND_VISITOR_ACK=false
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:4173
```

### Resend Setup Steps
1. Create an account at [resend.com](https://resend.com) and generate an API key (`RESEND_API_KEY`).
2. Verify your sending domain in Resend (or use Resend's sandbox sender only when sending to your own Resend account email) and set `CONTACT_FROM_EMAIL` to that verified sender.
3. Set `CONTACT_EMAIL` to your verified inbox (`nimeshsurvegg@gmail.com`).
4. Never expose `RESEND_API_KEY` in frontend code or commit `.env` to git.

---

## Local Development, Build & Deployment

```bash
# Install dependencies
npm install

# Run backend contact server (port 3001)
npm run server

# Run Vite frontend dev server (port 5173, proxies /api -> 3001)
npm run dev

# Run backend contact tests
npm run test:contact

# Build production bundle & run unified Express + SPA server
npm run build
npm start
```

### Deployment
- **Vercel:** `vercel.json` and `api/contact.ts` are included. Add `RESEND_API_KEY`, `CONTACT_EMAIL`, `CONTACT_FROM_EMAIL`, and `SEND_VISITOR_ACK` in Vercel Project Environment Variables.
- **Node / Render:** Build with `npm install && npm run build` and start with `NODE_ENV=production npm start`.

---

## Verification Summary
- `npm run test:contact` — 9/9 automated tests passing (valid delivery + `Reply-To` + HTML escaping + optional ack + validation + CRLF injection + honeypot + duplicate guard + rate limit + truthful provider failure + missing config `503`).
- `tsc -b && vite build` — Clean TypeScript & Vite production build with lazy-split `/world` chunk.
