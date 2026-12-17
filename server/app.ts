import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { Express, NextFunction, Request, Response } from 'express';
import {
  hashPassword,
  isPlaceholderSecret,
  parseCookieHeader,
  resolveAuthStatusState,
  SessionPayload,
  signSessionToken,
  timingSafeStringEqual,
  verifyPassword,
  verifySessionToken,
} from './auth';
import {
  appendLocalPpdb,
  fetchFromGasSpreadsheet,
  fetchGasAuthStatus,
  isAllowedGasUrl,
  mergeWithDefaults,
  postToGasSpreadsheet,
  postToGasSpreadsheetRaw,
  readIntegrationSettings,
  readLocalCmsData,
  readStoredAdmin,
  writeIntegrationSettings,
  writeLocalCmsData,
  writeStoredAdmin,
} from './storage';
import { PpdbRegistration } from '../src/types/cms';
import { resolveDataSourceMode, validatePpdbSubmission } from '../src/utils/cmsLogic';

const COOKIE_NAME = 'nh_admin_session';
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

// Token GAS di memori server per username bila mode Spreadsheet aktif
const gasSessionTokens = new Map<string, string>();

export interface AuthedRequest extends Request {
  adminUser?: string;
  gasToken?: string;
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const password = String(process.env.ADMIN_PASSWORD || '').trim();
  if (isPlaceholderSecret(password)) return null;
  const username = String(process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';
  return { username, password };
}

function isSecureCookieContext(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  const host = String(req.headers.host || '').toLowerCase();
  return req.secure || proto === 'https' || host.startsWith('localhost') || host.startsWith('127.0.0.1');
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const attrs = isSecureCookieContext(req)
    ? 'SameSite=None; Secure; Partitioned'
    : 'SameSite=Lax';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${60 * 60 * 12}; ${attrs}`
  );
}

function clearSessionCookie(req: Request, res: Response): void {
  const attrs = isSecureCookieContext(req)
    ? 'SameSite=None; Secure; Partitioned'
    : 'SameSite=Lax';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; ${attrs}`
  );
}

function getRequestAdminSession(req: Request): SessionPayload | null {
  const cookies = parseCookieHeader(req.headers.cookie);
  const cookieToken = cookies[COOKIE_NAME];
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = cookieToken || bearerToken;
  return verifySessionToken(token, SESSION_SECRET);
}

function getRequestAdminUser(req: Request): string | null {
  const verified = getRequestAdminSession(req);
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
  const session = getRequestAdminSession(req);
  if (!session) {
    res.status(401).json({ ok: false, error: 'Sesi admin tidak valid. Silakan login kembali.' });
    return;
  }
  if (req.method !== 'GET' && !isTrustedOrigin(req)) {
    res.status(403).json({ ok: false, error: 'Permintaan lintas-asal tidak diizinkan.' });
    return;
  }
  req.adminUser = session.username;
  req.gasToken = session.gasToken;
  next();
}

