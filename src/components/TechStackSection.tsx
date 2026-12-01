import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Layers } from 'lucide-react';
import {
  TECH_CATEGORIES,
  TECH_STACK,
  type TechCategory,
  type TechItem,
} from '../data/techStack';
import { KineticText } from './KineticText';
import { TechConstellationCanvas } from './TechConstellationCanvas';

export function TechStackSection() {
  const [selectedCategory, setSelectedCategory] = useState<TechCategory>('All');
  const [activeTech, setActiveTech] = useState<TechItem>(TECH_STACK[0]);

  const filtered =
    selectedCategory === 'All'
      ? TECH_STACK
      : TECH_STACK.filter((item) => item.category === selectedCategory);

  return (
    <section
      id="stack"
      className="atelier-grid-light relative bg-[#F4F1EA] px-5 py-24 text-[#111317] sm:px-8 sm:py-32 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              03 // TECHNOLOGY &amp; SKILLS
            </span>
            <KineticText
              text="SKILL CONSTELLATION"
              accentWord="CONSTELLATION"
              className="mt-2 font-display text-4xl font-extrabold leading-[0.94] tracking-tight text-[#111317] sm:text-6xl lg:text-7xl"
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#525866]">
            Listing only the verified technical skills from my Resume across Programming
            Languages, Tools &amp; Technologies, and Core Competencies—with zero inflated claims or
            synthetic percentages.
          </p>
        </div>

        {/* Row 1: Balanced 3D Constellation + Matched-Height Evidence Inspector */}
        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <TechConstellationCanvas
              items={filtered}
              activeId={activeTech.id}
              onSelect={setActiveTech}
            />
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#111317]/15 bg-[#0B0D10] p-6 text-[#F4F1EA] shadow-2xl sm:p-7 lg:col-span-5 lg:min-h-[340px]">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  VERIFIED ON RESUME
                </span>
                <Layers className="h-4 w-4 text-[#D9A441]" />
              </div>

              <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-4xl">
                {activeTech.name}
              </h3>
              <p className="mt-1 font-mono text-[11px] tracking-[0.14em] text-[#D9A441]">
                {activeTech.category.toUpperCase()}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#F4F1EA]/80">{activeTech.role}</p>
            </div>

            <div className="mt-6 border-t border-[#F4F1EA]/12 pt-4">
              <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#F4F1EA]/60">
                VERIFIED EVIDENCE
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

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter skills by category"
          className="mb-6 flex flex-wrap gap-2"
        >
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
                    : 'border border-[#111317]/15 bg-[#E7E2D6]/60 text-[#111317] hover:border-[#E85D2A]'
                }`}
              >
                {category.toUpperCase()}
              </button>
            );
          })}
        </div>

        {/* Row 2: Symmetrical Full-Width 4-Column Skills Grid (Zero Blank Column Space) */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => {
            const isSelected = activeTech.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTech(item)}
                onMouseEnter={() => setActiveTech(item)}
                data-cursor="EXPLORE"
                className={`flex min-h-[116px] flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 ${
                  isSelected
                    ? 'border-[#E85D2A] bg-[#0B0D10] text-[#F4F1EA] shadow-xl'
                    : 'border-[#111317]/12 bg-white/85 text-[#111317] hover:border-[#E85D2A]/50 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.14em]">
                  <span className={isSelected ? 'text-[#E85D2A]' : 'text-[#525866]'}>
                    VERIFIED ON RESUME
                  </span>
                  <span className={isSelected ? 'text-[#D9A441]' : 'text-[#2D6A4F]'}>●</span>
                </div>
                <p className="mt-3 font-display text-xl font-bold tracking-tight">{item.name}</p>
                <span
                  className={`mt-1 font-mono text-[10px] ${
                    isSelected ? 'text-[#F4F1EA]/65' : 'text-[#525866]'
                  }`}
                >
                  {item.category}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
