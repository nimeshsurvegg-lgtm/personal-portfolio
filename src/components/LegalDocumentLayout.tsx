import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, FileCheck2, Scale } from 'lucide-react';
import {
  COPYRIGHT_YEAR,
  LEGAL_NAV_ITEMS,
  type LegalDocumentData,
} from '../data/legal';

interface LegalDocumentLayoutProps {
  doc: LegalDocumentData;
  footerExtra?: ReactNode;
}

const DEFAULT_TITLE = 'Nimesh Surve — Computer Engineering Student & Full-Stack Builder';
const DEFAULT_DESCRIPTION =
  'Interactive developer portfolio of Nimesh Surve — Second-year B.Tech Computer Engineering student in Mumbai building full-stack software, AI tools, and WebGL experiences.';

export function LegalDocumentLayout({ doc, footerExtra }: LegalDocumentLayoutProps) {
  const [activeSection, setActiveSection] = useState(doc.sections[0]?.id ?? '');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    const prevTitle = document.title;
    document.title = doc.metaTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') ?? DEFAULT_DESCRIPTION;
    if (metaDesc) {
      metaDesc.setAttribute('content', doc.metaDescription);
    }

    return () => {
      document.title = prevTitle || DEFAULT_TITLE;
      if (metaDesc) {
        metaDesc.setAttribute('content', prevDesc);
      }
    };
  }, [doc]);

  return (
    <main className="atelier-grid min-h-screen bg-[#0B0D10] px-5 pb-24 pt-28 text-[#F4F1EA] sm:px-8 sm:pt-32 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Back Navigation & Legal Switcher */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#F4F1EA]/12 pb-6">
          <Link
            to="/"
            aria-label="Back to main portfolio"
            data-cursor="OPEN"
            className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/20 bg-[#14181F] px-4 py-2 font-mono text-xs font-medium text-[#F4F1EA] transition hover:border-[#E85D2A] hover:text-[#E85D2A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO PORTFOLIO
          </Link>

          <nav aria-label="Legal documentation pages" className="flex flex-wrap gap-2">
            {LEGAL_NAV_ITEMS.map((item) => {
              const current = item.id === doc.id;
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  aria-current={current ? 'page' : undefined}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition ${
                    current
                      ? 'border-[#E85D2A] bg-[#E85D2A] font-semibold text-[#0B0D10]'
                      : 'border-[#F4F1EA]/15 bg-[#14181F] text-[#F4F1EA]/80 hover:border-[#D9A441] hover:text-[#F4F1EA]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Hero Document Header */}
        <header className="mb-12 rounded-[2rem] border border-[#F4F1EA]/14 bg-[#14181F]/90 p-6 shadow-2xl sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#E85D2A]">
              <Scale className="h-3.5 w-3.5" />
              {doc.badge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A441]/30 bg-[#0B0D10] px-3 py-1 font-mono text-[11px] text-[#D9A441]">
              <Calendar className="h-3 w-3" />
              Last Updated: {doc.lastUpdated}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-5xl lg:text-6xl">
            {doc.title}
          </h1>
          <p className="mt-2 font-serif text-lg italic text-[#D9A441] sm:text-2xl">
            {doc.subtitle}
          </p>

          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#F4F1EA]/85 sm:text-base">
            {doc.summary}
          </p>
        </header>

        {/* Two-Column Reading Layout: Sticky Table of Contents + Structured Clauses */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <nav
              aria-label="Document table of contents"
              className="rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F]/80 p-5 lg:sticky lg:top-24"
            >
              <p className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.2em] text-[#D9A441]">
                <FileCheck2 className="h-3.5 w-3.5 text-[#E85D2A]" />
                TABLE OF CONTENTS
              </p>

              <ol className="mt-4 space-y-2">
                {doc.sections.map((section) => {
                  const isActive = activeSection === section.id;
                  return (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        onClick={() => setActiveSection(section.id)}
                        className={`flex items-baseline gap-2.5 rounded-xl px-3 py-2 text-xs transition ${
                          isActive
                            ? 'bg-[#0B0D10] text-[#E85D2A]'
                            : 'text-[#F4F1EA]/75 hover:bg-[#0B0D10]/60 hover:text-[#F4F1EA]'
                        }`}
                      >
                        <span className="font-mono text-[10px] font-semibold text-[#D9A441]">
                          {section.number}
                        </span>
                        <span className="leading-snug">{section.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-6 border-t border-[#F4F1EA]/10 pt-4 font-mono text-[11px] leading-relaxed text-[#F4F1EA]/65">
                <p>Personal student portfolio of Nimesh Surve (Mumbai, India).</p>
                <p className="mt-1 text-[#F4F1EA]/80">
                  © {COPYRIGHT_YEAR} Nimesh Surve. All rights reserved.
                </p>
              </div>
            </nav>
          </aside>

          <article className="space-y-6 lg:col-span-8">
            {doc.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className="scroll-mt-24 rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F] p-6 sm:p-8"
              >
                <div className="flex items-baseline gap-3 border-b border-[#F4F1EA]/10 pb-3.5">
                  <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#E85D2A]">
                    CLAUSE {section.number}
                  </span>
                  <h2
                    id={`${section.id}-heading`}
                    className="font-display text-xl font-bold tracking-tight text-[#F4F1EA] sm:text-2xl"
                  >
                    {section.title}
                  </h2>
                </div>

                <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#F4F1EA]/85 sm:text-base">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2 rounded-2xl border border-[#F4F1EA]/10 bg-[#0B0D10]/70 p-4 text-xs leading-relaxed text-[#F4F1EA]/85 sm:p-5 sm:text-sm">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="mt-0.5 font-mono text-[#D9A441]">•</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {footerExtra}
          </article>
        </div>
      </div>
    </main>
  );
}
