import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Github, PlayCircle } from 'lucide-react';
import { FEATURED_PROJECTS } from '../data/projects';
import { ProjectVisual } from '../components/ProjectVisual';
import { MagneticControl } from '../components/MagneticButton';

export function ProjectCaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const index = FEATURED_PROJECTS.findIndex((p) => p.slug === slug);
  const project = index >= 0 ? FEATURED_PROJECTS[index] : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (project) {
      document.title = `${project.name} — Case Study | Nimesh Surve`;
    }
    return () => {
      document.title = 'Nimesh Surve — Computer Engineering Student & Full-Stack Builder';
    };
  }, [project]);

  if (!project) {
    return (
      <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#0B0D10] px-6 pt-28 text-center text-[#F4F1EA]">
        <p className="font-mono text-xs tracking-[0.2em] text-[#E85D2A]">404 // CASE STUDY NOT FOUND</p>
        <h1 className="mt-3 font-display text-6xl font-extrabold">PROJECT NOT FOUND</h1>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-6 py-3 font-mono text-xs font-semibold tracking-[0.16em] text-[#0B0D10]"
        >
          <ArrowLeft className="h-4 w-4" />
          RETURN HOME
        </Link>
      </main>
    );
  }

  const nextProject = FEATURED_PROJECTS[(index + 1) % FEATURED_PROJECTS.length];

  return (
    <main className="atelier-grid-light min-h-screen bg-[#F4F1EA] pb-24 pt-28 text-[#111317]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <button
          type="button"
          onClick={() => {
            navigate('/');
            window.setTimeout(() => {
              document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
            }, 120);
          }}
          data-cursor="OPEN"
          className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-[#E85D2A] transition hover:text-[#111317]"
        >
          <ArrowLeft className="h-4 w-4" />
          BACK TO SELECTED WORK
        </button>

        <header className="mt-8 border-b border-[#111317]/12 pb-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.18em] text-[#E85D2A]">
            <span>CASE STUDY {project.index}</span>
            <span>·</span>
            <span>{project.badge || project.category.toUpperCase()}</span>
            <span>·</span>
            <span className="text-[#525866]">{project.status.toUpperCase()}</span>
          </div>

          <h1 className="mt-4 break-words font-display text-3xl font-extrabold leading-[0.94] tracking-tight text-[#111317] sm:text-6xl lg:text-8xl">
            {project.name}
          </h1>
          <p className="mt-2 font-serif text-2xl italic text-[#E85D2A] sm:text-3xl">
            {project.subtitle}
          </p>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#111317]/80 sm:text-lg">
            {project.shortDescription}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <MagneticControl
              cursorLabel="OPEN"
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#111317] px-6 py-3 font-mono text-xs font-semibold tracking-[0.16em] text-[#F4F1EA] transition hover:bg-[#E85D2A] hover:text-[#0B0D10]"
            >
              <Github className="h-4 w-4" />
              VIEW GITHUB REPOSITORY
            </MagneticControl>

            {project.liveUrl && (
              <MagneticControl
                cursorLabel="OPEN"
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-6 py-3 font-mono text-xs font-semibold tracking-[0.16em] text-[#0B0D10] transition hover:bg-[#D9A441]"
              >
                LIVE DEPLOYMENT
                <ExternalLink className="h-4 w-4" />
              </MagneticControl>
            )}

            {project.demoVideoUrl && (
              <MagneticControl
                cursorLabel="OPEN"
                href={project.demoVideoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#111317]/25 px-6 py-3 font-mono text-xs font-semibold tracking-[0.16em] text-[#111317] transition hover:border-[#E85D2A]"
              >
                <PlayCircle className="h-4 w-4 text-[#E85D2A]" />
                VIDEO WALKTHROUGH
              </MagneticControl>
            )}
          </div>
        </header>

        <section className="my-12">
          <div className="group">
            <ProjectVisual project={project} />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
              PROBLEM STATEMENT
            </span>
            <p className="mt-3 text-sm leading-relaxed text-[#111317]/85 sm:text-base">
              {project.problem}
            </p>
          </div>
          <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
              SOLUTION &amp; MOTIVATION
            </span>
            <p className="mt-3 text-sm leading-relaxed text-[#111317]/85 sm:text-base">
              {project.whyBuilt}
            </p>
          </div>
        </section>

        <section className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm lg:col-span-7">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
              KEY FEATURES
            </span>
            <ul className="mt-4 space-y-3">
              {project.features.map((feat, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-[#111317]/85">
                  <span className="font-mono text-xs font-semibold text-[#E85D2A]">
                    0{i + 1}
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#111317]/12 bg-[#0B0D10] p-7 text-[#F4F1EA]">
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D9A441]">
                VERIFIED TECH STACK
              </span>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#F4F1EA]/15 bg-[#14181F] px-3 py-1 font-mono text-xs text-[#F4F1EA]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm">
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
                ARCHITECTURE &amp; VERIFICATION
              </span>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#111317]/85">
                {project.architectureHighlights.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
              <p className="mt-4 border-t border-[#111317]/10 pt-3 font-mono text-[11px] leading-relaxed text-[#2D6A4F]">
                {project.verifiedScope}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-16 border-t border-[#111317]/12 pt-10">
          <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#E85D2A]">
            NEXT CASE STUDY
          </p>
          <Link
            to={`/projects/${nextProject.slug}`}
            data-cursor="VIEW"
            className="group mt-3 flex items-center justify-between rounded-3xl border border-[#111317]/12 bg-[#0B0D10] p-7 text-[#F4F1EA] transition hover:border-[#E85D2A]"
          >
            <div>
              <span className="font-mono text-xs text-[#D9A441]">{nextProject.index}</span>
              <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                {nextProject.name}
              </h2>
              <p className="font-serif text-lg italic text-[#F4F1EA]/75">{nextProject.subtitle}</p>
            </div>
            <ArrowRight className="h-7 w-7 shrink-0 text-[#E85D2A] transition-transform group-hover:translate-x-2" />
          </Link>
        </section>
      </div>
    </main>
  );
}
