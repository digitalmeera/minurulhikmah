import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  hashPassword,
  parseCookieHeader,
  signSessionToken,
  timingSafeStringEqual,
  verifyPassword,
  verifySessionToken,
} from './server/auth';
import {
  appendLocalPpdb,
  fetchFromGasSpreadsheet,
  isAllowedGasUrl,
  mergeWithDefaults,
  postToGasSpreadsheet,
  readIntegrationSettings,
  readLocalCmsData,
  readStoredAdmin,
  writeIntegrationSettings,
  writeLocalCmsData,
  writeStoredAdmin,
} from './server/storage';
import { PpdbRegistration } from './src/types/cms';
import { resolveDataSourceMode, validatePpdbSubmission } from './src/utils/cmsLogic';

const PORT = Number(process.env.PORT) || 3000;
const COOKIE_NAME = 'nh_admin_session';
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

// Token GAS di memori server per username bila mode Spreadsheet aktif
const gasSessionTokens = new Map<string, string>();

interface AuthedRequest extends Request {
  adminUser?: string;
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const password = String(process.env.ADMIN_PASSWORD || '').trim();
  if (!password) return null;
  const username = String(process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';
  return { username, password };
}

function setSessionCookie(res: Response, token: string): void {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${60 * 60 * 12}; SameSite=None; Secure; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=None; Secure; Partitioned`
  );
}

function getRequestAdminUser(req: Request): string | null {
  const cookies = parseCookieHeader(req.headers.cookie);
  const cookieToken = cookies[COOKIE_NAME];
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = cookieToken || bearerToken;
  const verified = verifySessionToken(token, SESSION_SECRET);
  return verified ? verified.username : null;
}

function isTrustedOrigin(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    return true;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
  if (origin && host) {
    try {
      const parsedOrigin = new URL(origin);
      return parsedOrigin.host === host;
    } catch {
      return false;
    }
  }
  return false;
}

function requireAdminAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = getRequestAdminUser(req);
  if (!user) {
    res.status(401).json({ ok: false, error: 'Sesi admin tidak valid. Silakan login kembali.' });
    return;
  }
  if (req.method !== 'GET' && !isTrustedOrigin(req)) {
    res.status(403).json({ ok: false, error: 'Permintaan lintas-asal tidak diizinkan.' });
    return;
  }
  req.adminUser = user;
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  // =========================================================================
  // PUBLIC API ROUTES
  // =========================================================================

  app.get('/api/cms', async (_req, res) => {
    const settings = readIntegrationSettings();
    const mode = resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl);
    if (mode === 'spreadsheet') {
      try {
        const data = await fetchFromGasSpreadsheet(settings.gasWebAppUrl);
        res.json({
          ok: true,
          mode: 'spreadsheet',
          isPreview: settings.isPreview,
          data,
        });
        return;
      } catch (err) {
        const fallback = readLocalCmsData();
        res.json({
          ok: true,
          mode: 'preview-fallback',
          isPreview: settings.isPreview,
          warning: err instanceof Error ? err.message : 'Gagal menghubungi Spreadsheet',
          data: fallback,
        });
        return;
      }
    }

    res.json({
      ok: true,
      mode: 'preview',
      isPreview: settings.isPreview,
      data: readLocalCmsData(),
    });
  });

  app.post('/api/ppdb', async (req, res) => {
    const body = req.body || {};
    const check = validatePpdbSubmission({
      fullName: String(body.fullName || ''),
      nickname: String(body.nickname || ''),
      gender: body.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
      birthPlace: String(body.birthPlace || ''),
      birthDate: String(body.birthDate || ''),
      nik: String(body.nik || ''),
      parentName: String(body.parentName || ''),
      parentPhone: String(body.parentPhone || ''),
      address: String(body.address || ''),
      previousSchool: String(body.previousSchool || ''),
    });

    if (!check.valid) {
      res.status(400).json({ ok: false, error: 'Data pendaftaran belum lengkap.', errors: check.errors });
      return;
    }

    const entry: PpdbRegistration = {
      id: `PPDB-2026-${String(Date.now()).slice(-5)}`,
      registeredAt: new Date().toISOString(),
      fullName: String(body.fullName).trim(),
      nickname: String(body.nickname || '').trim(),
      gender: body.gender === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
      birthPlace: String(body.birthPlace).trim(),
      birthDate: String(body.birthDate).trim(),
      nik: String(body.nik).trim(),
      parentName: String(body.parentName).trim(),
      parentPhone: String(body.parentPhone).trim(),
      address: String(body.address).trim(),
      previousSchool: String(body.previousSchool || '-').trim(),
      status: 'Menunggu',
      notes: String(body.notes || '').trim(),
    };

    const settings = readIntegrationSettings();
    const mode = resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl);

    if (mode === 'spreadsheet') {
      try {
        await postToGasSpreadsheet(settings.gasWebAppUrl, {
          action: 'submitPpdb',
          entry,
        });
      } catch (err) {
        res.status(502).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Gagal mengirim pendaftaran ke Spreadsheet.',
        });
        return;
      }
    }

    appendLocalPpdb(entry);
    res.status(201).json({ ok: true, entry });
  });

  // =========================================================================
  // AUTH ROUTES
  // =========================================================================

  app.get('/api/auth/status', (req, res) => {
    const envAdmin = getEnvAdminCredentials();
    const stored = readStoredAdmin();
    const currentUser = getRequestAdminUser(req);
    const needsSetup = !envAdmin && !stored;

    res.json({
      ok: true,
      authenticated: Boolean(currentUser),
      username: currentUser,
      needsSetup,
      hasEnvAdmin: Boolean(envAdmin),
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const envAdmin = getEnvAdminCredentials();
    const existing = readStoredAdmin();
    if (envAdmin || existing) {
      res.status(409).json({
        ok: false,
        error: 'Akun admin sudah diaktifkan sebelumnya. Silakan login.',
      });
      return;
    }

    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (username.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(username)) {
      res.status(400).json({
        ok: false,
        error: 'Username minimal 3 karakter (huruf, angka, titik, atau underscore).',
      });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({
        ok: false,
        error: 'Password minimal 6 karakter demi keamanan.',
      });
      return;
    }

    writeStoredAdmin({
      username,
      passwordHash: hashPassword(password),
      updatedAt: new Date().toISOString(),
    });

    const token = signSessionToken(username, SESSION_SECRET);
    setSessionCookie(res, token);
    res.status(201).json({ ok: true, username });
  });

  app.post('/api/auth/login', async (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    if (!username || !password) {
      res.status(400).json({ ok: false, error: 'Username dan password wajib diisi.' });
      return;
    }

    const envAdmin = getEnvAdminCredentials();
    const stored = readStoredAdmin();

    if (envAdmin) {
      const userOk = timingSafeStringEqual(username, envAdmin.username);
      const passOk = timingSafeStringEqual(password, envAdmin.password);
      if (!userOk || !passOk) {
        res.status(401).json({ ok: false, error: 'Username atau password tidak sesuai.' });
        return;
      }
    } else if (stored) {
      const userOk = timingSafeStringEqual(username, stored.username);
      const passOk = verifyPassword(password, stored.passwordHash);
      if (!userOk || !passOk) {
        res.status(401).json({ ok: false, error: 'Username atau password tidak sesuai.' });
        return;
      }
    } else {
      res.status(400).json({
        ok: false,
        error: 'Akun admin belum diaktivasi. Silakan buat akun admin pertama.',
        needsSetup: true,
      });
      return;
    }

    // Jika Spreadsheet aktif, sinkronkan login ke GAS bila tersedia
    const settings = readIntegrationSettings();
    if (resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl) === 'spreadsheet') {
      try {
        const gasAuth = await postToGasSpreadsheet<{ token?: string }>(settings.gasWebAppUrl, {
          action: 'login',
          username,
          password,
        });
        if (gasAuth.token) {
          gasSessionTokens.set(username, gasAuth.token);
        }
      } catch {
        // Izinkan login lokal bila GAS belum menginisialisasi AdminAuth
      }
    }

    const token = signSessionToken(username, SESSION_SECRET);
    setSessionCookie(res, token);
    res.json({ ok: true, username });
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // =========================================================================
  // PROTECTED ADMIN CMS ROUTES
  // =========================================================================

  app.get('/api/admin/settings', requireAdminAuth, (req: AuthedRequest, res) => {
    const settings = readIntegrationSettings();
    const stored = readStoredAdmin();
    const envAdmin = getEnvAdminCredentials();
    res.json({
      ok: true,
      settings,
      adminUsername: envAdmin ? envAdmin.username : stored?.username || req.adminUser || 'admin',
      hasEnvAdmin: Boolean(envAdmin),
    });
  });

  app.put('/api/admin/settings', requireAdminAuth, async (req, res) => {
    const isPreview = Boolean(req.body?.isPreview);
    const gasWebAppUrl = String(req.body?.gasWebAppUrl || '').trim();

    if (!isPreview && (!gasWebAppUrl || !isAllowedGasUrl(gasWebAppUrl))) {
      res.status(400).json({
        ok: false,
        error: 'Untuk menonaktifkan IS_PREVIEW, masukkan URL Web App Google Apps Script yang valid (https://script.google.com/macros/...).',
      });
      return;
    }

    const updated = writeIntegrationSettings({ isPreview, gasWebAppUrl });
    res.json({ ok: true, settings: updated });
  });

  app.post('/api/admin/test-spreadsheet', requireAdminAuth, async (req, res) => {
    const gasUrl = String(req.body?.gasWebAppUrl || '').trim();
    if (!isAllowedGasUrl(gasUrl)) {
      res.status(400).json({
        ok: false,
        error: 'URL harus berformat https://script.google.com/macros/s/.../exec',
      });
      return;
    }
    try {
      const target = new URL(gasUrl);
      target.searchParams.set('action', 'ping');
      const r = await fetch(target.toString(), { method: 'GET' });
      const data = (await r.json()) as { ok: boolean; message?: string; error?: string };
      if (!data.ok) {
        res.status(502).json({ ok: false, error: data.error || 'Koneksi gagal.' });
        return;
      }
      res.json({ ok: true, message: data.message || 'Terhubung ke Google Spreadsheet!' });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Tidak dapat menjangkau URL Apps Script.',
      });
    }
  });

  app.put('/api/admin/cms', requireAdminAuth, async (req: AuthedRequest, res) => {
    const payload = req.body?.data;
    if (!payload || typeof payload !== 'object') {
      res.status(400).json({ ok: false, error: 'Payload CMS tidak valid.' });
      return;
    }
    const merged = mergeWithDefaults(payload);
    writeLocalCmsData(merged);

    const settings = readIntegrationSettings();
    if (resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl) === 'spreadsheet') {
      const gasToken = req.adminUser ? gasSessionTokens.get(req.adminUser) : undefined;
      if (gasToken) {
        try {
          await postToGasSpreadsheet(settings.gasWebAppUrl, {
            action: 'saveAllData',
            token: gasToken,
            data: merged,
          });
        } catch (err) {
          res.status(502).json({
            ok: false,
            error:
              err instanceof Error
                ? `Tersimpan lokal, tetapi sinkronisasi Spreadsheet gagal: ${err.message}`
                : 'Gagal sinkronisasi ke Spreadsheet.',
            data: merged,
          });
          return;
        }
      }
    }

    res.json({ ok: true, data: merged });
  });

  app.put('/api/admin/ppdb/:id', requireAdminAuth, async (req: AuthedRequest, res) => {
    const { id } = req.params;
    const status = req.body?.status;
    const notes = typeof req.body?.notes === 'string' ? req.body.notes : undefined;
    const validStatuses = ['Menunggu', 'Diterima', 'Cadangan', 'Ditolak'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ ok: false, error: 'Status PPDB tidak valid.' });
      return;
    }

    const current = readLocalCmsData();
    const idx = current.ppdbRegistrations.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'Data pendaftar tidak ditemukan.' });
      return;
    }
    current.ppdbRegistrations[idx] = {
      ...current.ppdbRegistrations[idx],
      status,
      notes: notes !== undefined ? notes : current.ppdbRegistrations[idx].notes,
    };
    writeLocalCmsData(current);

    const settings = readIntegrationSettings();
    if (resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl) === 'spreadsheet') {
      const gasToken = req.adminUser ? gasSessionTokens.get(req.adminUser) : undefined;
      if (gasToken) {
        try {
          await postToGasSpreadsheet(settings.gasWebAppUrl, {
            action: 'updatePpdbStatus',
            token: gasToken,
            id,
            status,
            notes,
          });
        } catch {
          // Abaikan jika token GAS belum aktif
        }
      }
    }

    res.json({ ok: true, item: current.ppdbRegistrations[idx] });
  });

  app.delete('/api/admin/ppdb/:id', requireAdminAuth, async (req: AuthedRequest, res) => {
    const { id } = req.params;
    const current = readLocalCmsData();
    const before = current.ppdbRegistrations.length;
    current.ppdbRegistrations = current.ppdbRegistrations.filter((p) => p.id !== id);
    if (current.ppdbRegistrations.length === before) {
      res.status(404).json({ ok: false, error: 'Data pendaftar tidak ditemukan.' });
      return;
    }
    writeLocalCmsData(current);

    const settings = readIntegrationSettings();
    if (resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl) === 'spreadsheet') {
      const gasToken = req.adminUser ? gasSessionTokens.get(req.adminUser) : undefined;
      if (gasToken) {
        try {
          await postToGasSpreadsheet(settings.gasWebAppUrl, {
            action: 'deletePpdb',
            token: gasToken,
            id,
          });
        } catch {
          // noop
        }
      }
    }

    res.json({ ok: true });
  });

  app.put('/api/admin/credentials', requireAdminAuth, (req: AuthedRequest, res) => {
    const envAdmin = getEnvAdminCredentials();
    if (envAdmin) {
      res.status(400).json({
        ok: false,
        error: 'Kredensial dikelola melalui variabel lingkungan server (Secrets).',
      });
      return;
    }

    const stored = readStoredAdmin();
    if (!stored) {
      res.status(400).json({ ok: false, error: 'Akun admin belum ditemukan.' });
      return;
    }

    const currentPassword = String(req.body?.currentPassword || '');
    const newUsername = String(req.body?.newUsername || stored.username).trim();
    const newPassword = String(req.body?.newPassword || '');

    if (!verifyPassword(currentPassword, stored.passwordHash)) {
      res.status(401).json({ ok: false, error: 'Password saat ini salah.' });
      return;
    }
    if (newUsername.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(newUsername)) {
      res.status(400).json({ ok: false, error: 'Username baru minimal 3 karakter alfanumerik.' });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ ok: false, error: 'Password baru minimal 6 karakter.' });
      return;
    }

    writeStoredAdmin({
      username: newUsername,
      passwordHash: hashPassword(newPassword),
      updatedAt: new Date().toISOString(),
    });

    const token = signSessionToken(newUsername, SESSION_SECRET);
    setSessionCookie(res, token);
    res.json({ ok: true, username: newUsername });
  });

  app.get('/api/code-gs', requireAdminAuth, (_req, res) => {
    const codeGsPath = path.resolve(process.cwd(), 'code.gs');
    if (!fs.existsSync(codeGsPath)) {
      res.status(404).json({ ok: false, error: 'File code.gs tidak ditemukan.' });
      return;
    }
    const content = fs.readFileSync(codeGsPath, 'utf8');
    res.json({ ok: true, content });
  });

  // =========================================================================
  // VITE / STATIC SERVING
  // =========================================================================

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server MI Nurul Hikmah Dukuhbenda berjalan di http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
