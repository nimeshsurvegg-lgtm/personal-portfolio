import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleContactRequest } from './contactHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const app = express();
const PORT = Number(process.env.PORT || 3001);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:4173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.set('trust proxy', 1);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, true);
      } else {
        cb(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);

app.use(express.json({ limit: '24kb' }));

app.get('/api/health', (_req, res) => {
  const configured = Boolean(
    process.env.RESEND_API_KEY?.trim() &&
      process.env.CONTACT_EMAIL?.trim() &&
      process.env.CONTACT_FROM_EMAIL?.trim()
  );
  res.json({ ok: true, emailConfigured: configured });
});

app.post('/api/contact', async (req, res) => {
  const clientIp =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
      : req.ip) || 'unknown';

  const result = await handleContactRequest(req.body ?? {}, clientIp);
  if (result.headers) {
    Object.entries(result.headers).forEach(([k, v]) => res.setHeader(k, v));
  }
  res.status(result.status).json(result.body);
});

// Handle oversized JSON payloads cleanly
app.use(
  (
    err: { type?: string; message?: string },
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (err?.type === 'entity.too.large') {
      res.status(413).json({ ok: false, error: 'Request payload too large.' });
      return;
    }
    if (err?.message === 'Not allowed by CORS') {
      res.status(403).json({ ok: false, error: 'Origin not permitted.' });
      return;
    }
    next(err);
  }
);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Portfolio backend server listening on http://127.0.0.1:${PORT}`);
});
