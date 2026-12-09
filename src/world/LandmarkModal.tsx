import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileDown,
  Github,
  Linkedin,
  Mail,
  Wrench,
  X,
} from 'lucide-react';
import { ContactFormCard } from '../components/ContactFormCard';
import { JOURNEY_MILESTONES } from '../data/journey';
import { PROFILE } from '../data/profile';
import { TECH_STACK } from '../data/techStack';
import {
  getProjectForLandmark,
  SKILL_CHALLENGE_QUESTIONS,
  UNIVERSE_WELCOME,
  type WorldLandmark,
} from './voxelData';

export type ProfileLinkChannel = 'linkedin' | 'github';

interface LandmarkModalProps {
  landmark: WorldLandmark;
  onClose: () => void;
  onChallengeComplete?: () => void;
  onProfileLinkVisit?: (channel: ProfileLinkChannel) => void;
}

const SKILL_KINGDOM_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Interactive Technologies',
  'Tools',
] as const;

export function LandmarkModal({ landmark, onClose, onChallengeComplete, onProfileLinkVisit }: LandmarkModalProps) {
  const project =
    landmark.kind === 'project' ? getProjectForLandmark(landmark.projectSlug) : undefined;
  const [skillTab, setSkillTab] = useState<'skills' | 'challenge'>('skills');
  const [selectedSkillCategory, setSelectedSkillCategory] = useState<string>('All');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [challengeSubmitted, setChallengeSubmitted] = useState(false);

  const allCorrect =
    challengeSubmitted &&
    SKILL_CHALLENGE_QUESTIONS.every((q, idx) => answers[idx] === q.answerIndex);

  const filteredSkills =
    selectedSkillCategory === 'All'
      ? TECH_STACK
      : TECH_STACK.filter((s) => s.category === selectedSkillCategory);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={landmark.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/82 p-4 backdrop-blur-md sm:p-6"
    >
      <div className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto overflow-x-hidden rounded-3xl border border-[#F4F1EA]/20 bg-[#14181F] p-5 pr-6 text-[#F4F1EA] shadow-2xl sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F4F1EA]/12 pb-5">
          <div className="min-w-0">
            <span
              style={{ color: landmark.accent }}
              className="font-mono text-[10px] font-semibold tracking-[0.22em]"
            >
              {landmark.kind === 'project' ? 'PROJECT' : landmark.kind.toUpperCase()} APP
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
                    {PROFILE.name.toUpperCase()} · {PROFILE.location.toUpperCase()}
                  </p>
                  <p className="mt-1 font-display text-xl font-bold sm:text-2xl">
                    {UNIVERSE_WELCOME.heading}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#F4F1EA]/80">
                    {UNIVERSE_WELCOME.subheading}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10]/70 p-5">
                <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-[#D9A441]">
                  <Compass className="h-4 w-4 text-[#E85D2A]" />
                  PHONE HOME SCREEN
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-2 text-xs text-[#F4F1EA]/80 sm:grid-cols-2">
                  <li>• Profile: Nimesh’s intro and photo</li>
                  <li>• Project Apps: Six things he has built</li>
                  <li>• Skills: Tools and a small challenge</li>
                  <li>• Timeline + Connect: His story and links</li>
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

              {/* Concise description synced cleanly with homepage (no case study duplication inside world) */}
              <p className="text-sm leading-relaxed text-[#F4F1EA]/88 sm:text-base">
                {project.shortDescription}
              </p>

              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D9A441]">
                  KEY TECHNOLOGIES
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {project.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[#F4F1EA]/15 bg-[#0B0D10] px-3 py-1 font-mono text-xs text-[#F4F1EA]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[#F4F1EA]/12 pt-5">
                <Link
                  to={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B0D10] transition hover:bg-[#D9A441]"
                >
                  EXPLORE CASE STUDY
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#D9A441]/45 bg-[#0B0D10] px-5 py-2.5 font-mono text-xs font-semibold text-[#D9A441] transition hover:border-[#E85D2A]"
                  >
                    LIVE PROJECT
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/25 bg-[#0B0D10] px-5 py-2.5 font-mono text-xs font-semibold text-[#F4F1EA] transition hover:border-[#E85D2A]"
                >
                  <Github className="h-4 w-4" />
                  GITHUB
                </a>
              </div>
            </>
          )}

          {landmark.kind === 'skills' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-mono text-xs text-[#D9A441]">
                  <Wrench className="h-4 w-4 text-[#E85D2A]" />
                  <span>Explore all 5 Skill Kingdom Domains &amp; Challenge</span>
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
                    TECH KINGDOM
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
                    QUIZ CHALLENGE
                  </button>
                </div>
              </div>

              {skillTab === 'skills' ? (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {['All', ...SKILL_KINGDOM_CATEGORIES].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedSkillCategory(cat)}
                        className={`rounded-full border px-3 py-1 font-mono text-[10px] transition ${
                          selectedSkillCategory === cat
                            ? 'border-[#E85D2A] bg-[#E85D2A] font-semibold text-[#0B0D10]'
                            : 'border-[#F4F1EA]/15 bg-[#0B0D10] text-[#F4F1EA]/75 hover:border-[#D9A441]'
                        }`}
                      >
                        {cat.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  <p className="rounded-xl border border-[#38BDF8]/20 bg-[#0B0D10]/70 px-4 py-3 text-xs leading-relaxed text-[#F4F1EA]/75">Open LinkedIn and GitHub here. You can follow or connect on those profiles to finish the task.</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {filteredSkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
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
                </>
              ) : (
                <div className="space-y-4">
                  <p className="font-mono text-xs text-[#F4F1EA]/75">
                    Answer all {SKILL_CHALLENGE_QUESTIONS.length} verified engineering questions to
                    complete the Skill Kingdom Summit Challenge.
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
                        Skill Kingdom Challenge Completed!
                      </span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {landmark.kind === 'journey' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs text-[#D9A441]">
                <Award className="h-4 w-4 text-[#E85D2A]" />
                <span>VERIFIED EDUCATION, FREELANCE &amp; HACKATHON TIMELINE</span>
              </div>
              <div className="space-y-3">
                {JOURNEY_MILESTONES.map((step) => (
                  <div
                    key={step.id}
                    className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E85D2A]">
                        {step.period} · {step.kind}
                      </span>
                      <span className="font-mono text-[10px] text-[#D9A441]">{step.subtitle}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#F4F1EA]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#F4F1EA]/78">
                      {step.description}
                    </p>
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
                  onClick={() => onProfileLinkVisit?.('linkedin')}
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
                  onClick={() => onProfileLinkVisit?.('github')}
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
                <Link
                  to="/"
                  className="flex items-center gap-3 rounded-2xl border border-[#38BDF8]/40 bg-[#0B0D10] p-4 transition hover:border-[#E85D2A]"
                >
                  <ArrowLeft className="h-5 w-5 text-[#38BDF8]" />
                  <div>
                    <p className="font-mono text-[10px] text-[#38BDF8]">PORTFOLIO</p>
                    <p className="font-mono text-xs">Return to Main Portfolio</p>
                  </div>
                </Link>
              </div>

              <div className="flex justify-end">
                <a
                  href={PROFILE.resumePdfUrl}
                  download="Nimesh_Surve_Resume.pdf"
                  className="inline-flex items-center gap-2 font-mono text-xs text-[#D9A441] hover:underline"
                >
                  <FileDown className="h-4 w-4" />
                  Download Resume PDF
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
