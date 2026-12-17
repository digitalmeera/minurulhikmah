import { BeritaItem, GaleriItem, PrestasiItem, ProgramBelajarItem, SiteConfig } from '../types/cms';

/**
 * Logo SVG default Madrasah (Perisai hijau-emas dengan Bintang Bulan Sabit & Al-Qur'an terbuka)
 * Digunakan sebagai fallback aman bila pengguna belum mengunggah logo kustom.
 */
export const DEFAULT_MADRASAH_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <circle cx="60" cy="60" r="56" fill="#0F6B33" stroke="#EAB308" stroke-width="5"/>
  <circle cx="60" cy="60" r="48" fill="#15803D" stroke="#FDE047" stroke-width="2" stroke-dasharray="4 3"/>
  <path d="M60 18L65 28L76 29L68 37L70 48L60 42L50 48L52 37L44 29L55 28L60 18Z" fill="#FDE047"/>
  <path d="M28 56C28 53 31 51 35 51C44 51 54 55 60 61C66 55 76 51 85 51C89 51 92 53 92 56V82C92 85 89 87 85 87C75 87 65 90 60 95C55 90 45 87 35 87C31 87 28 85 28 82V56Z" fill="#FFFFFF"/>
  <path d="M60 61V95" stroke="#15803D" stroke-width="3" stroke-linecap="round"/>
  <path d="M36 62C43 62 50 64 55 68M36 70C43 70 50 72 55 76M84 62C77 62 70 64 65 68M84 70C77 70 70 72 65 76" stroke="#15803D" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M26 88C34 99 47 104 60 104C73 104 86 99 94 88" stroke="#FACC15" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

export const DEFAULT_MADRASAH_LOGO_DATA_URL =
  'data:image/svg+xml;utf8,' + encodeURIComponent(DEFAULT_MADRASAH_LOGO_SVG);

const BULAN_INDO_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const BULAN_INDO_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function sanitizeMediaUrl(rawUrl: string | undefined | null): string {
  const url = String(rawUrl ?? '').trim();
  if (!url) return '';

  // Izinkan path relatif lokal yang aman
  if (url.startsWith('/') && !url.startsWith('//')) {
    return url;
  }

  // Izinkan data URL khusus gambar yang aman (blokir data:text/html, script, dll.)
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);(base64|utf8|charset=utf-8),/i.test(url)) {
    if (/data:image\/svg\+xml/i.test(url) && /<script|on\w+=/i.test(decodeURIComponentSafe(url))) {
      return '';
    }
    return url;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeExternalHref(rawUrl: string | undefined | null, fallback = '#'): string {
  const url = String(rawUrl ?? '').trim();
  if (!url) return fallback;
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  if (url.startsWith('#')) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function decodeURIComponentSafe(val: string): string {
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

export function formatIndoDateParts(isoDate: string): {
  day: string;
  month: string;
  year: string;
  shortFull: string;
  longFull: string;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(isoDate || '').trim());
  if (!match) {
    return {
      day: '01',
      month: 'Jan',
      year: '2026',
      shortFull: '01 Jan 2026',
      longFull: '01 Januari 2026',
    };
  }
  const year = match[1];
  const monthIdx = Math.max(0, Math.min(11, Number(match[2]) - 1));
  const day = match[3];
  const month = BULAN_INDO_SHORT[monthIdx];
  const monthFull = BULAN_INDO_FULL[monthIdx];
  return {
    day,
    month,
    year,
    shortFull: `${day} ${month} ${year}`,
    longFull: `${Number(day)} ${monthFull} ${year}`,
  };
}

export interface PpdbFormInput {
  fullName: string;
  nickname: string;
  gender: 'Laki-laki' | 'Perempuan';
  birthPlace: string;
  birthDate: string;
  nik: string;
  parentName: string;
  parentPhone: string;
  address: string;
  previousSchool: string;
}

export function validatePpdbSubmission(input: PpdbFormInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!input.fullName || input.fullName.trim().length < 3) {
    errors.fullName = 'Nama lengkap calon siswa wajib diisi (minimal 3 karakter).';
  }
  if (!input.birthPlace || input.birthPlace.trim().length < 2) {
    errors.birthPlace = 'Tempat lahir wajib diisi.';
  }
  if (!input.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)) {
    errors.birthDate = 'Tanggal lahir wajib diisi dengan format yang valid.';
  }
  if (!input.nik || !/^\d{16}$/.test(input.nik.trim())) {
    errors.nik = 'NIK calon siswa harus terdiri dari 16 digit angka.';
  }
  if (!input.parentName || input.parentName.trim().length < 3) {
    errors.parentName = 'Nama lengkap orang tua/wali wajib diisi.';
  }
  const cleanedPhone = String(input.parentPhone || '').replace(/[\s-]/g, '');
  if (!/^(\+62|62|0)8\d{7,12}$/.test(cleanedPhone)) {
    errors.parentPhone = 'Nomor WhatsApp/HP orang tua harus valid (contoh: 081234567890).';
  }
  if (!input.address || input.address.trim().length < 8) {
    errors.address = 'Alamat lengkap wajib diisi (minimal 8 karakter).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterBerita(
  items: BeritaItem[],
  query: string,
  category: string,
  mode: 'all' | 'berita' | 'agenda' = 'all'
): BeritaItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (mode === 'berita' && item.isAgenda) return false;
    if (mode === 'agenda' && !item.isAgenda) return false;
    if (category && category !== 'Semua' && item.category !== category) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}

