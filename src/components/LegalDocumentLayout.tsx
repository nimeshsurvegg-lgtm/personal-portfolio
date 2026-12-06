import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Scale } from 'lucide-react';
import { LEGAL_NAV_ITEMS, type LegalDocumentData } from '../data/legal';

interface LegalDocumentLayoutProps {
  doc: LegalDocumentData;
  footerExtra?: ReactNode;
}

const DEFAULT_TITLE = 'Nimesh Surve — Computer Engineering Student & Full-Stack Builder';
const DEFAULT_DESCRIPTION =
  'Personal engineering portfolio of Nimesh Surve showcasing full-stack projects, engineering case studies, and interactive 3D experiences.';

export function LegalDocumentLayout({ doc, footerExtra }: LegalDocumentLayoutProps) {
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
      <div className="mx-auto max-w-4xl">
        {/* Back Navigation & 3-Page Legal Switcher */}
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

        {/* Concise Document Header */}
        <header className="mb-8 rounded-[2rem] border border-[#F4F1EA]/14 bg-[#14181F]/90 p-6 shadow-2xl sm:p-9">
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

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-5xl">
            {doc.title}
          </h1>

          <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#F4F1EA]/85 sm:text-base">
            {doc.introParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </header>

        {/* Streamlined Single-Column Legal Clauses */}
        <article className="space-y-5">
          {doc.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F] p-6 sm:p-7"
            >
              <h2
                id={`${section.id}-heading`}
                className="font-display text-lg font-bold tracking-tight text-[#D9A441] sm:text-xl"
              >
                {section.title}
              </h2>

              <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#F4F1EA]/82">
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </article>

        {footerExtra && <div className="mt-8">{footerExtra}</div>}
      </div>
    </main>
  );
}
