import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleContactRequest, type ContactPayload } from '../server/contactHandler.js';

interface VercelReq extends IncomingMessage {
  body?: ContactPayload;
}

interface VercelRes extends ServerResponse {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => this;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : req.socket?.remoteAddress) ||
    'unknown';

  const result = await handleContactRequest(req.body ?? {}, ip);
  if (result.headers) {
    Object.entries(result.headers).forEach(([k, v]) => res.setHeader(k, v));
  }
  res.status(result.status).json(result.body);
}
