import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Mail, Send, ShieldCheck } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { MagneticControl } from './MagneticButton';

export const CONTACT_REASONS = [
  'Internship opportunity',
  'Job opportunity',
  'Freelance project',
  'Project collaboration',
  'Educational / research code usage',
  'Commercial licensing request',
  'Permission / reproduction request',
  'Attribution request',
  'Copyright / IP concern',
  'Privacy concern',
  'Hackathon or technical discussion',
  'General enquiry',
  'Other',
] as const;

interface ContactFormCardProps {
  source?: string;
  compact?: boolean;
  defaultReason?: string;
}

export function ContactFormCard({
  source = 'portfolio-contact',
  compact = false,
  defaultReason,
}: ContactFormCardProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState<string>(() => {
    if (defaultReason && (CONTACT_REASONS as readonly string[]).includes(defaultReason)) {
      return defaultReason;
    }
    return CONTACT_REASONS[0];
  });
  const [subject, setSubject] = useState('');

  useEffect(() => {
    if (defaultReason && (CONTACT_REASONS as readonly string[]).includes(defaultReason)) {
      setReason(defaultReason);
    }
  }, [defaultReason]);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    text?: string;
    showDirectMailto?: boolean;
  }>({ type: 'idle' });

  const buildMailtoHref = () => {
    const mailSubj = encodeURIComponent(
      `[PORTFOLIO ENQUIRY] ${reason} — ${fullName.trim() || 'Visitor'}${
        subject.trim() ? `: ${subject.trim()}` : ''
      }`
    );
    const mailBody = encodeURIComponent(
      `Hi Nimesh,\n\nCategory: ${reason}\nSubject: ${subject.trim()}\n\n${message.trim()}\n\n—\nFrom: ${fullName.trim()} (${email.trim()})`
    );
    return `mailto:${PROFILE.email}?subject=${mailSubj}&body=${mailBody}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setStatus({ type: 'error', text: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (trimmedSubject.length < 2) {
      setStatus({ type: 'error', text: 'Please enter a subject for your message.' });
      return;
    }
    if (trimmedMessage.length < 10) {
      setStatus({ type: 'error', text: 'Please write a message of at least 10 characters.' });
      return;
    }

    setSubmitting(true);
    setStatus({ type: 'idle' });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          reason,
          subject: trimmedSubject,
          message: trimmedMessage,
          website,
          source,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.ok) {
        const isConfigOrNetwork = res.status === 503 || res.status === 502 || res.status >= 500;
        const fallbackMsg =
          'Your message could not be sent right now. Please try again or contact me directly by email.';
        setStatus({
          type: 'error',
          text:
            res.status === 400 || res.status === 409 || res.status === 429
              ? data.error || fallbackMsg
              : fallbackMsg,
          showDirectMailto: isConfigOrNetwork,
        });
        return;
      }

      setStatus({
        type: 'success',
        text:
          data.message ||
          "Message sent successfully! Thank you for reaching out. I'll get back to you as soon as possible.",
      });
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setWebsite('');
    } catch {
      setStatus({
        type: 'error',
        text: 'Your message could not be sent right now. Please try again or contact me directly by email.',
        showDirectMailto: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`rounded-3xl border border-[#111317]/15 bg-white text-[#111317] shadow-xl ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-9'
      }`}
    >
      <div className="mb-5 flex items-center justify-between border-b border-[#111317]/10 pb-4">
        <h3 className="font-display text-2xl font-bold tracking-tight text-[#111317] sm:text-3xl">
          SEND A MESSAGE
        </h3>
        <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#E85D2A]">
          SERVER EMAIL DELIVERY
        </span>
      </div>

      {/* Honeypot anti-bot field (hidden from users) */}
      <div className="pointer-events-none absolute -left-[9999px] opacity-0" aria-hidden="true">
        <label htmlFor={`website-${source}`}>Website</label>
        <input
          id={`website-${source}`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`contact-name-${source}`}
            className="block font-mono text-[10px] font-semibold tracking-[0.18em] text-[#111317]"
          >
            FULL NAME *
          </label>
          <input
            id={`contact-name-${source}`}
            type="text"
            required
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Rahul Sharma"
            className="mt-1.5 w-full rounded-xl border border-[#111317]/15 bg-[#F4F1EA]/55 px-4 py-3 text-sm text-[#111317] placeholder:text-[#525866]/60 focus:border-[#E85D2A] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`contact-email-${source}`}
            className="block font-mono text-[10px] font-semibold tracking-[0.18em] text-[#111317]"
          >
            EMAIL ADDRESS *
          </label>
          <input
            id={`contact-email-${source}`}
            type="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rahul@example.com"
            className="mt-1.5 w-full rounded-xl border border-[#111317]/15 bg-[#F4F1EA]/55 px-4 py-3 text-sm text-[#111317] placeholder:text-[#525866]/60 focus:border-[#E85D2A] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`contact-reason-${source}`}
            className="block font-mono text-[10px] font-semibold tracking-[0.18em] text-[#111317]"
          >
            PURPOSE / REASON FOR CONTACTING *
          </label>
          <select
            id={`contact-reason-${source}`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#111317]/15 bg-[#F4F1EA]/55 px-4 py-3 text-sm text-[#111317] focus:border-[#E85D2A] focus:outline-none"
          >
            {CONTACT_REASONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`contact-subject-${source}`}
            className="block font-mono text-[10px] font-semibold tracking-[0.18em] text-[#111317]"
          >
            SUBJECT *
          </label>
          <input
            id={`contact-subject-${source}`}
            type="text"
            required
            maxLength={140}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Internship / Collaboration / Query"
            className="mt-1.5 w-full rounded-xl border border-[#111317]/15 bg-[#F4F1EA]/55 px-4 py-3 text-sm text-[#111317] placeholder:text-[#525866]/60 focus:border-[#E85D2A] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor={`contact-message-${source}`}
          className="block font-mono text-[10px] font-semibold tracking-[0.18em] text-[#111317]"
        >
          MESSAGE *
        </label>
        <textarea
          id={`contact-message-${source}`}
          required
          rows={compact ? 4 : 5}
          maxLength={4000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share details about the role, project, or collaboration..."
          className="mt-1.5 w-full resize-y rounded-xl border border-[#111317]/15 bg-[#F4F1EA]/55 px-4 py-3 text-sm text-[#111317] placeholder:text-[#525866]/60 focus:border-[#E85D2A] focus:outline-none"
        />
      </div>

      {status.text && (
        <div
          role="status"
          className={`mt-4 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
            status.type === 'error'
              ? 'border-[#E85D2A]/45 bg-[#E85D2A]/10 text-[#9B2C12]'
              : 'border-[#2D6A4F]/35 bg-[#2D6A4F]/10 text-[#1E4B37]'
          }`}
        >
          <p className="font-medium">{status.text}</p>
          {status.showDirectMailto && (
            <a
              href={buildMailtoHref()}
              className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#111317] underline decoration-[#E85D2A] underline-offset-4 hover:text-[#E85D2A]"
            >
              <Mail className="h-3.5 w-3.5" />
              Open pre-filled email to {PROFILE.email}
            </a>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <MagneticControl
          type="submit"
          cursorLabel="CONTACT"
          className={`inline-flex items-center gap-2.5 rounded-full bg-[#111317] px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#F4F1EA] shadow-lg transition hover:bg-[#E85D2A] hover:text-[#0B0D10] ${
            submitting ? 'pointer-events-none opacity-75' : ''
          }`}
        >
          {submitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              SENDING...
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              SEND MESSAGE
            </>
          )}
        </MagneticControl>

        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#525866]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#2D6A4F]" />
          Sent securely via server API
        </span>
      </div>

      <p className="mt-4 border-t border-[#111317]/10 pt-3 text-[11px] leading-relaxed text-[#525866]">
        Privacy notice: Your name, email address, and message are delivered via our server API
        (Resend) solely to respond to Nimesh Surve enquiries—never sold or added to marketing lists.
        See{' '}
        <Link to="/privacy" className="font-medium text-[#111317] underline decoration-[#E85D2A]">
          Privacy Policy
        </Link>{' '}
        &amp;{' '}
        <Link
          to="/permissions"
          className="font-medium text-[#111317] underline decoration-[#E85D2A]"
        >
          Permissions
        </Link>
        .
      </p>
    </form>
  );
}
