import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleContactRequest, type ContactPayload } from '../server/contactHandler.js';

interface VercelReq extends IncomingMessage {
  body?: ContactPayload | string;
}

interface VercelRes extends ServerResponse {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => this;
}

function parseBody(rawBody: ContactPayload | string | undefined): ContactPayload {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      return JSON.parse(rawBody) as ContactPayload;
    } catch {
      return {};
    }
  }
  return rawBody;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).json({});
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : req.socket?.remoteAddress) ||
    'unknown';

  const result = await handleContactRequest(parseBody(req.body), ip);
  if (result.headers) {
    Object.entries(result.headers).forEach(([k, v]) => res.setHeader(k, v));
  }
  res.status(result.status).json(result.body);
}
