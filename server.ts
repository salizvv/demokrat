import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import {
  ALLOWED_LEAD_STATUSES,
  createInitialLeads,
  formatSlotLabel,
  inferDoctorForService,
  LeadStatus,
  PatientLead,
} from './src/shared/leads.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Ephemeral in-memory fallback signing key if SESSION_SECRET is not provided
const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

interface ClaimedAdminCredential {
  login: string;
  salt: string;
  hashHex: string;
}

interface SessionPayload {
  sub: string;
  jti: string;
  exp: number;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

let claimedAdmin: ClaimedAdminCredential | null = null;
const revokedTokenIds = new Set<string>();
const loginAttempts = new Map<string, RateLimitBucket>();

// Server-side leads store (never exposed publicly)
const leadsStore: PatientLead[] = createInitialLeads();

function getEnvCredentials(): { login: string; password: string } | null {
  const login = (process.env.ADMIN_LOGIN ?? '').trim();
  const password = (process.env.ADMIN_PASSWORD ?? '').trim();
  if (login.length > 0 && password.length > 0) {
    return { login, password };
  }
  return null;
}

function isAuthConfigured(): { configured: boolean; viaEnv: boolean } {
  const envCreds = getEnvCredentials();
  if (envCreds) {
    return { configured: true, viaEnv: true };
  }
  return { configured: claimedAdmin !== null, viaEnv: false };
}

function safeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPasswordHash(password: string, salt: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signSessionToken(login: string): string {
  const payload: SessionPayload = {
    sub: login,
    jti: crypto.randomBytes(16).toString('hex'),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.jti !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    if (revokedTokenIds.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = loginAttempts.get(ip);
  if (!bucket || now > bucket.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= 12) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Требуется авторизация администратора.' });
    return;
  }
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Сессия недействительна или истекла. Войдите снова.' });
    return;
  }
  res.locals.adminSession = session;
  next();
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function validateIsoDate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed === '') return '';
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : null;
}

function validateTime(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed === '') return '';
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(trimmed) ? trimmed : null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // Prevent caching of API responses
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Public booking submission endpoint (write-only for patients)
  app.post('/api/bookings', (req, res) => {
    const name = sanitizeText(req.body?.name, 120);
    const phone = sanitizeText(req.body?.phone, 40);
    const service = sanitizeText(req.body?.service, 200) || 'Первичная консультация';
    const rawPhone = phone.replace(/\D/g, '');

    if (name.length < 2) {
      res.status(400).json({ error: 'Укажите корректное имя пациента.' });
      return;
    }
    if (rawPhone.length < 10) {
      res.status(400).json({ error: 'Укажите корректный номер телефона.' });
      return;
    }

    const newLead: PatientLead = {
      id: Date.now(),
      name,
      phone,
      rawPhone,
      service,
      doctor: inferDoctorForService(service),
      created: 'Только что',
      status: 'new',
      appointmentDate: '',
      appointmentTime: '',
      slot: 'Уточняется',
      note: 'Заявка с сайта клиники',
    };

    leadsStore.unshift(newLead);
    res.status(201).json({ ok: true });
  });

  // Auth status (never exposes secrets)
  app.get('/api/admin/auth/status', (_req, res) => {
    res.json(isAuthConfigured());
  });

