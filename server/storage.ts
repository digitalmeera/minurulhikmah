import fs from 'node:fs';
import path from 'node:path';
import { IS_PREVIEW } from '../src/config/appConfig';
import { DEFAULT_CMS_DATA } from '../src/data/defaultCmsData';
import { CmsData, IntegrationSettings, PpdbRegistration } from '../src/types/cms';

export interface StoredAdminRecord {
  username: string;
  passwordHash: string;
  updatedAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CMS_FILE = path.join(DATA_DIR, 'cms-data.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'integration-settings.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readIntegrationSettings(): IntegrationSettings {
  ensureDataDir();
  const envGas = String(process.env.GAS_WEBAPP_URL || '').trim();
  if (!fs.existsSync(SETTINGS_FILE)) {
    const initial: IntegrationSettings = {
      isPreview: IS_PREVIEW,
      gasWebAppUrl: envGas,
    };
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) as Partial<IntegrationSettings>;
    return {
      isPreview: typeof parsed.isPreview === 'boolean' ? parsed.isPreview : IS_PREVIEW,
      gasWebAppUrl: typeof parsed.gasWebAppUrl === 'string' && parsed.gasWebAppUrl ? parsed.gasWebAppUrl : envGas,
    };
  } catch {
    return { isPreview: IS_PREVIEW, gasWebAppUrl: envGas };
  }
}

export function writeIntegrationSettings(settings: IntegrationSettings): IntegrationSettings {
  ensureDataDir();
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf8');
  return settings;
}

export function readLocalCmsData(): CmsData {
  ensureDataDir();
  if (!fs.existsSync(CMS_FILE)) {
    fs.writeFileSync(CMS_FILE, JSON.stringify(DEFAULT_CMS_DATA, null, 2), 'utf8');
    return structuredClone(DEFAULT_CMS_DATA);
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(CMS_FILE, 'utf8')) as Partial<CmsData>;
    return mergeWithDefaults(parsed);
  } catch {
    return structuredClone(DEFAULT_CMS_DATA);
  }
}

