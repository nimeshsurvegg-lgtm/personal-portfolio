import { useState } from 'react';
import { ArrowRight, Check, Copy, Github, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ContactFormCard } from './ContactFormCard';
import { KineticText } from './KineticText';

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const copyValue = async (field: 'email' | 'phone', val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      window.location.href = field === 'email' ? `mailto:${val}` : `tel:${val}`;
    }
  };

  return (
    <section
      id="contact"
      className="atelier-grid-light relative bg-[#F4F1EA] px-5 py-24 text-[#111317] sm:px-8 sm:py-32 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Channels */}
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              07 // CONTACT
            </span>
            <KineticText
              text="LET'S BUILD SOMETHING MEANINGFUL."
              accentWord="MEANINGFUL"
              className="mt-2 font-display text-[clamp(1.4rem,4.4vw,2.5rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#111317] lg:text-[clamp(1.5rem,2.2vw,2.05rem)]"
            />

            <p className="mt-5 text-sm leading-relaxed text-[#525866] sm:text-base">
              I&apos;m open to software engineering internships, full-stack development
              opportunities, applied AI collaborations and interesting technical projects.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-[#525866] sm:text-base">
              If you&apos;re working on an interesting idea, looking for a developer to collaborate
              with or would simply like to connect, feel free to reach out.
            </p>

            <div className="mt-8 space-y-3">
              {/* Email */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111317]/12 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B0D10] text-[#E85D2A]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#525866]">
                      EMAIL
                    </p>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="break-all font-mono text-xs font-semibold text-[#111317] hover:underline sm:break-normal sm:text-sm"
                    >
                      {PROFILE.email}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copyValue('email', PROFILE.email)}
                  data-cursor={copiedField === 'email' ? 'COPIED!' : 'COPY'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] transition ${
                    copiedField === 'email'
                      ? 'bg-[#2D6A4F] text-[#F4F1EA]'
                      : 'border border-[#111317]/15 bg-[#F4F1EA] text-[#111317] hover:bg-[#111317] hover:text-[#F4F1EA]'
                  }`}
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="h-3 w-3" />
                      COPIED
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      COPY
                    </>
                  )}
                </button>
              </div>

              {/* Phone */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111317]/12 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B0D10] text-[#D9A441]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#525866]">
                      PHONE
                    </p>
                    <a
                      href={`tel:${PROFILE.phone}`}
                      className="font-mono text-xs font-semibold text-[#111317] hover:underline sm:text-sm"
                    >
                      {PROFILE.phone}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copyValue('phone', PROFILE.phone)}
                  data-cursor={copiedField === 'phone' ? 'COPIED!' : 'COPY'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] transition ${
                    copiedField === 'phone'
                      ? 'bg-[#2D6A4F] text-[#F4F1EA]'
                      : 'border border-[#111317]/15 bg-[#F4F1EA] text-[#111317] hover:bg-[#111317] hover:text-[#F4F1EA]'
                  }`}
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="h-3 w-3" />
                      COPIED
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      COPY
                    </>
                  )}
                </button>
              </div>

              {/* LinkedIn */}
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                className="group flex items-center justify-between rounded-2xl border border-[#111317]/12 bg-white p-4 shadow-sm transition hover:border-[#E85D2A]"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B0D10] text-[#F4F1EA]">
                    <Linkedin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#525866]">
                      LINKEDIN
                    </p>
                    <p className="font-mono text-xs font-semibold text-[#111317] sm:text-sm">
                      {PROFILE.linkedinHandle}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#E85D2A] transition-transform group-hover:translate-x-1" />
              </a>

              {/* GitHub */}
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                className="group flex items-center justify-between rounded-2xl border border-[#111317]/12 bg-white p-4 shadow-sm transition hover:border-[#E85D2A]"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B0D10] text-[#F4F1EA]">
                    <Github className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#525866]">
                      GITHUB
                    </p>
                    <p className="font-mono text-xs font-semibold text-[#111317] sm:text-sm">
                      github.com/{PROFILE.githubUsername}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#E85D2A] transition-transform group-hover:translate-x-1" />
              </a>

              <div className="flex items-center gap-2 px-1 pt-2 font-mono text-xs text-[#525866]">
                <MapPin className="h-4 w-4 text-[#E85D2A]" />
                <span>{PROFILE.location}</span>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <ContactFormCard source="portfolio-contact" />
          </div>
        </div>
      </div>
    </section>
  );
}
