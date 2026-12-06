import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Magnet,
  Sparkles,
  Waves,
  Zap,
} from 'lucide-react';
import {
  TECH_CATEGORIES,
  TECH_STACK,
  type TechCategory,
  type TechItem,
} from '../data/techStack';
import { KineticText } from './KineticText';
import { TechConstellationCanvas, type PhysicsFieldMode } from './TechConstellationCanvas';

export function TechStackSection() {
  const [selectedCategory, setSelectedCategory] = useState<TechCategory>('All');
  const [activeTech, setActiveTech] = useState<TechItem>(TECH_STACK[0]);
  const [fieldMode, setFieldMode] = useState<PhysicsFieldMode>('magnet');
  const [pulseVersion, setPulseVersion] = useState(0);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const filtered =
    selectedCategory === 'All'
      ? TECH_STACK
      : TECH_STACK.filter((item) => item.category === selectedCategory);

  const currentIdx = Math.max(
    0,
    filtered.findIndex((i) => i.id === activeTech.id)
  );

  const stepSkill = (delta: number) => {
    if (filtered.length === 0) return;
    const nextIdx = (currentIdx + delta + filtered.length) % filtered.length;
    setActiveTech(filtered[nextIdx]);
  };

  return (
    <section
      id="stack"
      className="atelier-grid-light relative bg-[#F4F1EA] px-5 py-20 text-[#111317] sm:px-8 sm:py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              03 // SKILLS &amp; TOOLKIT
            </span>
            <KineticText
              text="TECHNOLOGIES & ENGINEERING TOOLKIT"
              accentWord="TOOLKIT"
              className="mt-2 font-display text-[clamp(1.42rem,6.3vw,3.5rem)] font-extrabold leading-[0.94] tracking-tight text-[#111317] sm:text-5xl lg:text-6xl"
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#525866]">
            Technologies I&apos;ve explored and applied through academic work, independent projects
            and practical development.
          </p>
        </div>

        {/* Category Filter Tabs + Live Physics Controls */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Filter skills by category" className="flex flex-wrap gap-2">
            {TECH_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    const first =
                      category === 'All'
                        ? TECH_STACK[0]
                        : TECH_STACK.find((t) => t.category === category);
                    if (first) setActiveTech(first);
                  }}
                  data-cursor="EXPLORE"
                  className={`rounded-full px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] transition ${
                    active
                      ? 'bg-[#111317] text-[#F4F1EA] shadow-md'
                      : 'border border-[#111317]/15 bg-[#E7E2D6]/70 text-[#111317] hover:border-[#E85D2A]'
                  }`}
                >
                  {category.toUpperCase()}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFieldMode((m) => (m === 'magnet' ? 'repel' : 'magnet'))}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] transition ${
                fieldMode === 'magnet'
                  ? 'border-[#E85D2A] bg-[#E85D2A] text-[#0B0D10]'
                  : 'border-[#111317]/20 bg-[#0B0D10] text-[#38BDF8]'
              }`}
            >
              {fieldMode === 'magnet' ? (
                <>
                  <Magnet className="h-3.5 w-3.5" />
                  MODE: MAGNET
                </>
              ) : (
                <>
                  <Waves className="h-3.5 w-3.5" />
                  MODE: REPEL
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setPulseVersion((v) => v + 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#111317]/20 bg-white px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#111317] shadow-sm transition hover:border-[#E85D2A] hover:text-[#E85D2A]"
            >
              <Zap className="h-3.5 w-3.5 text-[#E85D2A]" />
              SHOCKWAVE
            </button>
          </div>
        </div>

        {/* Interactive Gravity Physics Arena + Evidence Reactor Inspector */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <TechConstellationCanvas
              items={filtered}
              activeId={activeTech.id}
              onSelect={setActiveTech}
              fieldMode={fieldMode}
              pulseVersion={pulseVersion}
            />
          </div>

          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setGlowPos({
                x: ((e.clientX - rect.left) / rect.width) * 100,
                y: ((e.clientY - rect.top) / rect.height) * 100,
              });
            }}
            style={{
              backgroundImage: `radial-gradient(circle at ${glowPos.x}% ${glowPos.y}%, rgba(232,93,42,0.18), transparent 58%)`,
            }}
            className="flex flex-col justify-between rounded-3xl border border-[#111317]/15 bg-[#0B0D10] p-6 text-[#F4F1EA] shadow-2xl sm:p-7 lg:col-span-4 lg:min-h-[440px]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E85D2A]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {activeTech.source.toUpperCase()}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepSkill(-1)}
                    aria-label="Previous skill"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#14181F] text-[#F4F1EA] transition hover:border-[#E85D2A]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono text-[10px] text-[#D9A441] tabular-nums">
                    {String(currentIdx + 1).padStart(2, '0')}/{String(filtered.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepSkill(1)}
                    aria-label="Next skill"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#14181F] text-[#F4F1EA] transition hover:border-[#E85D2A]"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-4xl">
                {activeTech.name}
              </h3>
              <p className="mt-1 font-mono text-[11px] tracking-[0.14em] text-[#D9A441]">
                {activeTech.category.toUpperCase()}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#F4F1EA]/82">{activeTech.role}</p>

              <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] text-[#38BDF8]">
                <Sparkles className="h-3 w-3" />
                Golden beams connect shared projects
              </p>
            </div>

            <div className="mt-6 border-t border-[#F4F1EA]/12 pt-4">
              <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#F4F1EA]/60">
                VERIFIED EVIDENCE &amp; PROJECTS
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {activeTech.usedIn.map((entry) =>
                  entry.slug ? (
                    <Link
                      key={entry.label}
                      to={`/projects/${entry.slug}`}
                      data-cursor="VIEW"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#14181F] px-3.5 py-1.5 font-mono text-[11px] text-[#F4F1EA] ring-1 ring-[#F4F1EA]/15 transition hover:bg-[#E85D2A] hover:text-[#0B0D10]"
                    >
                      {entry.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  ) : (
                    <span
                      key={entry.label}
                      className="inline-flex items-center rounded-full border border-[#F4F1EA]/15 px-3.5 py-1.5 font-mono text-[11px] text-[#D9A441]"
                    >
                      {entry.label}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