export function filterGaleri(items: GaleriItem[], category: string): GaleriItem[] {
  if (!category || category === 'Semua') return items;
  return items.filter((item) => item.category === category);
}

export function getFeaturedPrograms(programs: ProgramBelajarItem[]): ProgramBelajarItem[] {
  return programs.filter((p) => Boolean(p.isFeatured));
}

export function filterPrestasi(
  items: PrestasiItem[],
  level: string,
  query: string
): PrestasiItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (level && level !== 'Semua' && item.level !== level) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.studentOrTeam.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.rank.toLowerCase().includes(q) ||
      item.year.toLowerCase().includes(q)
    );
  });
}

export function resolveSiteLogo(config?: Partial<SiteConfig> | null): {
  logoUrl: string;
  faviconUrl: string;
} {
  const safeLogo = sanitizeMediaUrl(config?.logoUrl) || DEFAULT_MADRASAH_LOGO_DATA_URL;
  const safeFavicon = sanitizeMediaUrl(config?.faviconUrl) || safeLogo;
  return {
    logoUrl: safeLogo,
    faviconUrl: safeFavicon,
  };
}

export function resolveDataSourceMode(
  isPreviewFlag: boolean,
  gasWebAppUrl: string
): 'preview' | 'spreadsheet' {
  if (isPreviewFlag) return 'preview';
  const safeUrl = sanitizeExternalHref(gasWebAppUrl, '');
  if (safeUrl.startsWith('https://script.google.com/')) {
    return 'spreadsheet';
  }
  return 'preview';
}

export function getInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function normalizeIndonesianPhone(rawPhone: string | undefined | null): string {
  const digits = String(rawPhone || '').replace(/\D+/g, '');
  if (!digits || digits.length < 9) return '';
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('8')) return '62' + digits;
  return digits;
}

export function buildPpdbWhatsappUrl(
  registration: {
    id: string;
    fullName: string;
    parentName: string;
    parentPhone: string;
    status: string;
  },
  schoolName = 'MI Nurul Hikmah Dukuhbenda'
): string {
  const phone = normalizeIndonesianPhone(registration.parentPhone);
  if (!phone) return '';
  const text =
    `Assalamu'alaikum Bapak/Ibu ${registration.parentName || 'Wali Calon Siswa'}, ` +
    `kami dari Panitia PPDB ${schoolName} ingin menginformasikan pendaftaran ananda ` +
    `${registration.fullName} (No. Reg: ${registration.id}, Status: ${registration.status}).`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

