import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRes extends ServerResponse {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => this;
}

export default function handler(req: IncomingMessage, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || 'Portfolio <onboarding@resend.dev>';
  const emailConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const testingMode = /@resend\.dev\b/i.test(fromEmail);

  res.status(200).json({
    ok: true,
    provider: 'resend',
    emailConfigured,
    mode: testingMode ? 'domain-free-testing' : 'custom-domain',
  });
}
