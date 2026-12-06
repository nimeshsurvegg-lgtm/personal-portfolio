import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Github,
  Layers,
  PlayCircle,
  Server,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ALL_CASE_STUDIES } from '../data/projects';
import { ProjectVisual } from '../components/ProjectVisual';
import { MagneticControl } from '../components/MagneticButton';

export function ProjectCaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const index = ALL_CASE_STUDIES.findIndex((p) => p.slug === slug);
  const project = index >= 0 ? ALL_CASE_STUDIES[index] : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (project) {
      document.title = `${project.name} — Engineering Case Study | Nimesh Surve`;
    }
    return () => {
      document.title = 'Nimesh Surve — Computer Engineering Student & Full-Stack Builder';
    };
  }, [project]);

  if (!project) {
    return (
      <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#0B0D10] px-6 pt-28 text-center text-[#F4F1EA]">
        <p className="font-mono text-xs tracking-[0.2em] text-[#E85D2A]">404 // CASE STUDY NOT FOUND</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-6xl">PROJECT NOT FOUND</h1>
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

  const cs = project.caseStudy;
  const nextProject = ALL_CASE_STUDIES[(index + 1) % ALL_CASE_STUDIES.length];

  const archRows: { label: string; value?: string }[] = [
    { label: 'Frontend Architecture', value: cs.architecture.frontend },
    { label: 'Backend Architecture', value: cs.architecture.backend },
    { label: 'Database & Persistence', value: cs.architecture.database },
    { label: 'Authentication & Security', value: cs.architecture.authentication },
    { label: 'APIs & Key Libraries', value: cs.architecture.apisAndLibraries },
  ].filter((row) => Boolean(row.value));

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
          BACK TO WORK GALLERY
        </button>

        {/* Header & Section 11: Project Links */}
        <header className="mt-8 border-b border-[#111317]/12 pb-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.18em] text-[#E85D2A]">
            <span>CASE STUDY {project.index}</span>
            <span>·</span>
            <span>{project.badge || project.category.toUpperCase()}</span>
            <span>·</span>
            <span className="text-[#525866]">
              {project.year.toUpperCase()} · {project.status.toUpperCase()}
            </span>
          </div>

          <h1 className="mt-4 break-words font-display text-[clamp(1.45rem,6.5vw,4.5rem)] font-extrabold leading-[0.94] tracking-tight text-[#111317] sm:text-5xl lg:text-7xl">
            {project.name}
          </h1>
          <p className="mt-2 font-serif text-xl italic text-[#E85D2A] sm:text-3xl">
            {project.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {project.liveUrl && (
              <MagneticControl
                cursorLabel="OPEN"
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-6 py-3 font-mono text-xs font-semibold tracking-[0.16em] text-[#0B0D10] transition hover:bg-[#D9A441]"
              >
                LIVE APPLICATION
                <ExternalLink className="h-4 w-4" />
              </MagneticControl>
            )}

            <MagneticControl
              cursorLabel="OPEN"
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#111317] px-6 py-3 font-mono text-xs font-semibold tracking-[0.16em] text-[#F4F1EA] transition hover:bg-[#E85D2A] hover:text-[#0B0D10]"
            >
              <Github className="h-4 w-4" />
              GITHUB REPOSITORY
            </MagneticControl>

            {project.backendUrl && (
              <MagneticControl
                cursorLabel="OPEN"
                href={project.backendUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#111317]/25 bg-white px-5 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-[#111317] transition hover:border-[#E85D2A]"
              >
                <Server className="h-4 w-4 text-[#E85D2A]" />
                BACKEND DEPLOYMENT
              </MagneticControl>
            )}

            {project.demoVideoUrl && (
              <MagneticControl
                cursorLabel="OPEN"
                href={project.demoVideoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#111317]/25 bg-white px-5 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-[#111317] transition hover:border-[#E85D2A]"
              >
                <PlayCircle className="h-4 w-4 text-[#E85D2A]" />
                VIDEO WALKTHROUGH
              </MagneticControl>
            )}
          </div>
        </header>

        {/* Optional Visual Module Preview */}
        {project.visualKind && (
          <section className="my-10">
            <div className="group">
              <ProjectVisual project={project} />
            </div>
          </section>
        )}

        {/* 1. Project Overview */}
        <section className="mt-10 rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm sm:p-9">
          <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
            01 // PROJECT OVERVIEW
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#111317] sm:text-3xl">
            Purpose, Domain &amp; Audience
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#111317]/85 sm:text-base">
            {cs.overview.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* 2. The Problem & 3. The Proposed Solution */}
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
              02 // THE PROBLEM
            </span>
            <h2 className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-[#111317] sm:text-2xl">
              Gaps &amp; Workflow Friction
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#111317]/85 sm:text-[15px]">
              {cs.problem.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#2D6A4F]">
              03 // THE PROPOSED SOLUTION
            </span>
            <h2 className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-[#111317] sm:text-2xl">
              System Approach
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#111317]/85 sm:text-[15px]">
              {cs.solution.map((s, i) => (
                <p key={i}>{s}</p>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Key Features and Functionality */}
        <section className="mt-8 rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
            <Layers className="h-3.5 w-3.5" />
            <span>04 // KEY FEATURES &amp; FUNCTIONALITY</span>
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#111317] sm:text-3xl">
            How the System Works in Practice
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {cs.keyFeatures.map((feat, i) => (
              <div
                key={feat.title}
                className="rounded-2xl border border-[#111317]/10 bg-[#F4F1EA]/60 p-5"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#E85D2A]">
                    0{i + 1}
                  </span>
                  <h3 className="font-display text-base font-bold tracking-tight text-[#111317] sm:text-lg">
                    {feat.title}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#111317]/80">{feat.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. System Architecture & Technical Implementation */}
        <section className="mt-8 rounded-3xl border border-[#111317]/12 bg-[#0B0D10] p-7 text-[#F4F1EA] shadow-xl sm:p-9">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D9A441]">
            <Cpu className="h-3.5 w-3.5 text-[#E85D2A]" />
            <span>05 // SYSTEM ARCHITECTURE &amp; TECHNICAL IMPLEMENTATION</span>
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Layers, Data Flow &amp; Design Choices
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {archRows.map((row) => (
              <div
                key={row.label}
                className="rounded-2xl border border-[#F4F1EA]/12 bg-[#14181F] p-5"
              >
                <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E85D2A]">
                  {row.label.toUpperCase()}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#F4F1EA]/85">{row.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-[#D9A441]/30 bg-[#14181F] p-5">
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#D9A441]">
              END-TO-END DATA FLOW
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#F4F1EA]/90">
              {cs.architecture.dataFlow}
            </p>
          </div>

          {cs.architecture.technicalDecisions.length > 0 && (
            <div className="mt-4 rounded-2xl border border-[#F4F1EA]/12 bg-[#14181F]/70 p-5">
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#38BDF8]">
                MAJOR TECHNICAL DECISIONS
              </p>
              <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#F4F1EA]/82">
                {cs.architecture.technicalDecisions.map((decision, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="text-[#E85D2A]">•</span>
                    <span>{decision}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 6. My Engineering Contribution & 7. Technical Challenges and Solutions */}
        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm lg:col-span-5">
            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
              <Wrench className="h-3.5 w-3.5" />
              <span>06 // MY ENGINEERING CONTRIBUTION</span>
            </div>
            <h2 className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-[#111317] sm:text-2xl">
              Implementation Scope
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#111317]/85">
              {cs.engineeringContribution.map((item, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#E85D2A]">0{i + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm lg:col-span-7">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
              07 // TECHNICAL CHALLENGES &amp; SOLUTIONS
            </span>
            <h2 className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-[#111317] sm:text-2xl">
              Engineering Trade-Offs Encountered
            </h2>
            <div className="mt-4 space-y-4">
              {cs.technicalChallenges.map((pair, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-[#111317]/10 bg-[#F4F1EA]/65 p-4"
                >
                  <p className="font-mono text-[11px] font-semibold text-[#E85D2A]">
                    CHALLENGE: {pair.challenge}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#111317]/85">
                    <strong className="font-semibold text-[#111317]">Approach:</strong>{' '}
                    {pair.solution}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Results and Project Status */}
        <section className="mt-8 rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#2D6A4F]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>08 // RESULTS &amp; PROJECT STATUS</span>
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#111317] sm:text-3xl">
            {cs.resultsAndStatus.statusSummary}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#2D6A4F]/25 bg-[#2D6A4F]/5 p-5">
              <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#2D6A4F]">
                VERIFIED IMPLEMENTED CAPABILITIES
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#111317]/85">
                {cs.resultsAndStatus.implemented.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-[#2D6A4F]">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
                {cs.resultsAndStatus.verifiedNotes?.map((note, i) => (
                  <li key={`note-${i}`} className="flex gap-2 font-medium text-[#111317]">
                    <span className="text-[#D9A441]">★</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E85D2A]/25 bg-[#E85D2A]/5 p-5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E85D2A]">
                <AlertTriangle className="h-3.5 w-3.5" />
                CURRENT LIMITATIONS &amp; HONEST BOUNDARIES
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#111317]/85">
                {cs.resultsAndStatus.limitations.map((lim, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-[#E85D2A]">•</span>
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 9. Technology Stack & 10. Future Improvements */}
        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#111317]/12 bg-[#0B0D10] p-7 text-[#F4F1EA] lg:col-span-6">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D9A441]">
              09 // TECHNOLOGY STACK
            </span>
            <h2 className="mt-1.5 font-display text-xl font-extrabold sm:text-2xl">
              Categorized Implementation Tools
            </h2>
            <div className="mt-5 space-y-4">
              {cs.categorizedTechStack.map((group) => (
                <div key={group.label}>
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E85D2A]">
                    {group.label.toUpperCase()}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {group.items.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[#F4F1EA]/15 bg-[#14181F] px-3 py-1 font-mono text-xs text-[#F4F1EA]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#111317]/12 bg-white p-7 shadow-sm lg:col-span-6">
            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>10 // FUTURE IMPROVEMENTS</span>
            </div>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-[#111317] sm:text-2xl">
              Potential Next Engineering Iterations
            </h2>
            <p className="mt-1 font-mono text-[11px] text-[#525866]">
              Prospective roadmap items—not part of the currently implemented build.
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#111317]/85">
              {cs.futureImprovements.map((imp, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#D9A441]">→</span>
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Next Case Study Footer Navigation */}
        <section className="mt-14 border-t border-[#111317]/12 pt-10">
          <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#E85D2A]">
            NEXT CASE STUDY ({nextProject.index} / 0{ALL_CASE_STUDIES.length})
          </p>
          <Link
            to={`/projects/${nextProject.slug}`}
            data-cursor="VIEW"
            className="group mt-3 flex items-center justify-between rounded-3xl border border-[#111317]/12 bg-[#0B0D10] p-7 text-[#F4F1EA] transition hover:border-[#E85D2A]"
          >
            <div>
              <span className="font-mono text-xs text-[#D9A441]">{nextProject.index}</span>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                {nextProject.name}
              </h2>
              <p className="font-serif text-base italic text-[#F4F1EA]/75 sm:text-lg">
                {nextProject.subtitle}
              </p>
            </div>
            <ArrowRight className="h-7 w-7 shrink-0 text-[#E85D2A] transition-transform group-hover:translate-x-2" />
          </Link>
        </section>
      </div>
    </main>
  );
}
