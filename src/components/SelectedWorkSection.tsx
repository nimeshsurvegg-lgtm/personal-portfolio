import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ExternalLink, Github, Globe, PlayCircle } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ARCHIVE_REPOS, FEATURED_PROJECTS } from '../data/projects';
import { KineticText } from './KineticText';
import { ProjectVisual } from './ProjectVisual';

export function SelectedWorkSection() {
  return (
    <section
      id="work"
      className="relative bg-[#0B0D10] px-5 py-24 text-[#F4F1EA] sm:px-8 sm:py-32 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              02 // SELECTED PROJECTS
            </span>
            <KineticText
              text="CASE STUDIES & SYSTEMS"
              accentWord="SYSTEMS"
              className="mt-2 font-display text-4xl font-extrabold leading-[0.94] tracking-tight text-[#F4F1EA] sm:text-6xl lg:text-7xl"
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#F4F1EA]/75 sm:text-base">
            Hackathon builds, full-stack platforms, and open-source tools verified directly from
            source code and resume documentation.
          </p>
        </div>

        {/* Quick Jump Index */}
        <div className="mb-12 flex flex-wrap gap-2">
          {FEATURED_PROJECTS.map((project) => (
            <button
              key={project.slug}
              type="button"
              onClick={() =>
                document
                  .getElementById(`work-${project.slug}`)
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              data-cursor="VIEW"
              className="rounded-full border border-[#F4F1EA]/15 bg-[#14181F] px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F4F1EA]/85 transition hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0D10]"
            >
              {project.index} · {project.name}
            </button>
          ))}
        </div>

        {/* Sticky Stacking Project Environments */}
        <div className="space-y-12 lg:space-y-20">
          {FEATURED_PROJECTS.map((project, idx) => {
            const isDark = project.isDarkSurface;
            const stickyTop = `${76 + idx * 10}px`;

            return (
              <div key={project.slug} id={`work-${project.slug}`} className="scroll-mt-24">
                <article
                  style={{
                    top: stickyTop,
                    backgroundColor: project.surfaceBgHex,
                    color: project.surfaceTextHex,
                  }}
                  className={`group relative overflow-hidden rounded-[2rem] border p-6 shadow-[0_32px_80px_rgba(0,0,0,0.45)] sm:p-10 lg:sticky lg:min-h-[76vh] lg:p-12 ${
                    isDark ? 'border-[#F4F1EA]/15' : 'border-[#111317]/15'
                  }`}
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-5 border-current/12">
                    <div className="flex items-center gap-4">
                      <span
                        style={{ color: project.accentHex }}
                        className="font-display text-4xl font-extrabold leading-none sm:text-5xl"
                      >
                        {project.index}
                      </span>
                      <div>
                        <span
                          style={{ color: project.accentHex }}
                          className="font-mono text-[10px] font-semibold tracking-[0.2em]"
                        >
                          {project.badge || project.category.toUpperCase()}
                        </span>
                        <p className="font-mono text-[11px] opacity-65">
                          {project.year} · {project.status}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="OPEN"
                          style={{ backgroundColor: project.accentHex }}
                          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#0B0D10] transition hover:opacity-90"
                        >
                          LIVE DEMO
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="OPEN"
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] transition ${
                          isDark
                            ? 'border-[#F4F1EA]/25 text-[#F4F1EA] hover:border-[#D9A441]'
                            : 'border-[#111317]/25 text-[#111317] hover:border-[#E85D2A]'
                        }`}
                      >
                        <Github className="h-3 w-3" />
                        SOURCE
                      </a>
                    </div>
                  </div>

                  {/* Main Split */}
                  <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-6">
                      <h3 className="font-display text-4xl font-extrabold leading-[0.94] tracking-tight sm:text-6xl">
                        {project.name}
                      </h3>
                      <p
                        style={{ color: project.accentHex }}
                        className="mt-2 font-serif text-xl italic sm:text-2xl"
                      >
                        {project.subtitle}
                      </p>

                      <p className="mt-5 text-sm leading-relaxed opacity-85 sm:text-base">
                        {project.shortDescription}
                      </p>

                      <div
                        className={`mt-5 rounded-2xl border p-4 ${
                          isDark
                            ? 'border-[#F4F1EA]/12 bg-[#0B0D10]/70'
                            : 'border-[#111317]/12 bg-white/70'
                        }`}
                      >
                        <span
                          style={{ color: project.accentHex }}
                          className="font-mono text-[10px] font-semibold tracking-[0.2em]"
                        >
                          PROBLEM STATEMENT
                        </span>
                        <p className="mt-1.5 text-xs leading-relaxed opacity-80 sm:text-sm">
                          {project.problem}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className={`rounded-full border px-3 py-1 font-mono text-[10px] ${
                              isDark
                                ? 'border-[#F4F1EA]/18 bg-[#0B0D10]/60 text-[#F4F1EA]'
                                : 'border-[#111317]/15 bg-white/80 text-[#111317]'
                            }`}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="mt-7 flex flex-wrap items-center gap-3.5">
                        <Link
                          to={`/projects/${project.slug}`}
                          data-cursor="VIEW"
                          className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3 font-mono text-xs font-semibold tracking-[0.16em] transition ${
                            isDark
                              ? 'bg-[#F4F1EA] text-[#0B0D10] hover:bg-[#E85D2A]'
                              : 'bg-[#111317] text-[#F4F1EA] hover:bg-[#E85D2A] hover:text-[#0B0D10]'
                          }`}
                        >
                          READ CASE STUDY
                          <ArrowRight className="h-4 w-4" />
                        </Link>

                        {project.demoVideoUrl && (
                          <a
                            href={project.demoVideoUrl}
                            target="_blank"
                            rel="noreferrer"
                            data-cursor="OPEN"
                            className="inline-flex items-center gap-2 rounded-full border border-current/25 px-5 py-3 font-mono text-xs font-medium tracking-[0.14em] transition hover:border-[#E85D2A]"
                          >
                            <PlayCircle className="h-4 w-4 text-[#E85D2A]" />
                            DEMO VIDEO
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="lg:col-span-6">
                      <Link
                        to={`/projects/${project.slug}`}
                        data-cursor="VIEW"
                        aria-label={`Open case study for ${project.name}`}
                        className="block focus:outline-none"
                      >
                        <ProjectVisual project={project} />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* Verified Freelance Client Delivery (2023) + GitHub Archive */}
        <div className="mt-24 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Freelance Spotlight */}
          <div className="rounded-3xl border border-[#D9A441]/30 bg-[#14181F] p-7 lg:col-span-5">
            <div className="flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D9A441]">
              <span>FREELANCE DELIVERY · 2023</span>
              <Globe className="h-4 w-4" />
            </div>
            <h3 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F4F1EA]">
              PRODUCTION CLIENT WEBSITES
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F4F1EA]/75">
              {PROFILE.experience[0].highlights[0]}
            </p>
            <div className="mt-5 space-y-2.5">
              {PROFILE.experience[0].clients.map((client) =>
                client.url ? (
                  <a
                    key={client.name}
                    href={client.url}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    className="flex items-center justify-between rounded-xl border border-[#F4F1EA]/12 bg-[#0B0D10] px-4 py-3 font-mono text-xs text-[#F4F1EA] transition hover:border-[#E85D2A]"
                  >
                    <span>{client.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#E85D2A]" />
                  </a>
                ) : (
                  <div
                    key={client.name}
                    className="flex items-center justify-between rounded-xl border border-[#F4F1EA]/12 bg-[#0B0D10] px-4 py-3 font-mono text-xs text-[#F4F1EA]/85"
                  >
                    <span>{client.name}</span>
                    <span className="text-[10px] text-[#D9A441]">WORDPRESS · HOSTINGER</span>
                  </div>
                )
              )}
            </div>
          </div>

          {/* 3 Archive Repos */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-7">
            {ARCHIVE_REPOS.map((repo) => (
              <a
                key={repo.slug}
                href={repo.githubUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                className="group flex flex-col justify-between rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#E85D2A]"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#E85D2A]">
                    <span>{repo.year}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                  <h4 className="mt-3 font-display text-2xl font-bold text-[#F4F1EA]">
                    {repo.name}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/70">{repo.summary}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#F4F1EA]/10 pt-3">
                  {repo.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[10px] text-[#D9A441]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