export function writeLocalCmsData(nextData: CmsData): CmsData {
  ensureDataDir();
  const merged = mergeWithDefaults(nextData);
  fs.writeFileSync(CMS_FILE, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

export function mergeWithDefaults(partial: Partial<CmsData> | undefined | null): CmsData {
  const base = structuredClone(DEFAULT_CMS_DATA);
  if (!partial || typeof partial !== 'object') return base;
  return {
    siteConfig: { ...base.siteConfig, ...(partial.siteConfig || {}) },
    pillars: Array.isArray(partial.pillars) && partial.pillars.length > 0 ? partial.pillars : base.pillars,
    kepalaMadrasah: { ...base.kepalaMadrasah, ...(partial.kepalaMadrasah || {}) },
    visiMisi: { ...base.visiMisi, ...(partial.visiMisi || {}) },
    programBelajar: Array.isArray(partial.programBelajar)
      ? partial.programBelajar.map((p, idx) => {
          const baseMatch =
            base.programBelajar.find((b) => b.id === p.id) || base.programBelajar[idx];
          return {
            ...p,
            imageUrl:
              typeof p.imageUrl === 'string' && p.imageUrl.trim()
                ? p.imageUrl
                : baseMatch?.imageUrl || '',
            isFeatured:
              typeof p.isFeatured === 'boolean'
                ? p.isFeatured
                : Boolean(baseMatch?.isFeatured),
          };
        })
      : base.programBelajar,
    ekstrakurikuler: Array.isArray(partial.ekstrakurikuler) ? partial.ekstrakurikuler : base.ekstrakurikuler,
    prestasi: Array.isArray(partial.prestasi) ? partial.prestasi : base.prestasi,
    infoAkademik: Array.isArray(partial.infoAkademik) ? partial.infoAkademik : base.infoAkademik,
    berita: Array.isArray(partial.berita) ? partial.berita : base.berita,
    fasilitas: Array.isArray(partial.fasilitas) ? partial.fasilitas : base.fasilitas,
    guruStaff: Array.isArray(partial.guruStaff) ? partial.guruStaff : base.guruStaff,
    galeri: Array.isArray(partial.galeri) ? partial.galeri : base.galeri,
    ppdbConfig: {
      ...base.ppdbConfig,
      ...(partial.ppdbConfig || {}),
      showBrochure:
        typeof partial.ppdbConfig?.showBrochure === 'boolean'
          ? partial.ppdbConfig.showBrochure
          : base.ppdbConfig.showBrochure,
      brochureTitle:
        typeof partial.ppdbConfig?.brochureTitle === 'string' &&
        partial.ppdbConfig.brochureTitle.trim()
          ? partial.ppdbConfig.brochureTitle
          : base.ppdbConfig.brochureTitle,
      brochureDescription:
        typeof partial.ppdbConfig?.brochureDescription === 'string' &&
        partial.ppdbConfig.brochureDescription.trim()
          ? partial.ppdbConfig.brochureDescription
          : base.ppdbConfig.brochureDescription,
      brochureImageUrl:
        typeof partial.ppdbConfig?.brochureImageUrl === 'string'
          ? partial.ppdbConfig.brochureImageUrl
          : base.ppdbConfig.brochureImageUrl,
      brochureDownloadUrl:
        typeof partial.ppdbConfig?.brochureDownloadUrl === 'string'
          ? partial.ppdbConfig.brochureDownloadUrl
          : base.ppdbConfig.brochureDownloadUrl,
    },
    ppdbRegistrations: Array.isArray(partial.ppdbRegistrations)
      ? partial.ppdbRegistrations
      : base.ppdbRegistrations,
  };
}

export function appendLocalPpdb(entry: PpdbRegistration): CmsData {
  const current = readLocalCmsData();
  current.ppdbRegistrations = [entry, ...current.ppdbRegistrations];
  return writeLocalCmsData(current);
}

export function readStoredAdmin(): StoredAdminRecord | null {
  ensureDataDir();
  if (!fs.existsSync(AUTH_FILE)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as StoredAdminRecord;
    if (parsed && parsed.username && parsed.passwordHash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeStoredAdmin(record: StoredAdminRecord): void {
  ensureDataDir();
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), 'utf8');
}

/**
 * Validasi ketat URL Web App Google Apps Script untuk mencegah SSRF.
 */
export function isAllowedGasUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    return parsed.hostname === 'script.google.com' && parsed.pathname.startsWith('/macros/');
  } catch {
    return false;
  }
}

export async function fetchFromGasSpreadsheet(gasUrl: string): Promise<CmsData> {
  if (!isAllowedGasUrl(gasUrl)) {
    throw new Error('URL Google Apps Script tidak valid. Harus diawali https://script.google.com/macros/...');
  }
  const target = new URL(gasUrl);
  target.searchParams.set('action', 'getAllData');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(target.toString(), {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Spreadsheet merespons status ${res.status}`);
    }
    const json = (await res.json()) as { ok: boolean; data?: Partial<CmsData>; error?: string };
    if (!json.ok) {
      throw new Error(json.error || 'Gagal membaca data Spreadsheet');
    }
    return mergeWithDefaults(json.data);
  } finally {
    clearTimeout(timer);
  }
}

export async function postToGasSpreadsheet<T = unknown>(
  gasUrl: string,
  payload: Record<string, unknown>
): Promise<T> {
  if (!isAllowedGasUrl(gasUrl)) {
    throw new Error('URL Google Apps Script tidak valid.');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(gasUrl, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Spreadsheet merespons status ${res.status}`);
    }
    const json = (await res.json()) as { ok: boolean; error?: string } & T;
    if (!json.ok) {
      throw new Error(json.error || 'Operasi Spreadsheet gagal');
    }
    return json;
  } finally {
    clearTimeout(timer);
  }
}
