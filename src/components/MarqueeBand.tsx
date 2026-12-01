import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { FEATURED_PROJECTS } from '../data/projects';

export function MarqueeBand() {
  const items = [...FEATURED_PROJECTS, ...FEATURED_PROJECTS];

  return (
    <section
      aria-label="Verified builds and credentials ticker"
      className="relative overflow-hidden border-y border-[#111317]/12 bg-[#E7E2D6] py-10 text-[#111317]"
    >
      <div className="mx-auto mb-5 flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 sm:px-8 lg:px-10">
        <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#E85D2A]">
          VERIFIED PORTFOLIO INDEX · RESUME + GITHUB
        </span>
        <span className="font-mono text-[11px] tracking-[0.14em] text-[#525866]">
          HACKATHONS · CLIENT WEBSITES · FULL-STACK SYSTEMS
        </span>
      </div>

      <div className="marquee-group marquee-mask overflow-hidden">
        <div className="animate-marquee-slow flex w-max gap-4">
          {items.map((project, idx) => (
            <Link
              key={`${project.slug}-${idx}`}
              to={`/projects/${project.slug}`}
              data-cursor="VIEW"
              className="group flex min-w-[290px] items-center justify-between gap-4 rounded-2xl border border-[#111317]/12 bg-[#F4F1EA] px-5 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E85D2A]"
            >
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E85D2A]">
                  {project.index} // {project.badge || project.category.toUpperCase()}
                </p>
                <p className="mt-1 font-display text-xl font-bold tracking-tight text-[#111317] group-hover:text-[#E85D2A]">
                  {project.name}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#525866] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E85D2A]" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
