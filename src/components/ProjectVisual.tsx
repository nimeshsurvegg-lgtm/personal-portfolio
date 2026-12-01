import { useRef } from 'react';
import type { ProjectCaseStudy } from '../data/projects';
import { LiquidImageFrame } from './LiquidImageFrame';

interface ProjectVisualProps {
  project: ProjectCaseStudy;
}

/**
 * Interactive 3D-tilting device and architecture preview grounded in each project's
 * verified source artifacts, featuring cursor-tracking spotlight sheen and liquid image distortion.
 */
export function ProjectVisual({ project }: ProjectVisualProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const isDark = project.isDarkSurface;

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;
    cardRef.current.style.transform = `perspective(950px) rotateY(${(nx * 12).toFixed(2)}deg) rotateX(${(-ny * 10).toFixed(2)}deg)`;

    if (sheenRef.current) {
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(280px circle at ${x}px ${y}px, rgba(232,93,42,0.18), rgba(217,164,65,0.08) 45%, transparent 72%)`;
    }
  };

  const onPointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(950px) rotateY(0deg) rotateX(0deg)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  const frameClass = isDark
    ? 'border-[#F4F1EA]/14 bg-[#0B0D10] text-[#F4F1EA]'
    : 'border-[#111317]/14 bg-[#FFFFFF] text-[#111317]';

  const blockClass = isDark
    ? 'border-[#F4F1EA]/12 bg-[#14181F] text-[#F4F1EA]'
    : 'border-[#111317]/10 bg-[#F4F1EA] text-[#111317]';

  const wrap = (content: React.ReactNode, cursorType: 'VIEW' | 'INSPECT' = 'VIEW') => (
    <div
      ref={cardRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      data-cursor={cursorType}
      className={`relative w-full overflow-hidden rounded-2xl border p-5 shadow-xl transition-transform duration-200 ease-out ${frameClass}`}
    >
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200"
      />
      <div className="relative z-0">{content}</div>
    </div>
  );

  if (project.visualKind === 'handwritten' && project.sampleImage) {
    return wrap(
      <>
        <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#E85D2A]">
          <span>VERIFIED REPO OUTPUT // sample_output.png</span>
          <span>1200 × 1600 JAVA AWT</span>
        </div>
        <div className="overflow-hidden rounded-xl border border-[#111317]/15 bg-white">
          <LiquidImageFrame
            src={project.sampleImage}
            alt="Actual handwritten page rendered by TextToHandwritten.java"
            className="h-64 w-full sm:h-80"
            imgClassName="object-cover object-top group-hover:scale-[1.03]"
          />
        </div>
      </>,
      'INSPECT'
    );
  }

  if (project.visualKind === 'aegis' && project.sampleImage) {
    return wrap(
      <>
        <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#2D6A4F]">
          <span>PIXXEL 2.0 · 9TH PLACE TIED // THREE.JS EARTH TEXTURE</span>
          <span>WEBGL + LEAFLET</span>
        </div>
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-full border-2 border-[#2D6A4F]/50 shadow-[0_0_40px_rgba(45,106,79,0.2)]">
            <LiquidImageFrame
              src={project.sampleImage}
              alt="Earth atmosphere texture used in Aegis 3.0 Three.js globe"
              className="h-full w-full rounded-full"
              imgClassName="object-cover group-hover:scale-110"
            />
          </div>
          <div className="w-full space-y-2.5 font-mono text-[11px]">
            <div className={`rounded-xl border p-3 ${blockClass}`}>
              <p className="font-semibold text-[#2D6A4F]">DIGITAL GREEN PASSPORT</p>
              <p className="mt-1 text-xs opacity-75">8 Visa Stamps · ICAO MRZ · Printable PDF</p>
            </div>
            <div className={`rounded-xl border p-3 ${blockClass}`}>
              <p className="font-semibold text-[#2D6A4F]">4-IN-1 GAME ZONE &amp; RADAR MAP</p>
              <p className="mt-1 text-xs opacity-75">EcoScan AI · CO2e Tracker · AegisDB 2.0</p>
            </div>
          </div>
        </div>
      </>,
      'INSPECT'
    );
  }

  if (project.visualKind === 'writeuppro') {
    return wrap(
      <>
        <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#E85D2A]">
          <span>HACKDEVENGERS 1.0 // WRITEUP PRO v2.0</span>
          <span className="rounded-full bg-[#E85D2A]/15 px-2.5 py-0.5 text-[#E85D2A]">
            FASTAPI + REACT 19
          </span>
        </div>
        <div className="space-y-2.5 font-mono text-[11px]">
          <div className={`rounded-xl border p-3.5 ${blockClass}`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#E85D2A]">ANTI-PASTE &amp; BURST GUARD</span>
              <span className="text-[10px] opacity-70">&lt; 30ms INTERCEPT</span>
            </div>
            <p className="mt-1 opacity-75">
              Blocks Ctrl+V, drag-drop, and logs immutable keystroke telemetry for faculty review.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ['Assignment', '/ 10 Marks'],
              ['Lab Exp.', '/ 15 Marks'],
              ['Special Doc', '/ 100 Marks'],
            ].map(([k, v]) => (
              <div key={k} className={`rounded-xl border p-2.5 text-center ${blockClass}`}>
                <p className="text-[10px] text-[#D9A441]">{k}</p>
                <p className="mt-1 font-semibold">{v}</p>
              </div>
            ))}
          </div>
          <div className={`rounded-xl border p-3 ${blockClass}`}>
            <p className="font-semibold text-[#D9A441]">Vector Canvas + ReportLab A4 PDF</p>
            <p className="mt-0.5 opacity-75">Embedded engineering diagrams &amp; institutional exports</p>
          </div>
        </div>
      </>
    );
  }

  if (project.visualKind === 'ascendr') {
    return wrap(
      <>
        <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#D9A441]">
          <span>ASCENDR.AI // CAREER OS ARCHITECTURE</span>
          <span className="rounded-full bg-[#D9A441]/15 px-2.5 py-0.5 text-[#D9A441]">
            16 VIEWS
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 font-mono text-[11px]">
          {[
            ['Astra AI Diagnostic', 'Gemini + Tavily Search'],
            ['V8 Coding Sandbox', 'Complexity Gate Runner'],
            ['Core CS Simulators', 'CPU · B-Tree · TCP'],
            ['AI Oral Viva Studio', 'Architecture Defense'],
            ['Skill Passport', 'Cryptographic Stamps'],
            ['ScamShield Guard', 'Job Fraud Auditing'],
          ].map(([title, sub]) => (
            <div key={title} className={`rounded-xl border p-3 ${blockClass}`}>
              <p className="font-semibold text-[#F4F1EA]">{title}</p>
              <p className="mt-0.5 text-[10px] text-[#D9A441]/80">{sub}</p>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (project.visualKind === 'placement') {
    return wrap(
      <>
        <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#E85D2A]">
          <span>42-TABLE SQLITE // MULTI-TENANT</span>
          <span className="rounded-full bg-[#E85D2A]/15 px-2.5 py-0.5 text-[#E85D2A]">
            SHA-256 + ED25519
          </span>
        </div>
        <div className="space-y-3 font-mono text-[11px]">
          <div className="grid grid-cols-2 gap-2">
            {['Student Portal', 'TPO Admin', 'Recruiter Desk', 'University Admin'].map((portal) => (
              <div key={portal} className={`rounded-xl border px-3 py-2.5 ${blockClass}`}>
                <span className="text-[#E85D2A]">● </span>
                <span>{portal}</span>
              </div>
            ))}
          </div>
          <div className={`rounded-xl border p-3 ${blockClass}`}>
            <p className="text-[10px] text-[#525866]">VERIFIABLE SKILL LIFECYCLE</p>
            <p className="mt-1 font-semibold">
              Claimed → Observed → Evidence-Linked → Verified
            </p>
          </div>
        </div>
      </>
    );
  }

  return wrap(
    <>
      <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#D9A441]">
        <span>MUMBAIR // OFFICIAL CPCB NAQI ENGINE</span>
        <span className="rounded-full bg-[#D9A441]/15 px-2.5 py-0.5 text-[#D9A441]">
          24 WARDS
        </span>
      </div>
      <div className="space-y-2.5 font-mono text-[11px]">
        <div className={`rounded-xl border p-3 ${blockClass}`}>
          <p className="font-semibold text-[#D9A441]">7-POLLUTANT INTERPOLATION</p>
          <p className="mt-1 opacity-75">
            PM2.5 · PM10 · NO2 · SO2 · CO · O3 · NH3 via Open-Meteo &amp; Copernicus CAMS
          </p>
        </div>
        <div className={`rounded-xl border p-3 ${blockClass}`}>
          <p className="font-semibold text-[#D9A441]">16-STATE CIVIC WORKFLOW</p>
          <p className="mt-1 opacity-75">
            Citizen Report → SLA Dispatch → Field Inspection → Four-Eyes Verification
          </p>
        </div>
      </div>
    </>
  );
}
