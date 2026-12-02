import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Github,
  Globe,
  PlayCircle,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ARCHIVE_REPOS, FEATURED_PROJECTS, type ProjectCaseStudy } from '../data/projects';
import { KineticText } from './KineticText';
import { ProjectVisual } from './ProjectVisual';

export function SelectedWorkSection() {
  const [inspectProject, setInspectProject] = useState<ProjectCaseStudy | null>(null);

  return (
    <section
      id="work"
      className="relative bg-[#0B0D10] px-5 py-20 text-[#F4F1EA] sm:px-8 sm:py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              02 // SELECTED PROJECTS
            </span>
            <KineticText
              text="WORK GALLERY"
              accentWord="GALLERY"
              className="mt-2 font-display text-3xl font-extrabold leading-[0.95] tracking-tight text-[#F4F1EA] sm:text-5xl lg:text-6xl"
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#F4F1EA]/75">
            Explore all 6 featured builds—click any project preview to inspect its architecture or
            open the dedicated case study.
          </p>
        </div>

        {/* Balanced 3x2 Interactive Showcase Grid (All 6 Projects Equally Prominent) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {FEATURED_PROJECTS.map((project) => {
            const isDark = project.isDarkSurface;
            return (
              <article
                key={project.slug}
                style={{
                  backgroundColor: project.surfaceBgHex,
                  color: project.surfaceTextHex,
                }}
                className={`group flex flex-col justify-between rounded-3xl border p-5 shadow-xl transition-all duration-300 hover:-translate-y-1 sm:p-6 ${
                  isDark ? 'border-[#F4F1EA]/15' : 'border-[#111317]/15'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span
                        style={{ color: project.accentHex }}
                        className="block truncate font-mono text-[10px] font-bold tracking-[0.18em]"
                      >
                        {project.index} · {project.badge || project.category.toUpperCase()}
                      </span>
                      <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
                        {project.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-[10px] opacity-65">
                        {project.year} · {project.status}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Project Visual Preview */}
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setInspectProject(project)}
                      className="block w-full text-left focus:outline-none"
                      aria-label={`Quick inspect ${project.name}`}
                    >
                      <ProjectVisual project={project} compact />
                    </button>
                  </div>

                  <p className="mt-4 line-clamp-2 text-xs leading-relaxed opacity-85 sm:text-sm">
                    {project.shortDescription}
                  </p>

                  {/* Top Stack Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                          isDark
                            ? 'border-[#F4F1EA]/18 bg-[#0B0D10]/60 text-[#F4F1EA]'
                            : 'border-[#111317]/15 bg-white/80 text-[#111317]'
                        }`}
                      >
                        {tech}
                      </span>
                    ))}
                    {project.techStack.length > 4 && (
                      <span className="px-1.5 py-0.5 font-mono text-[10px] opacity-65">
                        +{project.techStack.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                {/* Equal Action Footer */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-current/12 pt-4">
                  <Link
                    to={`/projects/${project.slug}`}
                    data-cursor="VIEW"
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.12em] transition ${
                      isDark
                        ? 'bg-[#F4F1EA] text-[#0B0D10] hover:bg-[#E85D2A]'
                        : 'bg-[#111317] text-[#F4F1EA] hover:bg-[#E85D2A] hover:text-[#0B0D10]'
                    }`}
                  >
                    CASE STUDY
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="OPEN"
                        style={{ backgroundColor: project.accentHex }}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold text-[#0B0D10] transition hover:opacity-90"
                      >
                        LIVE
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN"
                      aria-label={`${project.name} GitHub repository`}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold transition ${
                        isDark
                          ? 'border-[#F4F1EA]/25 text-[#F4F1EA] hover:border-[#D9A441]'
                          : 'border-[#111317]/25 text-[#111317] hover:border-[#E85D2A]'
                      }`}
                    >
                      <Github className="h-3 w-3" />
                      CODE
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Compact Bottom Band: Freelance Client Websites + 3 Archive Repos */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#D9A441]/30 bg-[#14181F] p-6 lg:col-span-5">
            <div className="flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D9A441]">
              <span>FREELANCE DELIVERY · 2023</span>
              <Globe className="h-4 w-4" />
            </div>
            <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#F4F1EA]">
              PRODUCTION CLIENT WEBSITES
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/75">
              {PROFILE.experience[0].highlights[0]}
            </p>
            <div className="mt-4 space-y-2">
              {PROFILE.experience[0].clients.map((client) =>
                client.url ? (
                  <a
                    key={client.name}
                    href={client.url}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    className="flex items-center justify-between rounded-xl border border-[#F4F1EA]/12 bg-[#0B0D10] px-4 py-2.5 font-mono text-xs text-[#F4F1EA] transition hover:border-[#E85D2A]"
                  >
                    <span>{client.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#E85D2A]" />
                  </a>
                ) : (
                  <div
                    key={client.name}
                    className="flex items-center justify-between rounded-xl border border-[#F4F1EA]/12 bg-[#0B0D10] px-4 py-2.5 font-mono text-xs text-[#F4F1EA]/85"
                  >
                    <span>{client.name}</span>
                    <span className="text-[10px] text-[#D9A441]">WORDPRESS · HOSTINGER</span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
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
                  <h4 className="mt-2.5 font-display text-xl font-bold text-[#F4F1EA]">
                    {repo.name}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F4F1EA]/70">{repo.summary}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1 border-t border-[#F4F1EA]/10 pt-3">
                  {repo.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-[#0B0D10] px-2 py-0.5 font-mono text-[10px] text-[#D9A441]"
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

      {/* Quick Inspect Modal when clicking any project preview */}
      {inspectProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={inspectProject.name}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B0D10]/85 p-4 backdrop-blur-md"
        >
          <div className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#F4F1EA]/20 bg-[#14181F] p-5 text-[#F4F1EA] shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-3 border-b border-[#F4F1EA]/12 pb-4">
              <div>
                <span
                  style={{ color: inspectProject.accentHex }}
                  className="font-mono text-[10px] font-semibold tracking-[0.2em]"
                >
                  {inspectProject.badge || inspectProject.category.toUpperCase()}
                </span>
                <h3 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                  {inspectProject.name}
                </h3>
                <p className="font-serif text-base italic text-[#D9A441]">
                  {inspectProject.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectProject(null)}
                aria-label="Close project preview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] text-[#F4F1EA] hover:border-[#E85D2A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-[#F4F1EA]/85">
                {inspectProject.shortDescription}
              </p>

              <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4">
                <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E85D2A]">
                  KEY FEATURES
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#F4F1EA]/85">
                  {inspectProject.features.map((f, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-[#D9A441]">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to={`/projects/${inspectProject.slug}`}
                  onClick={() => setInspectProject(null)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B0D10] hover:bg-[#D9A441]"
                >
                  OPEN FULL CASE STUDY
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {inspectProject.demoVideoUrl && (
                  <a
                    href={inspectProject.demoVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/20 px-4 py-2.5 font-mono text-xs hover:border-[#E85D2A]"
                  >
                    <PlayCircle className="h-4 w-4 text-[#E85D2A]" />
                    DEMO VIDEO
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
