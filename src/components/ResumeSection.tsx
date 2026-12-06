import { useState } from 'react';
import { Award, Briefcase, ExternalLink, Eye, EyeOff, FileDown, GraduationCap } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { KineticText } from './KineticText';
import { MagneticControl } from './MagneticButton';

export function ResumeSection() {
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  return (
    <section
      id="resume"
      className="atelier-grid-light relative bg-[#F4F1EA] px-5 py-24 text-[#111317] sm:px-8 sm:py-32 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header + Real PDF Actions */}
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              05 // CURRICULUM VITAE
            </span>
            <KineticText
              text="INTERACTIVE RESUME"
              accentWord="RESUME"
              className="mt-2 font-display text-[clamp(1.6rem,7vw,4rem)] font-extrabold leading-[0.94] tracking-tight text-[#111317] sm:text-6xl lg:text-7xl"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={PROFILE.resumePdfUrl}
              download="Nimesh_Surve_Resume.pdf"
              data-cursor="RESUME"
              className="inline-flex items-center gap-2 rounded-full bg-[#111317] px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#F4F1EA] shadow-lg transition hover:bg-[#E85D2A] hover:text-[#0B0D10]"
            >
              <FileDown className="h-4 w-4" />
              DOWNLOAD PDF
            </a>

            <button
              type="button"
              onClick={() => setShowPdfPreview((p) => !p)}
              data-cursor="OPEN"
              className="inline-flex items-center gap-2 rounded-full border border-[#111317]/25 bg-white px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#111317] transition hover:border-[#E85D2A]"
            >
              {showPdfPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showPdfPreview ? 'HIDE PDF VIEWER' : 'PREVIEW ORIGINAL PDF'}
            </button>

            <MagneticControl
              cursorLabel="OPEN"
              href={PROFILE.resumePdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#111317]/25 bg-[#E7E2D6] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#111317] transition hover:border-[#E85D2A]"
            >
              OPEN TAB
              <ExternalLink className="h-3.5 w-3.5" />
            </MagneticControl>
          </div>
        </div>

        {/* Optional Embedded Original PDF Viewer */}
        {showPdfPreview && (
          <div className="mb-10 overflow-hidden rounded-3xl border border-[#111317]/15 bg-[#0B0D10] p-3 shadow-2xl">
            <div className="mb-2 flex items-center justify-between px-3 py-1 font-mono text-[11px] text-[#F4F1EA]/80">
              <span>Nimesh_Surve_Resume.pdf</span>
              <a
                href={PROFILE.resumePdfUrl}
                download="Nimesh_Surve_Resume.pdf"
                className="text-[#E85D2A] hover:underline"
              >
                Save Copy ↓
              </a>
            </div>
            <iframe
              title="Nimesh Surve Resume PDF"
              src={PROFILE.resumePdfUrl}
              className="h-[680px] w-full rounded-2xl bg-white"
            />
          </div>
        )}

        {/* Structured Verified Resume Sheet */}
        <div className="rounded-[2rem] border border-[#111317]/15 bg-white p-6 shadow-xl sm:p-10">
          {/* Summary */}
          <div className="border-b border-[#111317]/10 pb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-3xl font-extrabold tracking-tight text-[#111317]">
                {PROFILE.name.toUpperCase()}
              </h3>
              <span className="break-all font-mono text-xs text-[#525866] sm:break-normal">
                {PROFILE.location} · {PROFILE.phone} · {PROFILE.email}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#111317]/80 sm:text-base">
              {PROFILE.resumeSummary}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Education + Experience */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <div className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#E85D2A]">
                  <GraduationCap className="h-4 w-4" />
                  EDUCATION
                </div>
                <div className="space-y-4">
                  {PROFILE.education.map((edu) => (
                    <div
                      key={edu.institution}
                      className="rounded-2xl border border-[#111317]/10 bg-[#F4F1EA]/65 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-sans text-base font-bold text-[#111317]">
                          {edu.institution}
                        </h4>
                        <span className="font-mono text-[11px] font-semibold text-[#2D6A4F]">
                          {edu.metric}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#111317]/80">{edu.degree}</p>
                      <p className="mt-1 font-mono text-[11px] text-[#525866]">
                        {edu.location} · {edu.period}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#E85D2A]">
                  <Briefcase className="h-4 w-4" />
                  EXPERIENCE
                </div>
                {PROFILE.experience.map((exp) => (
                  <div
                    key={exp.role}
                    className="rounded-2xl border border-[#111317]/10 bg-[#F4F1EA]/65 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-sans text-base font-bold text-[#111317]">
                        {exp.role} — {exp.organization}
                      </h4>
                      <span className="font-mono text-xs font-semibold text-[#E85D2A]">
                        {exp.period}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-[#525866]">{exp.location}</p>
                    <ul className="mt-3 space-y-2 text-sm text-[#111317]/80">
                      {exp.highlights.map((h, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-[#E85D2A]">•</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Hackathon Projects & Resume Skills */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-[#111317]/12 bg-[#0B0D10] p-6 text-[#F4F1EA]">
                <div className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#D9A441]">
                  <Award className="h-4 w-4" />
                  RESUME-FEATURED HACKATHON BUILDS
                </div>
                <div className="space-y-4">
                  <div className="border-b border-[#F4F1EA]/12 pb-3">
                    <p className="font-display text-xl font-bold">WriteUp Pro</p>
                    <p className="font-mono text-[11px] text-[#E85D2A]">
                      Hackdevengers 1.0 Hackathon · Aug 2026
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F4F1EA]/75">
                      React, TypeScript, FastAPI, SQLite/PostgreSQL, Docker anti-paste academic
                      workspace with vector canvas &amp; ReportLab A4 exports.
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-xl font-bold">Aegis – Sustainable Enviro</p>
                    <p className="font-mono text-[11px] text-[#D9A441]">
                      Pixxel 2.0 Hackathon (9th Place, Tied) · Aug 2026
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F4F1EA]/75">
                      Three.js WebGL 3D Living City &amp; Earth Pulse twins, Digital Green Passport,
                      Leaflet recycling radar map, and 4-in-1 sustainability game zone.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#111317]/10 bg-[#F4F1EA]/65 p-6">
                <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#E85D2A]">
                  VERIFIED RESUME SKILLS
                </p>

                <div className="mt-4 space-y-4 text-xs">
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#525866]">
                      PROGRAMMING LANGUAGES
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PROFILE.resumeSkills.programming.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-white px-3 py-1 font-mono text-[11px] text-[#111317] ring-1 ring-[#111317]/12"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#525866]">
                      TOOLS &amp; COMPETENCIES
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {[...PROFILE.resumeSkills.tools, ...PROFILE.resumeSkills.competencies].map(
                        (s) => (
                          <span
                            key={s}
                            className="rounded-full bg-white px-3 py-1 font-mono text-[11px] text-[#111317] ring-1 ring-[#111317]/12"
                          >
                            {s}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#525866]">
                      SOFT SKILLS
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PROFILE.resumeSkills.softSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-[#E7E2D6] px-3 py-1 font-mono text-[11px] text-[#111317]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
