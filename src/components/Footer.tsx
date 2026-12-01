import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUp, FileDown, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { InteractiveWordmark } from './InteractiveWordmark';
import { MagneticControl } from './MagneticButton';

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const jumpTo = (id: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="atelier-grid relative overflow-hidden rounded-t-[2.25rem] bg-[#0B0D10] px-5 pb-10 pt-16 text-[#F4F1EA] sm:px-8 sm:pt-20 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Interactive Wordmark Band */}
        <div className="border-b border-[#F4F1EA]/12 pb-12">
          <p className="mb-4 font-mono text-[11px] tracking-[0.22em] text-[#D9A441]">
            NIMESH SURVE · B.TECH COMPUTER ENGINEERING · {PROFILE.location.toUpperCase()}
          </p>
          <InteractiveWordmark text="NIMESH SURVE" />
        </div>

        {/* Multi-column Grid */}
        <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="max-w-sm text-sm leading-relaxed text-[#F4F1EA]/70">
              Second-year Computer Engineering student at Xavier Institute of Engineering, Mumbai.
              Building full-stack products, AI-assisted platforms, and interactive 3D web software.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                data-cursor="OPEN"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#14181F] text-[#F4F1EA] transition hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0D10]"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                data-cursor="OPEN"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#14181F] text-[#F4F1EA] transition hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0D10]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                aria-label="Email Nimesh Surve"
                data-cursor="CONTACT"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#14181F] text-[#F4F1EA] transition hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0D10]"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={PROFILE.resumePdfUrl}
                download="Nimesh_Surve_Resume.pdf"
                aria-label="Download Resume PDF"
                data-cursor="RESUME"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#14181F] text-[#D9A441] transition hover:border-[#D9A441] hover:bg-[#D9A441] hover:text-[#0B0D10]"
              >
                <FileDown className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-4">
            <span className="inline-block rounded-full border border-[#F4F1EA]/15 bg-[#14181F] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D9A441]">
              NAVIGATION
            </span>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 font-mono text-xs text-[#F4F1EA]/75">
              {[
                ['home', 'Hero'],
                ['about', 'About'],
                ['work', 'Projects'],
                ['stack', 'Skills'],
                ['journey', 'Journey'],
                ['resume', 'Resume'],
                ['beyond', 'Beyond'],
                ['contact', 'Contact'],
              ].map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(id)}
                    data-cursor="OPEN"
                    className="transition hover:text-[#E85D2A]"
                  >
                    {label}
                  </button>
                </li>
              ))}
              <li>
                <Link
                  to="/world"
                  data-cursor="EXPLORE"
                  className="text-[#D9A441] transition hover:text-[#E85D2A]"
                >
                  3D Voxel World →
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <span className="inline-block rounded-full border border-[#F4F1EA]/15 bg-[#14181F] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D9A441]">
              VERIFIED CHANNELS
            </span>
            <div className="mt-4 space-y-2.5 font-mono text-[11px] text-[#F4F1EA]/80 lg:text-xs">
              <p className="break-all sm:break-normal">
                <a href={`mailto:${PROFILE.email}`} className="hover:text-[#E85D2A]">
                  {PROFILE.email}
                </a>
              </p>
              <p>{PROFILE.phone}</p>
              <p className="whitespace-nowrap">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#E85D2A]"
                >
                  {PROFILE.linkedinHandle}
                </a>
              </p>
              <p className="whitespace-nowrap">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#E85D2A]"
                >
                  github.com/{PROFILE.githubUsername}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Legal Navigation & Copyright Attribution */}
        <div className="flex flex-col gap-4 border-t border-[#F4F1EA]/12 pt-8">
          <nav
            aria-label="Legal policies"
            className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] text-[#F4F1EA]/75"
          >
            <Link to="/privacy" className="transition hover:text-[#E85D2A]">
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-[#F4F1EA]/25">
              |
            </span>
            <Link to="/terms" className="transition hover:text-[#E85D2A]">
              Terms of Use
            </Link>
            <span aria-hidden="true" className="text-[#F4F1EA]/25">
              |
            </span>
            <Link to="/copyright" className="transition hover:text-[#E85D2A]">
              Copyright
            </Link>
            <span aria-hidden="true" className="text-[#F4F1EA]/25">
              |
            </span>
            <Link to="/disclaimer" className="transition hover:text-[#E85D2A]">
              Disclaimer
            </Link>
            <span aria-hidden="true" className="text-[#F4F1EA]/25">
              |
            </span>
            <Link to="/permissions" className="text-[#D9A441] transition hover:text-[#E85D2A]">
              Permissions
            </Link>
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#F4F1EA]/60">
              © {new Date().getFullYear()} Nimesh Surve. All rights reserved. · Personal Student Developer Portfolio
            </p>

            <MagneticControl
              cursorLabel="OPEN"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/25 bg-[#14181F] px-5 py-2.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#F4F1EA] transition hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0D10]"
            >
              BACK TO TOP
              <ArrowUp className="h-3.5 w-3.5" />
            </MagneticControl>
          </div>
        </div>
      </div>
    </footer>
  );
}
