import { useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileDown,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { ContactFormCard } from '../components/ContactFormCard';
import { PROFILE } from '../data/profile';
import { TECH_STACK } from '../data/techStack';
import {
  CAREER_AMBITIONS,
  getProjectForLandmark,
  SKILL_CHALLENGE_QUESTIONS,
  type WorldLandmark,
} from './voxelData';

interface LandmarkModalProps {
  landmark: WorldLandmark;
  onClose: () => void;
  onChallengeComplete?: () => void;
}

export function LandmarkModal({ landmark, onClose, onChallengeComplete }: LandmarkModalProps) {
  const project = landmark.kind === 'project' ? getProjectForLandmark(landmark.projectSlug) : undefined;
  const [skillTab, setSkillTab] = useState<'skills' | 'challenge'>('skills');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [challengeSubmitted, setChallengeSubmitted] = useState(false);

  const allCorrect =
    challengeSubmitted &&
    SKILL_CHALLENGE_QUESTIONS.every((q, idx) => answers[idx] === q.answerIndex);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={landmark.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/80 p-4 backdrop-blur-md sm:p-6"
    >
      <div className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto overflow-x-hidden rounded-3xl border border-[#F4F1EA]/20 bg-[#14181F] p-5 pr-6 text-[#F4F1EA] shadow-2xl sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F4F1EA]/12 pb-5">
          <div className="min-w-0">
            <span
              style={{ color: landmark.accent }}
              className="font-mono text-[10px] font-semibold tracking-[0.22em]"
            >
              {landmark.district.toUpperCase()} DISTRICT
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-4xl">
              {landmark.title}
            </h2>
            <p className="mt-1 font-serif text-base italic text-[#D9A441] sm:text-lg">
              {landmark.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] text-[#F4F1EA] transition hover:border-[#E85D2A] hover:text-[#E85D2A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body by Landmark Kind */}
        <div className="mt-6 space-y-6">
          {landmark.kind === 'spawn' && (
            <>
              <div className="flex flex-col items-center gap-6 rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-5 sm:flex-row">
                <img
                  src={PROFILE.portraitUrl}
                  alt={PROFILE.name}
                  className="h-32 w-28 shrink-0 rounded-2xl border border-[#D9A441]/40 object-cover object-top"
                />
                <div>
                  <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#E85D2A]">
                    NIMESH SURVE
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold">Welcome to my digital world.</p>
                  <p className="mt-1 font-mono text-xs text-[#D9A441]">
                    Computer Engineering Student | Developer | AI Enthusiast
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#F4F1EA]/80">
                    {PROFILE.resumeSummary}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10]/70 p-5">
                <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-[#D9A441]">
                  <Compass className="h-4 w-4 text-[#E85D2A]" />
                  EXPLORATION GUIDE
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-2 text-xs text-[#F4F1EA]/80 sm:grid-cols-2">
                  <li>• North: Project City &amp; Contact Beacon</li>
                  <li>• East: The Skill Forge &amp; Career Portal</li>
                  <li>• South-West: Academic Campus (XIE &amp; Colleges)</li>
                  <li>• South: Achievement Hall &amp; Trophies</li>
                </ul>
              </div>
            </>
          )}

          {landmark.kind === 'project' && project && (
            <>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded-full bg-[#E85D2A]/20 px-3 py-1 text-[#E85D2A]">
                  {project.status}
                </span>
                <span className="rounded-full bg-[#0B0D10] px-3 py-1 text-[#D9A441]">
                  {project.year}
                </span>
                {project.badge && (
                  <span className="rounded-full border border-[#D9A441]/35 px-3 py-1 text-[#D9A441]">
                    {project.badge}
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[#F4F1EA]/85 sm:text-base">
                {project.shortDescription}
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E85D2A]">
                    PROBLEM IT SOLVES
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/80">{project.problem}</p>
                </div>
                <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D9A441]">
                    MY CONTRIBUTION
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/80">
                    {project.verifiedScope}
                  </p>
                </div>
              </div>

              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D9A441]">
                  MAIN FEATURES
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#F4F1EA]/85 sm:text-sm">
                  {project.features.map((feat, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[#E85D2A]">•</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D9A441]">
                  TECHNOLOGY STACK
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[#F4F1EA]/15 bg-[#0B0D10] px-3 py-1 font-mono text-xs"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[#F4F1EA]/12 pt-5">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F4F1EA] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B0D10] transition hover:bg-[#E85D2A]"
                >
                  <Github className="h-4 w-4" />
                  GITHUB REPOSITORY
                </a>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B0D10] transition hover:bg-[#D9A441]"
                  >
                    LIVE WEBSITE
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </>
          )}

          {landmark.kind === 'skills' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-mono text-xs text-[#D9A441]">
                  <Wrench className="h-4 w-4 text-[#E85D2A]" />
                  <span>Verified Resume Skills &amp; Summit Challenge</span>
                </div>
                <div className="flex gap-1.5 rounded-full border border-[#F4F1EA]/15 bg-[#0B0D10] p-1 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setSkillTab('skills')}
                    className={`rounded-full px-3 py-1 transition ${
                      skillTab === 'skills'
                        ? 'bg-[#D9A441] font-semibold text-[#0B0D10]'
                        : 'text-[#F4F1EA]/75 hover:text-[#F4F1EA]'
                    }`}
                  >
                    TECH TERMINALS
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkillTab('challenge')}
                    className={`rounded-full px-3 py-1 transition ${
                      skillTab === 'challenge'
                        ? 'bg-[#E85D2A] font-semibold text-[#0B0D10]'
                        : 'text-[#F4F1EA]/75 hover:text-[#F4F1EA]'
                    }`}
                  >
                    SKILL CHALLENGE
                  </button>
                </div>
              </div>

              {skillTab === 'skills' ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TECH_STACK.map((skill) => (
                    <div
                      key={skill.id}
                      className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-lg font-bold text-[#F4F1EA]">
                          {skill.name}
                        </span>
                        <span className="font-mono text-[9px] text-[#E85D2A]">
                          {skill.category.toUpperCase()}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#F4F1EA]/75">{skill.role}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {skill.usedIn.map((u) => (
                          <span
                            key={u.label}
                            className="rounded bg-[#14181F] px-2 py-0.5 font-mono text-[10px] text-[#D9A441]"
                          >
                            {u.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="font-mono text-xs text-[#F4F1EA]/75">
                    Answer all {SKILL_CHALLENGE_QUESTIONS.length} verified engineering questions to
                    complete the Skill Mountains Challenge.
                  </p>
                  {SKILL_CHALLENGE_QUESTIONS.map((item, qIdx) => {
                    const selected = answers[qIdx];
                    const isRight = selected === item.answerIndex;
                    return (
                      <div
                        key={qIdx}
                        className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4"
                      >
                        <p className="font-display text-sm font-bold text-[#F4F1EA]">
                          {qIdx + 1}. {item.question}
                        </p>
                        <div className="mt-3 grid grid-cols-1 gap-2">
                          {item.options.map((opt, optIdx) => {
                            const active = selected === optIdx;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                                  setChallengeSubmitted(false);
                                }}
                                className={`rounded-xl border px-3 py-2 text-left font-mono text-xs transition ${
                                  active
                                    ? 'border-[#E85D2A] bg-[#E85D2A]/20 text-[#F4F1EA]'
                                    : 'border-[#F4F1EA]/15 bg-[#14181F] text-[#F4F1EA]/80 hover:border-[#D9A441]/50'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {challengeSubmitted && (
                          <p
                            className={`mt-2.5 font-mono text-[11px] ${
                              isRight ? 'text-[#6ee7b7]' : 'text-[#fca5a5]'
                            }`}
                          >
                            {isRight ? 'Correct: ' : 'Tip: '}
                            {item.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setChallengeSubmitted(true);
                        if (
                          SKILL_CHALLENGE_QUESTIONS.every((q, idx) => answers[idx] === q.answerIndex)
                        ) {
                          onChallengeComplete?.();
                        }
                      }}
                      className="rounded-full bg-[#E85D2A] px-5 py-2 font-mono text-xs font-semibold text-[#0B0D10] transition hover:bg-[#D9A441]"
                    >
                      VERIFY ANSWERS
                    </button>
                    {allCorrect && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#6ee7b7]">
                        <CheckCircle2 className="h-4 w-4" />
                        Skill Challenge Completed!
                      </span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {landmark.kind === 'campus' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs text-[#D9A441]">
                <GraduationCap className="h-4 w-4 text-[#E85D2A]" />
                <span>VERIFIED ACADEMIC JOURNEY</span>
              </div>
              {PROFILE.education.map((edu) => (
                <div
                  key={edu.institution}
                  className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-[#F4F1EA]">
                      {edu.institution}
                    </h3>
                    <span className="rounded-full bg-[#2D6A4F]/25 px-3 py-1 font-mono text-xs font-semibold text-[#6ee7b7]">
                      {edu.metric}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#E85D2A]">{edu.degree}</p>
                  <p className="mt-1 font-mono text-xs text-[#F4F1EA]/65">
                    {edu.location} · {edu.period}
                  </p>
                </div>
              ))}
            </div>
          )}

          {landmark.kind === 'achievements' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs text-[#D9A441]">
                <Award className="h-4 w-4 text-[#E85D2A]" />
                <span>VERIFIED HACKATHONS &amp; DELIVERY MILESTONES</span>
              </div>
              <div className="rounded-2xl border border-[#D9A441]/35 bg-[#0B0D10] p-5">
                <p className="font-mono text-[10px] text-[#D9A441]">AUGUST 2026 · PIXXEL 2.0 HACKATHON</p>
                <h3 className="mt-1 font-display text-2xl font-bold">
                  Aegis – Sustainable Enviro · 9th Place (Tied)
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/80">
                  Built a Three.js WebGL 3D Living City &amp; Earth Pulse environmental twin with a
                  Digital Green Passport, Leaflet Recycling Discovery Map, and 4-in-1 game zone.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E85D2A]/35 bg-[#0B0D10] p-5">
                <p className="font-mono text-[10px] text-[#E85D2A]">AUGUST 2026 · HACKDEVENGERS 1.0</p>
                <h3 className="mt-1 font-display text-2xl font-bold">
                  WriteUp Pro – Smart Academic Workspace
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/80">
                  Engineered a full-stack React, TypeScript, and FastAPI anti-paste academic editor
                  with keystroke-burst telemetry, vector canvas, and ReportLab A4 PDF exports.
                </p>
              </div>
              <div className="rounded-2xl border border-[#F4F1EA]/15 bg-[#0B0D10] p-5">
                <p className="font-mono text-[10px] text-[#6ee7b7]">2023 · FREELANCE WEB DEVELOPER</p>
                <h3 className="mt-1 font-display text-2xl font-bold">
                  3 Responsive WordPress Business Websites Delivered
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/80">
                  Delivered production business websites for local Mumbai clients including Samartha
                  Enterprises and Siddhi Computer System (siddhicomputersystem.com).
                </p>
              </div>
            </div>
          )}

          {landmark.kind === 'career' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs text-[#38bdf8]">
                <Sparkles className="h-4 w-4" />
                <span>{CAREER_AMBITIONS.headline.toUpperCase()}</span>
              </div>
              <p className="rounded-xl border border-[#38bdf8]/25 bg-[#0B0D10] px-4 py-3 font-mono text-xs text-[#F4F1EA]/80">
                {CAREER_AMBITIONS.disclaimer}
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {CAREER_AMBITIONS.interests.map((interest) => (
                  <div
                    key={interest}
                    className="flex items-center gap-2.5 rounded-xl border border-[#F4F1EA]/12 bg-[#0B0D10] px-4 py-3 text-sm"
                  >
                    <Briefcase className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                    <span>{interest}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {landmark.kind === 'contact' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center gap-3 rounded-2xl border border-[#F4F1EA]/15 bg-[#0B0D10] p-4 transition hover:border-[#E85D2A]"
                >
                  <Mail className="h-5 w-5 text-[#E85D2A]" />
                  <div>
                    <p className="font-mono text-[10px] text-[#F4F1EA]/60">EMAIL</p>
                    <p className="font-mono text-xs">{PROFILE.email}</p>
                  </div>
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-[#F4F1EA]/15 bg-[#0B0D10] p-4 transition hover:border-[#E85D2A]"
                >
                  <Linkedin className="h-5 w-5 text-[#D9A441]" />
                  <div>
                    <p className="font-mono text-[10px] text-[#F4F1EA]/60">LINKEDIN</p>
                    <p className="font-mono text-xs">{PROFILE.linkedinHandle}</p>
                  </div>
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-[#F4F1EA]/15 bg-[#0B0D10] p-4 transition hover:border-[#E85D2A]"
                >
                  <Github className="h-5 w-5 text-[#F4F1EA]" />
                  <div>
                    <p className="font-mono text-[10px] text-[#F4F1EA]/60">GITHUB</p>
                    <p className="font-mono text-xs">github.com/{PROFILE.githubUsername}</p>
                  </div>
                </a>
                <a
                  href={PROFILE.resumePdfUrl}
                  download="Nimesh_Surve_Resume.pdf"
                  className="flex items-center gap-3 rounded-2xl border border-[#D9A441]/35 bg-[#0B0D10] p-4 transition hover:border-[#E85D2A]"
                >
                  <FileDown className="h-5 w-5 text-[#D9A441]" />
                  <div>
                    <p className="font-mono text-[10px] text-[#D9A441]">RESUME</p>
                    <p className="font-mono text-xs">Download PDF</p>
                  </div>
                </a>
              </div>

              <ContactFormCard source="voxel-world-contact-portal" compact />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
