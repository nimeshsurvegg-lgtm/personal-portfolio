import crypto from 'node:crypto';
import { Resend } from 'resend';

export const ALLOWED_REASONS = [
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
  'Collaboration',
  'Hackathon or technical discussion',
  'General enquiry',
  'Other',
] as const;

export type ContactReason = (typeof ALLOWED_REASONS)[number];

export interface ContactPayload {
  fullName?: unknown;
  email?: unknown;
  reason?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot field
  source?: unknown;
}

export interface EmailSendParams {
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResponse {
  data: { id: string } | null;
  error: { message: string; name?: string } | null;
}

export type EmailSender = (
  apiKey: string,
  params: EmailSendParams
) => Promise<EmailSendResponse>;

export interface ContactHandlerDeps {
  env?: Record<string, string | undefined>;
  sendEmailImpl?: EmailSender;
  rateStore?: Map<string, number[]>;
  dedupeStore?: Map<string, number>;
}

export interface ContactResult {
  status: number;
  headers?: Record<string, string>;
  body: {
    ok: boolean;
    message?: string;
    error?: string;
    code?: string;
    id?: string;
    ackSent?: boolean;
  };
}

const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

function stripHeaderControls(val: string): string {
  return val.replace(/[\r\n\0]+/g, ' ').trim();
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const defaultRateStore = new Map<string, number[]>();
const defaultDedupeStore = new Map<string, number>();

const defaultResendSender: EmailSender = async (apiKey, params) => {
  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: params.from,
    to: params.to,
    replyTo: params.replyTo,
    subject: params.subject,
    html: params.html,
    text: params.text,
  });
  return {
    data: data ? { id: data.id } : null,
    error: error ? { message: error.message, name: error.name } : null,
  };
};

