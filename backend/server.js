import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import cookieParser from 'cookie-parser';
import { doubleCsrf } from 'csrf-csrf';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { connectDB } from './config/db.js';
import apiRoutes from './routes/index.js';
import webhookRoutes from './routes/webhookRoutes.js';
import notFound from './middleware/notFound.js';
import errorController from './middleware/errorController.js';
import { apiLimiter } from './middleware/limiters.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

/* ---------------- security ---------------- */

app.set('trust proxy', 1); // needed for rate limiting behind proxies

app.use(helmet());

// In dev, accept any localhost/127.0.0.1 port (Vite may pick 5174 etc.).
// In production, only the configured FRONTEND_URL is allowed.
const corsOrigin =
  process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL
    : [
        process.env.FRONTEND_URL || 'http://localhost:5173',
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
      ];

app.use(
  cors({
    origin: corsOrigin,
    credentials: true, // required for httpOnly auth cookies
  }),
);
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(cookieParser());

/* ---------------- CSRF (double-submit cookie) ---------------- */

const isProd = process.env.NODE_ENV === 'production';

// refuse to boot with missing/weak secrets in production — a fallback
// secret would make CSRF tokens forgeable and JWTs unverifiable-safe
const requiredSecrets = ['JWT_SECRET', 'CSRF_SECRET'];
if (isProd) {
  const missing = requiredSecrets.filter((k) => !process.env[k]);
  if (!process.env.FRONTEND_URL) missing.push('FRONTEND_URL');
  if (missing.length) {
    console.error(`FATAL: missing required env vars in production: ${missing.join(', ')}`);
    process.exit(1);
  }
}

const {
  generateCsrfToken,
  doubleCsrfProtection,
} = doubleCsrf({
  getSecret: () => {
    const secret = process.env.CSRF_SECRET;
    if (!secret) {
      if (isProd) throw new Error('CSRF_SECRET is required in production');
      return 'dev-only-csrf-secret';
    }
    return secret;
  },
  // no server-side sessions — the client IP identifies the CSRF session
  getSessionIdentifier: (req) => req.ip,
  cookieName: 'XSRF-TOKEN',
  cookieOptions: {
    httpOnly: false, // frontend must read it to send the header back
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  },
  size: 32,
  ignoredMethods: ['GET', 'HEAD', 'OPTIONS'],
  getTokenFromRequest: (req) => req.headers['x-csrf-token'],
});

// issues/validates the CSRF cookie on every request and exposes the
// current token via res.locals.csrfToken (used by /auth/csrf-token)
app.use((req, res, next) => {
  res.locals.csrfToken = generateCsrfToken(req, res);
  next();
});

/* ---------------- body parsing ---------------- */

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/* ---------------- data sanitization ---------------- */

app.use(mongoSanitize()); // strips $ and . from inputs → NoSQL injection
// XSS: no input-escaping middleware — React escapes all rendered output,
// and escaping on write corrupts legitimate text ("&" → "&amp;")
app.use(hpp()); // prevents HTTP parameter pollution

/* ---------------- static files ---------------- */

// Product images are embedded by the storefront on a different origin
// (e.g. :5174 → :5000), so they need Cross-Origin-Resource-Policy: cross-origin.
// helmet's default same-origin policy would block them in the browser.
app.use(
  '/products',
  express.static(path.join(__dirname, 'public', 'products'), {
    setHeaders: (res) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  }),
);

// user-uploaded files (profile avatars)
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'public', 'uploads'), {
    setHeaders: (res) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  }),
);

/* ---------------- routes ---------------- */

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'Furniro API is running' });
});

// payment webhooks — server-to-server, must bypass CSRF double-submit
app.use('/api/v1/payments', apiLimiter, webhookRoutes);

app.use('/api/v1', apiLimiter, doubleCsrfProtection, apiRoutes);

/* ---------------- errors ---------------- */

app.all('*', notFound);
app.use(errorController);

/* ---------------- start ---------------- */

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Furniro API ready on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
