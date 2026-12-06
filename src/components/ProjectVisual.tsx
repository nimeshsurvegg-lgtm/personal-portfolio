import { useRef } from 'react';
import type { ProjectCaseStudy } from '../data/projects';
import { LiquidImageFrame } from './LiquidImageFrame';

interface ProjectVisualProps {
  project: ProjectCaseStudy;
  compact?: boolean;
}

/**
 * Balanced interactive visual architecture previews across all 6 featured projects,
 * giving each project equal visual weight and cursor-tilting depth.
 */
export function ProjectVisual({ project, compact = false }: ProjectVisualProps) {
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
    cardRef.current.style.transform = `perspective(950px) rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg)`;

    if (sheenRef.current) {
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(240px circle at ${x}px ${y}px, rgba(232,93,42,0.16), rgba(217,164,65,0.08) 45%, transparent 72%)`;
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

  const heightCls = compact ? 'min-h-[215px]' : 'min-h-[260px]';

  const wrap = (content: React.ReactNode, cursorType: 'VIEW' | 'INSPECT' = 'VIEW') => (
    <div
      ref={cardRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      data-cursor={cursorType}
      className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border p-4 shadow-lg transition-transform duration-200 ease-out sm:p-5 ${heightCls} ${frameClass}`}
    >
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200"
      />
      <div className="relative z-0 flex h-full flex-col justify-between">{content}</div>
    </div>
  );

  if (project.visualKind === 'handwritten' && project.sampleImage) {
    return wrap(
      <>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#E85D2A]">
          <span>JAVA AWT RENDERER</span>
          <span className="rounded-full bg-[#E85D2A]/12 px-2.5 py-0.5 text-[#E85D2A]">
            1200×1600 PNG
          </span>
        </div>
        <div className="overflow-hidden rounded-xl border border-[#111317]/15 bg-white">
          <LiquidImageFrame
            src={project.sampleImage}
            alt="Actual handwritten page rendered by TextToHandwritten.java"
            className={compact ? 'h-32 w-full' : 'h-56 w-full sm:h-64'}
            imgClassName="object-cover object-top group-hover:scale-[1.03]"
          />
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[10px]">
          <div className={`rounded-lg border px-2.5 py-1.5 ${blockClass}`}>
            <span className="text-[#E85D2A]">AffineTransform</span> Shear
          </div>
          <div className={`rounded-lg border px-2.5 py-1.5 ${blockClass}`}>
            <span className="text-[#D9A441]">11 Paper</span> Presets + Ink
          </div>
        </div>
      </>,
      'INSPECT'
    );
  }

  if (project.visualKind === 'aegis' && project.sampleImage) {
    return wrap(
      <>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#2D6A4F]">
          <span>THREE.JS LIVING TWIN</span>
          <span className="rounded-full bg-[#2D6A4F]/15 px-2.5 py-0.5 text-[#2D6A4F]">
            9TH PLACE TIED
          </span>
        </div>
        <div className="flex items-center gap-3.5">
          <div
            className={`relative shrink-0 overflow-hidden rounded-full border-2 border-[#2D6A4F]/50 shadow-[0_0_24px_rgba(45,106,79,0.2)] ${
              compact ? 'h-24 w-24' : 'h-36 w-36'
            }`}
          >
            <LiquidImageFrame
              src={project.sampleImage}
              alt="Earth atmosphere texture used in Aegis 3.0 Three.js globe"
              className="h-full w-full rounded-full"
              imgClassName="object-cover group-hover:scale-110"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2 font-mono text-[10px]">
            <div className={`rounded-xl border p-2.5 ${blockClass}`}>
              <p className="font-semibold text-[#2D6A4F]">DIGITAL GREEN PASSPORT</p>
              <p className="mt-0.5 opacity-75">8 Visa Stamps · ICAO MRZ</p>
            </div>
            <div className={`rounded-xl border p-2.5 ${blockClass}`}>
              <p className="font-semibold text-[#2D6A4F]">LEAFLET HUBS &amp; ECOSCAN</p>
              <p className="mt-0.5 opacity-75">4-in-1 Zone · AegisDB 2.0</p>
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
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#E85D2A]">
          <span>ANTI-PASTE TELEMETRY</span>
          <span className="rounded-full bg-[#E85D2A]/15 px-2.5 py-0.5 text-[#E85D2A]">
            &lt; 30ms GUARD
          </span>
        </div>
        <div className="space-y-2 font-mono text-[10px]">
          <div className={`rounded-xl border p-3 ${blockClass}`}>
            <p className="font-semibold text-[#E85D2A]">BURST &amp; CLIPBOARD INTERCEPT</p>
            <p className="mt-1 opacity-75">Client writing-event &amp; similarity logs</p>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            {[
              ['Assign', '/10'],
              ['Lab Exp', '/15'],
              ['Rubric', '/100'],
            ].map(([k, v]) => (
              <div key={k} className={`rounded-xl border p-2 ${blockClass}`}>
                <p className="text-[9px] text-[#D9A441]">{k}</p>
                <p className="mt-0.5 font-semibold">{v}</p>
              </div>
            ))}
          </div>
          <div className={`rounded-xl border px-3 py-2 ${blockClass}`}>
            <span className="text-[#D9A441]">Vector Canvas</span> + ReportLab A4 PDF
          </div>
        </div>
      </>
    );
  }

  if (project.visualKind === 'ascendr') {
    return wrap(
      <>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#D9A441]">
          <span>AI CAREER OS</span>
          <span className="rounded-full bg-[#D9A441]/15 px-2.5 py-0.5 text-[#D9A441]">
            22 VIEWS
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
          {[
            ['Research Agent', 'Gemini + Tavily'],
            ['Coding Lab', 'JS Test Checks'],
            ['Core CS Lab', 'CPU · B-Tree · TCP'],
            ['Career Flow', 'Passport & ScamShield'],
          ].map(([title, sub]) => (
            <div key={title} className={`rounded-xl border p-2.5 ${blockClass}`}>
              <p className="font-semibold text-[#F4F1EA]">{title}</p>
              <p className="mt-0.5 text-[9px] text-[#D9A441]/85">{sub}</p>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (project.visualKind === 'placement') {
    return wrap(
      <>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#E85D2A]">
          <span>42-TABLE SQLITE</span>
          <span className="rounded-full bg-[#E85D2A]/15 px-2.5 py-0.5 text-[#E85D2A]">
            SHA-256 AUDIT LEDGER
          </span>
        </div>
        <div className="space-y-2 font-mono text-[10px]">
          <div className="grid grid-cols-2 gap-1.5">
            {['Student Hub', 'TPO Admin', 'Recruiters', 'Univ Admin'].map((portal) => (
              <div key={portal} className={`rounded-xl border px-2.5 py-2 ${blockClass}`}>
                <span className="text-[#E85D2A]">● </span>
                <span>{portal}</span>
              </div>
            ))}
          </div>
          <div className={`rounded-xl border p-2.5 ${blockClass}`}>
            <p className="text-[9px] text-[#525866]">VERIFICATION LIFECYCLE</p>
            <p className="mt-0.5 font-semibold">Claimed → Observed → Verified</p>
          </div>
        </div>
      </>
    );
  }

  return wrap(
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#D9A441]">
        <span>CPCB NAQI ENGINE</span>
        <span className="rounded-full bg-[#D9A441]/15 px-2.5 py-0.5 text-[#D9A441]">
          24 WARDS · 38 TESTS
        </span>
      </div>
      <div className="space-y-2 font-mono text-[10px]">
        <div className="grid grid-cols-4 gap-1 text-center">
          {['PM2.5', 'PM10', 'NO2', 'O3'].map((pol) => (
            <div key={pol} className={`rounded-lg border py-1.5 font-semibold text-[#D9A441] ${blockClass}`}>
              {pol}
            </div>
          ))}
        </div>
        <div className={`rounded-xl border p-2.5 ${blockClass}`}>
          <p className="font-semibold text-[#F4F1EA]">OPEN-METEO &amp; COPERNICUS CAMS</p>
          <p className="mt-0.5 opacity-75">7-pollutant interpolation + RLS schema</p>
        </div>
        <div className={`rounded-xl border px-2.5 py-2 ${blockClass}`}>
          <span className="text-[#D9A441]">16-State Civic Workflow</span> · 4-Eyes Audit
        </div>
      </div>
    </>
  );
}