export async function handleContactRequest(
  payload: ContactPayload,
  clientIp: string,
  deps: ContactHandlerDeps = {}
): Promise<ContactResult> {
  const env = deps.env ?? process.env;
  const sendEmail = deps.sendEmailImpl ?? defaultResendSender;
  const rateStore = deps.rateStore ?? defaultRateStore;
  const dedupeStore = deps.dedupeStore ?? defaultDedupeStore;

  // 1. Honeypot check
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return {
      status: 400,
      body: { ok: false, code: 'SPAM_DETECTED', error: 'Submission rejected.' },
    };
  }

  // 2. Rate limiting (5 requests per 15 minutes per IP)
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = 5;
  const ipKey = clientIp || 'unknown';
  const recent = (rateStore.get(ipKey) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSec) },
      body: {
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Too many enquiries sent recently. Please wait a few minutes or email directly.',
      },
    };
  }

  // 3. Extract & validate fields
  const rawName = typeof payload.fullName === 'string' ? payload.fullName : '';
  const rawEmail = typeof payload.email === 'string' ? payload.email : '';
  const rawReason =
    typeof payload.reason === 'string' && payload.reason.trim().length > 0
      ? payload.reason
      : 'General enquiry';
  const rawSubject = typeof payload.subject === 'string' ? payload.subject : '';
  const rawMessage = typeof payload.message === 'string' ? payload.message : '';
  const rawSource = typeof payload.source === 'string' ? payload.source : 'portfolio-contact';

  // Reject CRLF header-injection attempts explicitly
  if (/[\r\n]/.test(rawEmail) || /[\r\n]/.test(rawName) || /[\r\n]/.test(rawSubject)) {
    return {
      status: 400,
      body: { ok: false, code: 'INVALID_INPUT', error: 'Invalid characters in input fields.' },
    };
  }

  const fullName = stripHeaderControls(rawName);
  const email = stripHeaderControls(rawEmail).toLowerCase();
  const subject = stripHeaderControls(rawSubject);
  const message = rawMessage.replace(/\0/g, '').trim();
  const source = stripHeaderControls(rawSource).slice(0, 80) || 'portfolio-contact';

  if (fullName.length < 2 || fullName.length > 100) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter your full name (2–100 characters).',
      },
    };
  }

  if (!email || email.length > 160 || !EMAIL_RE.test(email)) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please provide a valid email address.',
      },
    };
  }

  if (!ALLOWED_REASONS.includes(rawReason as ContactReason)) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please select a valid reason for contacting.',
      },
    };
  }

  if (subject.length < 2 || subject.length > 140) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter a clear subject (2–140 characters).',
      },
    };
  }

  if (message.length < 10 || message.length > 4000) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter a message between 10 and 4000 characters.',
      },
    };
  }

  // Basic spam link-flood screening
  const urlMatches = message.match(/https?:\/\//gi);
  if (urlMatches && urlMatches.length > 5) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'SPAM_DETECTED',
        error: 'Message flagged by spam filter due to excessive links.',
      },
    };
  }

  // 4. Duplicate submission protection (60s window)
  const fingerprint = crypto
    .createHash('sha256')
    .update(`${ipKey}|${email}|${subject}|${message}`)
    .digest('hex');
  const prevAt = dedupeStore.get(fingerprint);
  if (prevAt && now - prevAt < 60_000) {
    return {
      status: 409,
      body: {
        ok: false,
        code: 'DUPLICATE_SUBMISSION',
        error: 'This message was already submitted moments ago.',
      },
    };
  }

  // 5. Verify server-side Resend credentials exist (never fake delivery)
  const DEFAULT_CONTACT_EMAIL = 'nimeshsurvegg@gmail.com';
  const DEFAULT_CONTACT_FROM = 'Portfolio <onboarding@resend.dev>';

  const resendKey = env.RESEND_API_KEY?.trim();
  const recipientEmail = env.CONTACT_EMAIL?.trim() || DEFAULT_CONTACT_EMAIL;
  const fromEmail = env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_CONTACT_FROM;

  if (!resendKey || !EMAIL_RE.test(recipientEmail)) {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'EMAIL_NOT_CONFIGURED',
        error:
          'Server email delivery is not configured yet (RESEND_API_KEY is required on the server).',
      },
    };
  }

  // Resend domain-free testing mode (@resend.dev) permits delivery only to your verified account email
  const isResendTestingSender = /@resend\.dev\b/i.test(fromEmail);

  recent.push(now);
  rateStore.set(ipKey, recent);

  const isoTime = new Date(now).toISOString();
  const istTime = new Date(now).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const emailSubject = `[PORTFOLIO ENQUIRY] ${rawReason} — ${fullName}`;
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; background: #f9f8f5; color: #111317; border: 1px solid #e5e0d5; border-radius: 12px;">
      <div style="border-bottom: 2px solid #e85d2a; padding-bottom: 12px; margin-bottom: 18px;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #e85d2a; font-weight: 700;">Nimesh Surve Portfolio Enquiry</p>
        <h2 style="margin: 6px 0 0; font-size: 20px; color: #111317;">${escapeHtml(subject)}</h2>
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 18px;">
        <tr><td style="padding: 6px 0; color: #525866; width: 140px;"><strong>Visitor Name:</strong></td><td style="padding: 6px 0;">${escapeHtml(fullName)}</td></tr>
        <tr><td style="padding: 6px 0; color: #525866;"><strong>Visitor Email:</strong></td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(email)}" style="color: #e85d2a;">${escapeHtml(email)}</a></td></tr>
        <tr><td style="padding: 6px 0; color: #525866;"><strong>Category:</strong></td><td style="padding: 6px 0;">${escapeHtml(rawReason)}</td></tr>
        <tr><td style="padding: 6px 0; color: #525866;"><strong>Timestamp:</strong></td><td style="padding: 6px 0;">${escapeHtml(istTime)} IST (${escapeHtml(isoTime)})</td></tr>
        <tr><td style="padding: 6px 0; color: #525866;"><strong>Source:</strong></td><td style="padding: 6px 0;">${escapeHtml(source)}</td></tr>
      </table>
      <div style="background: #ffffff; border: 1px solid #e5e0d5; border-radius: 8px; padding: 16px;">
        <p style="margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #525866;"><strong>Message</strong></p>
        <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; font-size: 14px;">${escapeHtml(message)}</p>
      </div>
    </div>
  `.trim();

  const textBody = [
    `[PORTFOLIO ENQUIRY] ${rawReason} — ${fullName}`,
    `Subject: ${subject}`,
    `Visitor Name: ${fullName}`,
    `Visitor Email: ${email}`,
    `Category: ${rawReason}`,
    `Timestamp: ${istTime} IST (${isoTime})`,
    `Source: ${source}`,
    '',
    'Message:',
    message,
  ].join('\n');

  // 6. Send email via Official Resend Node.js SDK
  try {
    const providerRes = await sendEmail(resendKey, {
      from: fromEmail,
      to: [recipientEmail],
      replyTo: email,
      subject: emailSubject,
      html: htmlBody,
      text: textBody,
    });

    if (providerRes.error || !providerRes.data?.id) {
      if (providerRes.error && !deps.sendEmailImpl) {
        console.error('[contact] Resend rejected delivery:', providerRes.error.name, providerRes.error.message);
      }
      return {
        status: 502,
        body: {
          ok: false,
          code: 'DELIVERY_FAILED',
          error:
            'Your message could not be sent right now. Please try again or contact me directly by email.',
        },
      };
    }

    dedupeStore.set(fingerprint, now);

    // 7. Optional visitor acknowledgement ONLY after primary delivery succeeds
    // Note: Disabled automatically in @resend.dev domain-free testing mode (Resend restricts delivery to your verified account inbox)
    let ackSent = false;
    if (env.SEND_VISITOR_ACK === 'true' && (!isResendTestingSender || email === recipientEmail.toLowerCase())) {
      try {
        const ackRes = await sendEmail(resendKey, {
          from: fromEmail,
          to: [email],
          subject: 'Thank you for contacting Nimesh Surve',
          text: `Hi ${fullName},\n\nThank you for contacting Nimesh. Your message has been received.\n\nSubject: ${subject}\nCategory: ${rawReason}\n\nBest regards,\nNimesh Surve`,
          html: `<p>Hi ${escapeHtml(fullName)},</p><p>Thank you for contacting Nimesh. Your message has been received.</p><p><strong>Subject:</strong> ${escapeHtml(subject)}<br/><strong>Category:</strong> ${escapeHtml(rawReason)}</p><p>Best regards,<br/>Nimesh Surve</p>`,
        });
        ackSent = Boolean(!ackRes.error && ackRes.data?.id);
      } catch {
        ackSent = false;
      }
    }

    return {
      status: 200,
      body: {
        ok: true,
        id: providerRes.data.id,
        ackSent,
        message:
          "Message sent successfully! Thank you for reaching out. I'll get back to you as soon as possible.",
      },
    };
  } catch {
    return {
      status: 502,
      body: {
        ok: false,
        code: 'PROVIDER_UNREACHABLE',
        error:
          'Your message could not be sent right now. Please try again or contact me directly by email.',
      },
    };
  }
}