  // One-time first-run admin setup when env vars are not configured yet
  app.post('/api/admin/auth/setup', (req, res) => {
    const status = isAuthConfigured();
    if (status.configured) {
      res.status(409).json({ error: 'Доступ администратора уже настроен.' });
      return;
    }

    const login = sanitizeText(req.body?.login, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (login.length < 3) {
      res.status(400).json({ error: 'Логин должен содержать минимум 3 символа.' });
      return;
    }
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Пароль должен содержать от 4 до 128 символов.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = hashPassword(password, salt);
    claimedAdmin = { login, salt, hashHex };

    const token = signSessionToken(login);
    res.status(201).json({ token, login });
  });

  // Admin login
  app.post('/api/admin/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Слишком много попыток входа. Повторите через ${rate.retryAfterSec} сек.`,
      });
      return;
    }

    const login = sanitizeText(req.body?.login, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const envCreds = getEnvCredentials();
    if (envCreds) {
      const loginOk = safeEqualStrings(login.toLowerCase(), envCreds.login.toLowerCase());
      const passOk = safeEqualStrings(password, envCreds.password);
      if (!loginOk || !passOk) {
        res.status(401).json({ error: 'Неверный логин или пароль.' });
        return;
      }
      loginAttempts.delete(ip);
      const token = signSessionToken(envCreds.login);
      res.json({ token, login: envCreds.login });
      return;
    }

    if (!claimedAdmin) {
      res.status(409).json({ error: 'Сначала выполните первичную настройку доступа.' });
      return;
    }

    const loginOk = safeEqualStrings(login.toLowerCase(), claimedAdmin.login.toLowerCase());
    const passOk = verifyPasswordHash(password, claimedAdmin.salt, claimedAdmin.hashHex);
    if (!loginOk || !passOk) {
      res.status(401).json({ error: 'Неверный логин или пароль.' });
      return;
    }

    loginAttempts.delete(ip);
    const token = signSessionToken(claimedAdmin.login);
    res.json({ token, login: claimedAdmin.login });
  });

  // Verify current Bearer session
  app.get('/api/admin/auth/me', requireAdminAuth, (_req, res) => {
    const session = res.locals.adminSession as SessionPayload;
    res.json({ authenticated: true, login: session.sub });
  });

  // Logout & revoke current token
  app.post('/api/admin/auth/logout', requireAdminAuth, (_req, res) => {
    const session = res.locals.adminSession as SessionPayload;
    revokedTokenIds.add(session.jti);
    res.json({ ok: true });
  });

  // Protected admin leads endpoints
  app.get('/api/admin/leads', requireAdminAuth, (_req, res) => {
    res.json({ leads: leadsStore });
  });

  app.post('/api/admin/leads', requireAdminAuth, (req, res) => {
    const name = sanitizeText(req.body?.name, 120);
    const phone = sanitizeText(req.body?.phone, 40);
    const service = sanitizeText(req.body?.service, 200);
    const doctor = sanitizeText(req.body?.doctor, 120) || 'Султанова Афина Тимуровна';
    const rawPhone = phone.replace(/\D/g, '') || '77780087774';
    const appointmentDate =
      req.body?.appointmentDate !== undefined ? validateIsoDate(req.body.appointmentDate) : '';
    const appointmentTime =
      req.body?.appointmentTime !== undefined ? validateTime(req.body.appointmentTime) : '';
    const requestedStatus =
      req.body?.status !== undefined ? (String(req.body.status) as LeadStatus) : appointmentDate ? 'booked' : 'new';
    const note = sanitizeText(req.body?.note, 500);

    if (name.length < 2 || phone.length < 5 || service.length < 2) {
      res.status(400).json({ error: 'Заполните ФИО, телефон и услугу.' });
      return;
    }
    if (appointmentDate === null) {
      res.status(400).json({ error: 'Некорректный формат даты приёма.' });
      return;
    }
    if (appointmentTime === null) {
      res.status(400).json({ error: 'Некорректный формат времени приёма.' });
      return;
    }
    if (!ALLOWED_LEAD_STATUSES.has(requestedStatus)) {
      res.status(400).json({ error: 'Недопустимый статус заявки.' });
      return;
    }

    const newLead: PatientLead = {
      id: Date.now(),
      name,
      phone,
      rawPhone,
      service,
      doctor,
      created: 'Только что',
      status: requestedStatus,
      appointmentDate,
      appointmentTime,
      slot: formatSlotLabel(appointmentDate, appointmentTime),
      note,
    };

    leadsStore.unshift(newLead);
    res.status(201).json({ lead: newLead });
  });

  app.patch('/api/admin/leads/:id', requireAdminAuth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Некорректный идентификатор заявки.' });
      return;
    }

    const lead = leadsStore.find((item) => item.id === id);
    if (!lead) {
      res.status(404).json({ error: 'Заявка не найдена.' });
      return;
    }

    if (req.body?.status !== undefined) {
      const nextStatus = String(req.body.status) as LeadStatus;
      if (!ALLOWED_LEAD_STATUSES.has(nextStatus)) {
        res.status(400).json({ error: 'Недопустимый статус заявки.' });
        return;
      }
      lead.status = nextStatus;
    }

    if (req.body?.doctor !== undefined) {
      const doctor = sanitizeText(req.body.doctor, 120);
      if (doctor.length > 0) lead.doctor = doctor;
    }

    let dateTimeChanged = false;
    if (req.body?.appointmentDate !== undefined) {
      const validatedDate = validateIsoDate(req.body.appointmentDate);
      if (validatedDate === null) {
        res.status(400).json({ error: 'Некорректный формат даты приёма.' });
        return;
      }
      lead.appointmentDate = validatedDate;
      dateTimeChanged = true;
    }

    if (req.body?.appointmentTime !== undefined) {
      const validatedTime = validateTime(req.body.appointmentTime);
      if (validatedTime === null) {
        res.status(400).json({ error: 'Некорректный формат времени приёма.' });
        return;
      }
      lead.appointmentTime = validatedTime;
      dateTimeChanged = true;
    }

    if (dateTimeChanged) {
      lead.slot = formatSlotLabel(lead.appointmentDate, lead.appointmentTime);
    } else if (req.body?.slot !== undefined) {
      lead.slot = sanitizeText(req.body.slot, 80);
    }

    if (req.body?.note !== undefined) {
      lead.note = sanitizeText(req.body.note, 500);
    }

    res.json({ lead });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Demokrat server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