export function createApiApp(): Express {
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

  app.get('/api/auth/status', async (req, res) => {
    const envAdmin = getEnvAdminCredentials();
    const stored = readStoredAdmin();
    const currentUser = getRequestAdminUser(req);
    const settings = readIntegrationSettings();
    const mode = resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl);

    let gasReachable = false;
    let gasNeedsSetup = false;
    if (!envAdmin && mode === 'spreadsheet') {
      const gasStatus = await fetchGasAuthStatus(settings.gasWebAppUrl);
      gasReachable = gasStatus.reachable;
      gasNeedsSetup = gasStatus.needsSetup;
    }

    const { needsSetup, authSource } = resolveAuthStatusState({
      hasEnvAdmin: Boolean(envAdmin),
      hasLocalAdmin: Boolean(stored),
      mode,
      gasReachable,
      gasNeedsSetup,
    });

    res.json({
      ok: true,
      authenticated: Boolean(currentUser),
      username: currentUser,
      needsSetup,
      hasEnvAdmin: Boolean(envAdmin),
      authSource,
      mode,
      gasReachable,
    });
  });

  app.post('/api/auth/setup', async (req, res) => {
    const envAdmin = getEnvAdminCredentials();
    const existing = readStoredAdmin();
    const settings = readIntegrationSettings();
    const mode = resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl);

    let gasReachable = false;
    let gasNeedsSetup = false;
    if (!envAdmin && mode === 'spreadsheet') {
      const gasStatus = await fetchGasAuthStatus(settings.gasWebAppUrl);
      gasReachable = gasStatus.reachable;
      gasNeedsSetup = gasStatus.needsSetup;
    }

    const authState = resolveAuthStatusState({
      hasEnvAdmin: Boolean(envAdmin),
      hasLocalAdmin: Boolean(existing),
      mode,
      gasReachable,
      gasNeedsSetup,
    });

    if (!authState.needsSetup) {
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

    let createdGasToken: string | undefined;
    if (mode === 'spreadsheet') {
      try {
        const gasRes = await postToGasSpreadsheetRaw<{ token?: string; username?: string }>(
          settings.gasWebAppUrl,
          {
            action: 'setupAdmin',
            username,
            password,
          }
        );
        if (!gasRes.ok) {
          const alreadyExists = String(gasRes.error || '').toLowerCase().includes('sudah');
          res.status(alreadyExists ? 409 : 400).json({
            ok: false,
            error: gasRes.error || 'Gagal menyimpan akun admin ke Spreadsheet.',
          });
          return;
        }
        if (gasRes.token) {
          createdGasToken = gasRes.token;
          gasSessionTokens.set(username, gasRes.token);
        }
      } catch (err) {
        res.status(502).json({
          ok: false,
          error:
            err instanceof Error
              ? `Gagal menyimpan akun ke Spreadsheet: ${err.message}`
              : 'Tidak dapat menghubungi Google Spreadsheet untuk menyimpan akun admin.',
        });
        return;
      }
    }

    writeStoredAdmin({
      username,
      passwordHash: hashPassword(password),
      updatedAt: new Date().toISOString(),
    });

    const token = signSessionToken(username, SESSION_SECRET, undefined, createdGasToken);
    setSessionCookie(req, res, token);
    res.status(201).json({ ok: true, username, authSource: authState.authSource });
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
    const settings = readIntegrationSettings();
    const mode = resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl);

    let activeGasToken: string | undefined;

    if (envAdmin) {
      const userOk = timingSafeStringEqual(username, envAdmin.username);
      const passOk = timingSafeStringEqual(password, envAdmin.password);
      if (!userOk || !passOk) {
        res.status(401).json({ ok: false, error: 'Username atau password tidak sesuai.' });
        return;
      }
      if (mode === 'spreadsheet') {
        try {
          const gasAuth = await postToGasSpreadsheetRaw<{ token?: string }>(
            settings.gasWebAppUrl,
            { action: 'login', username, password }
          );
          if (gasAuth.ok && gasAuth.token) {
            activeGasToken = gasAuth.token;
            gasSessionTokens.set(username, gasAuth.token);
          }
        } catch {
          // Abaikan jika GAS belum sinkron dengan ENV
        }
      }
    } else if (mode === 'spreadsheet') {
      try {
        const gasAuth = await postToGasSpreadsheetRaw<{ token?: string }>(
          settings.gasWebAppUrl,
          { action: 'login', username, password }
        );
        if (gasAuth.ok) {
          if (gasAuth.token) {
            activeGasToken = gasAuth.token;
            gasSessionTokens.set(username, gasAuth.token);
          }
          writeStoredAdmin({
            username,
            passwordHash: hashPassword(password),
            updatedAt: new Date().toISOString(),
          });
        } else if (gasAuth.needsSetup) {
          res.status(400).json({
            ok: false,
            needsSetup: true,
            error:
              gasAuth.error ||
              'Belum ada akun admin di database Spreadsheet. Silakan buat akun admin pertama.',
          });
          return;
        } else {
          res.status(401).json({
            ok: false,
            error: gasAuth.error || 'Username atau password tidak sesuai.',
          });
          return;
        }
      } catch {
        // Fallback jika Google Spreadsheet sedang tidak dapat dijangkau dan cache lokal tersedia
        if (stored) {
          const userOk = timingSafeStringEqual(username, stored.username);
          const passOk = verifyPassword(password, stored.passwordHash);
          if (!userOk || !passOk) {
            res.status(401).json({ ok: false, error: 'Username atau password tidak sesuai.' });
            return;
          }
        } else {
          res.status(502).json({
            ok: false,
            error: 'Tidak dapat menghubungi Google Spreadsheet untuk memverifikasi login.',
          });
          return;
        }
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

    const token = signSessionToken(username, SESSION_SECRET, undefined, activeGasToken);
    setSessionCookie(req, res, token);
    res.json({ ok: true, username });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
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
        error:
          'Untuk menonaktifkan IS_PREVIEW, masukkan URL Web App Google Apps Script yang valid (https://script.google.com/macros/...).',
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
      const gasToken =
        req.gasToken || (req.adminUser ? gasSessionTokens.get(req.adminUser) : undefined);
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
      const gasToken =
        req.gasToken || (req.adminUser ? gasSessionTokens.get(req.adminUser) : undefined);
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
      const gasToken =
        req.gasToken || (req.adminUser ? gasSessionTokens.get(req.adminUser) : undefined);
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

  app.put('/api/admin/credentials', requireAdminAuth, async (req: AuthedRequest, res) => {
    const envAdmin = getEnvAdminCredentials();
    if (envAdmin) {
      res.status(400).json({
        ok: false,
        error: 'Kredensial dikelola melalui variabel lingkungan server (Secrets).',
      });
      return;
    }

    const stored = readStoredAdmin();
    const currentPassword = String(req.body?.currentPassword || '');
    const newUsername = String(
      req.body?.newUsername || stored?.username || req.adminUser || 'admin'
    ).trim();
    const newPassword = String(req.body?.newPassword || '');

    if (stored && !verifyPassword(currentPassword, stored.passwordHash)) {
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

    let nextGasToken = req.gasToken || (req.adminUser ? gasSessionTokens.get(req.adminUser) : undefined);
    const settings = readIntegrationSettings();
    if (resolveDataSourceMode(settings.isPreview, settings.gasWebAppUrl) === 'spreadsheet') {
      try {
        let gasToken = nextGasToken;
        if (!gasToken && req.adminUser) {
          const loginAttempt = await postToGasSpreadsheetRaw<{ token?: string }>(
            settings.gasWebAppUrl,
            {
              action: 'login',
              username: req.adminUser,
              password: currentPassword,
            }
          );
          if (loginAttempt.ok && loginAttempt.token) {
            gasToken = loginAttempt.token;
          } else if (loginAttempt.needsSetup) {
            const setupRes = await postToGasSpreadsheet<{ token?: string }>(
              settings.gasWebAppUrl,
              {
                action: 'setupAdmin',
                username: newUsername,
                password: newPassword,
              }
            );
            if (setupRes.token) {
              nextGasToken = setupRes.token;
              gasSessionTokens.set(newUsername, setupRes.token);
            }
            gasToken = undefined;
          }
        }
        if (gasToken) {
          const changed = await postToGasSpreadsheet<{ token?: string }>(
            settings.gasWebAppUrl,
            {
              action: 'changeCredentials',
              token: gasToken,
              currentPassword,
              newUsername,
              newPassword,
            }
          );
          if (changed.token) {
            nextGasToken = changed.token;
            gasSessionTokens.set(newUsername, changed.token);
          }
        }
      } catch (err) {
        res.status(502).json({
          ok: false,
          error:
            err instanceof Error
              ? `Gagal memperbarui akun di Spreadsheet: ${err.message}`
              : 'Gagal memperbarui akun di Spreadsheet.',
        });
        return;
      }
    }

    writeStoredAdmin({
      username: newUsername,
      passwordHash: hashPassword(newPassword),
      updatedAt: new Date().toISOString(),
    });

    const token = signSessionToken(newUsername, SESSION_SECRET, undefined, nextGasToken);
    setSessionCookie(req, res, token);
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

  return app;
}
