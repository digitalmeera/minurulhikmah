import crypto from 'node:crypto';

export interface SessionPayload {
  username: string;
  gasToken?: string;
  iat: number;
  exp: number;
}

const SCRYPT_KEYLEN = 64;
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 12; // 12 jam

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, keyBuf.length);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) {
    // Tetap lakukan perbandingan konstan pada panjang dummy agar timing tetap seragam
    const dummy = Buffer.alloc(bufA.length);
    crypto.timingSafeEqual(bufA, dummy);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signSessionToken(
  username: string,
  secret: string,
  ttlMs: number = DEFAULT_TTL_MS,
  gasToken?: string
): string {
  const now = Date.now();
  const payload: SessionPayload = {
    username,
    ...(gasToken ? { gasToken } : {}),
    iat: now,
    exp: now + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  secret: string
): SessionPayload | null {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');

  if (!timingSafeStringEqual(signature, expectedSig)) {
    return null;
  }

  try {
    const rawJson = Buffer.from(encoded, 'base64url').toString('utf8');
    const payload = JSON.parse(rawJson) as SessionPayload;
    if (!payload.username || typeof payload.exp !== 'number') {
      return null;
    }
    if (Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export type AuthSource = 'env' | 'spreadsheet' | 'local';

export interface AuthStatusInput {
  hasEnvAdmin: boolean;
  hasLocalAdmin: boolean;
  mode: 'preview' | 'spreadsheet';
  gasReachable: boolean;
  gasNeedsSetup: boolean;
}

export interface AuthStatusResult {
  needsSetup: boolean;
  authSource: AuthSource;
}

/**
 * Menentukan apakah halaman /login.html harus menampilkan form aktivasi akun admin baru.
 * Pada mode Spreadsheet, status sheet AdminAuth di Google Spreadsheet menjadi sumber kebenaran
 * utama (selama env admin tidak diset), bahkan jika file lokal lama masih tersisa.
 */
export function resolveAuthStatusState(input: AuthStatusInput): AuthStatusResult {
  if (input.hasEnvAdmin) {
    return { needsSetup: false, authSource: 'env' };
  }
  if (input.mode === 'spreadsheet' && input.gasReachable) {
    return {
      needsSetup: Boolean(input.gasNeedsSetup),
      authSource: 'spreadsheet',
    };
  }
  return {
    needsSetup: !input.hasLocalAdmin,
    authSource: 'local',
  };
}

/**
 * Mengabaikan nilai placeholder seperti MY_ADMIN_PASSWORD / CHANGE_ME agar
 * tidak mengunci halaman aktivasi akun admin pertama secara tidak sengaja.
 */
export function isPlaceholderSecret(value: string | undefined | null): boolean {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;
  return /^(MY_|YOUR_|CHANGE_ME|REPLACE_ME|PLACEHOLDER|ISI_|GANTI_)/i.test(trimmed);
}


