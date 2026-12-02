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

const CSP_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "frame-src 'self'",
  "object-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
].join('; ');

const defaultOrigins = [
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
].join(',');

const allowedOrigins = (process.env.ALLOWED_ORIGINS || defaultOrigins)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers across all HTTP responses
app.use((_req, res, next) => {
  res.setHeader('Content-Security-Policy', CSP_POLICY);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Explicitly block dotfiles, env files, or source/config files
app.use((req, res, next) => {
  const reqPath = req.path || '';
  if (
    /\/\.[^/]+/i.test(reqPath) ||
    /^\/(package(-lock)?\.json|tsconfig.*\.json|vercel\.json|server\/)/i.test(reqPath)
  ) {
    res.status(404).json({ ok: false, error: 'Not found.' });
    return;
  }
  next();
});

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
  res.setHeader('Cache-Control', 'no-store');
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || 'Portfolio <onboarding@resend.dev>';
  const configured = Boolean(process.env.RESEND_API_KEY?.trim());
  const testingMode = /@resend\.dev\b/i.test(fromEmail);
  res.json({
    ok: true,
    provider: 'resend',
    emailConfigured: configured,
    mode: testingMode ? 'domain-free-testing' : 'custom-domain',
  });
});

app.post('/api/contact', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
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

// Handle oversized JSON payloads and CORS cleanly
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
  app.use(express.static(distDir, { dotfiles: 'deny' }));
  app.use((req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile('index.html', { root: distDir });
  });
}

app.listen(PORT, () => {
  console.log(`Portfolio backend server listening on http://127.0.0.1:${PORT}`);
});
