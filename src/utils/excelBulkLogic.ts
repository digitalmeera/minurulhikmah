import * as XLSX from 'xlsx';
import {
  EkstrakurikulerItem,
  FasilitasItem,
  GaleriItem,
  GuruStaffItem,
  PpdbRegistration,
  PrestasiItem,
} from '../types/cms';
import { sanitizeMediaUrl } from './cmsLogic';

export type BulkEntityType =
  | 'ekstrakurikuler'
  | 'prestasi'
  | 'fasilitas'
  | 'guruStaff'
  | 'galeri'
  | 'ppdb';

export interface BulkImportResult<T> {
  items: T[];
  skipped: number;
  errors: string[];
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function normalizeHeaderKey(key: string): string {
  return String(key || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function getField(row: Record<string, string>, aliases: string[]): string {
  const normalizedMap = new Map<string, string>();
  for (const [rawKey, rawVal] of Object.entries(row)) {
    const norm = normalizeHeaderKey(rawKey);
    if (norm && !FORBIDDEN_KEYS.has(norm) && !normalizedMap.has(norm)) {
      normalizedMap.set(norm, String(rawVal ?? '').trim());
    }
  }
  for (const alias of aliases) {
    const val = normalizedMap.get(normalizeHeaderKey(alias));
    if (val !== undefined && val !== '') return val;
  }
  return '';
}

function sanitizeImageCell(raw: string, fallback = ''): string {
  const cleaned = sanitizeMediaUrl(raw);
  return cleaned || fallback;
}

export function buildExcelWorkbookBuffer(
  rows: Record<string, string | number | boolean>[],
  sheetName: string
): Uint8Array {
  const safeSheetName = sheetName.slice(0, 31) || 'Data';
  const worksheet = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{}]);

  if (rows.length > 0) {
    const headers = Object.keys(rows[0]);
    worksheet['!cols'] = headers.map((header) => {
      const maxLen = rows.reduce((max, row) => {
        const valLen = String(row[header] ?? '').length;
        return Math.max(max, Math.min(valLen, 45));
      }, header.length);
      return { wch: Math.max(14, maxLen + 3) };
    });
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);
  const out = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return new Uint8Array(out);
}

export function downloadExcelRows(
  rows: Record<string, string | number | boolean>[],
  sheetName: string,
  fileName: string
): void {
  const bytes = buildExcelWorkbookBuffer(rows, sheetName);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseExcelBuffer(buffer: ArrayBuffer | Uint8Array): Record<string, string>[] {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];
  const sheet = workbook.Sheets[firstSheetName];
  if (!sheet) return [];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
    raw: false,
  });

  return rawRows.map((raw) => {
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      clean[k] = String(v ?? '').trim();
    }
    return clean;
  });
}

// ============================================================================
// 1. EKSTRAKULIKULER
// ============================================================================
export function ekstrakurikulerToExcelRows(
  items: EkstrakurikulerItem[]
): Record<string, string>[] {
  return items.map((e) => ({
    ID: e.id,
    Nama: e.name,
    Kategori: e.category,
    Pembina: e.coach,
    Jadwal: e.schedule,
    Deskripsi: e.description,
    ImageURL: e.imageUrl,
  }));
}

export function parseEkstrakurikulerImport(
  rows: Record<string, string>[],
  nowSeed = Date.now()
): BulkImportResult<EkstrakurikulerItem> {
  const items: EkstrakurikulerItem[] = [];
  const errors: string[] = [];
  let skipped = 0;

  rows.forEach((row, index) => {
    const name = getField(row, ['Nama', 'NamaEkstrakurikuler', 'Name', 'Judul']);
    if (!name) {
      skipped++;
      errors.push(`Baris ${index + 2}: kolom Nama kosong.`);
      return;
    }
    items.push({
      id: getField(row, ['ID', 'Id']) || `ekstra-${nowSeed}-${index + 1}`,
      name,
      category: getField(row, ['Kategori', 'Category']) || 'Minat & Bakat',
      coach: getField(row, ['Pembina', 'Coach', 'Guru']) || 'Pembina Madrasah',
      schedule: getField(row, ['Jadwal', 'Schedule', 'Waktu']) || 'Terjadwal',
      description: getField(row, ['Deskripsi', 'Description', 'Keterangan']) || '',
      imageUrl: sanitizeImageCell(
        getField(row, ['ImageURL', 'ImageUrl', 'Foto', 'Gambar', 'URL']),
        '/src/assets/images/news_pramuka_scout_1797477290108.jpg'
      ),
    });
  });

  return { items, skipped, errors };
}

// ============================================================================
// 2. PRESTASI
// ============================================================================
function normalizePrestasiLevel(raw: string): PrestasiItem['level'] {
  const lower = raw.trim().toLowerCase();
  if (lower.includes('nasional')) return 'Nasional';
  if (lower.includes('provinsi') || lower.includes('jateng')) return 'Provinsi';
  if (lower.includes('kecamatan') || lower.includes('kwarran')) return 'Kecamatan';
  return 'Kabupaten';
}

export function prestasiToExcelRows(items: PrestasiItem[]): Record<string, string>[] {
  return items.map((p) => ({
    ID: p.id,
    Judul: p.title,
    PeraihTim: p.studentOrTeam,
    Tingkat: p.level,
    Peringkat: p.rank,
    Tahun: p.year,
    Kategori: p.category,
    Deskripsi: p.description,
    ImageURL: p.imageUrl,
  }));
}

export function parsePrestasiImport(
  rows: Record<string, string>[],
  nowSeed = Date.now()
): BulkImportResult<PrestasiItem> {
  const items: PrestasiItem[] = [];
  const errors: string[] = [];
  let skipped = 0;

  rows.forEach((row, index) => {
    const title = getField(row, ['Judul', 'JudulPrestasi', 'NamaLomba', 'Title']);
    if (!title) {
      skipped++;
      errors.push(`Baris ${index + 2}: kolom Judul prestasi kosong.`);
      return;
    }
    items.push({
      id: getField(row, ['ID', 'Id']) || `pres-${nowSeed}-${index + 1}`,
      title,
      studentOrTeam:
        getField(row, ['PeraihTim', 'Peraih', 'Siswa', 'StudentOrTeam']) || 'Tim Madrasah',
      level: normalizePrestasiLevel(getField(row, ['Tingkat', 'Level'])),
      rank: getField(row, ['Peringkat', 'Juara', 'Rank']) || 'Juara 1',
      year: getField(row, ['Tahun', 'Year']) || String(new Date().getFullYear()),
      category: getField(row, ['Kategori', 'Category']) || 'Akademik',
      description: getField(row, ['Deskripsi', 'Description', 'Keterangan']) || '',
      imageUrl: sanitizeImageCell(
        getField(row, ['ImageURL', 'ImageUrl', 'Foto', 'Gambar']),
        '/src/assets/images/news_literasi_library_1797477290483.jpg'
      ),
    });
  });

  return { items, skipped, errors };
}

// ============================================================================
// 3. FASILITAS
// ============================================================================
export function fasilitasToExcelRows(items: FasilitasItem[]): Record<string, string>[] {
  return items.map((f) => ({
    ID: f.id,
    Nama: f.name,
    Kategori: f.category,
    Kapasitas: f.capacity,
    Kondisi: f.condition,
    Deskripsi: f.description,
    ImageURL: f.imageUrl,
  }));
}

export function parseFasilitasImport(
  rows: Record<string, string>[],
  nowSeed = Date.now()
): BulkImportResult<FasilitasItem> {
  const items: FasilitasItem[] = [];
  const errors: string[] = [];
  let skipped = 0;

  rows.forEach((row, index) => {
    const name = getField(row, ['Nama', 'NamaFasilitas', 'Name']);
    if (!name) {
      skipped++;
      errors.push(`Baris ${index + 2}: kolom Nama fasilitas kosong.`);
      return;
    }
    items.push({
      id: getField(row, ['ID', 'Id']) || `fas-${nowSeed}-${index + 1}`,
      name,
      category: getField(row, ['Kategori', 'Category']) || 'Sarana Belajar',
      capacity: getField(row, ['Kapasitas', 'Capacity']) || '-',
      condition: getField(row, ['Kondisi', 'Condition']) || 'Baik',
      description: getField(row, ['Deskripsi', 'Description', 'Keterangan']) || '',
      imageUrl: sanitizeImageCell(
        getField(row, ['ImageURL', 'ImageUrl', 'Foto', 'Gambar']),
        '/src/assets/images/school_building_front_1797477289104.jpg'
      ),
    });
  });

  return { items, skipped, errors };
}

// ============================================================================
// 4. GURU & STAFF
// ============================================================================
function normalizeGuruCategory(raw: string): GuruStaffItem['category'] {
  const lower = raw.trim().toLowerCase();
  if (lower.includes('pimpinan') || lower.includes('kepala') || lower.includes('wakil')) {
    return 'Pimpinan';
  }
  if (lower.includes('mapel')) return 'Guru Mapel';
  if (lower.includes('staff') || lower.includes('tu') || lower.includes('tata usaha')) {
    return 'Staff';
  }
  return 'Guru Kelas';
}

export function guruStaffToExcelRows(items: GuruStaffItem[]): Record<string, string>[] {
  return items.map((g) => ({
    ID: g.id,
    Nama: g.name,
    Jabatan: g.role,
    NIP: g.nip,
    MapelBidang: g.subject,
    Kategori: g.category,
    Pendidikan: g.education,
    PhotoURL: g.photoUrl,
  }));
}

export function parseGuruStaffImport(
  rows: Record<string, string>[],
  nowSeed = Date.now()
): BulkImportResult<GuruStaffItem> {
  const items: GuruStaffItem[] = [];
  const errors: string[] = [];
  let skipped = 0;

  rows.forEach((row, index) => {
    const name = getField(row, ['Nama', 'NamaLengkap', 'Name']);
    if (!name) {
      skipped++;
      errors.push(`Baris ${index + 2}: kolom Nama guru/staff kosong.`);
      return;
    }
    items.push({
      id: getField(row, ['ID', 'Id']) || `gs-${nowSeed}-${index + 1}`,
      name,
      role: getField(row, ['Jabatan', 'Role']) || 'Guru Kelas',
      nip: getField(row, ['NIP', 'Nip']) || '-',
      subject: getField(row, ['MapelBidang', 'Mapel', 'Bidang', 'Subject']) || 'Tematik',
      category: normalizeGuruCategory(getField(row, ['Kategori', 'Category'])),
      education: getField(row, ['Pendidikan', 'Education']) || 'S1',
      photoUrl: sanitizeImageCell(
        getField(row, ['PhotoURL', 'PhotoUrl', 'ImageURL', 'Foto']),
        ''
      ),
    });
  });

  return { items, skipped, errors };
}

// ============================================================================
// 5. GALERI FOTO
// ============================================================================
function normalizeDateCell(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return new Date().toISOString().slice(0, 10);
}

export function galeriToExcelRows(items: GaleriItem[]): Record<string, string>[] {
  return items.map((g) => ({
    ID: g.id,
    Judul: g.title,
    Kategori: g.category,
    Tanggal: g.date,
    Deskripsi: g.description,
    ImageURL: g.imageUrl,
  }));
}

export function parseGaleriImport(
  rows: Record<string, string>[],
  nowSeed = Date.now()
): BulkImportResult<GaleriItem> {
  const items: GaleriItem[] = [];
  const errors: string[] = [];
  let skipped = 0;

  rows.forEach((row, index) => {
    const title = getField(row, ['Judul', 'JudulFoto', 'Title', 'Nama']);
    const imageUrl = sanitizeImageCell(
      getField(row, ['ImageURL', 'ImageUrl', 'Foto', 'URL', 'Gambar']),
      '/src/assets/images/hero_madrasah_campus_1797477290412.jpg'
    );
    if (!title) {
      skipped++;
      errors.push(`Baris ${index + 2}: kolom Judul foto kosong.`);
      return;
    }
    items.push({
      id: getField(row, ['ID', 'Id']) || `gal-${nowSeed}-${index + 1}`,
      title,
      category: getField(row, ['Kategori', 'Category']) || 'Kegiatan Sekolah',
      date: normalizeDateCell(getField(row, ['Tanggal', 'Date'])),
      description: getField(row, ['Deskripsi', 'Description', 'Keterangan']) || '',
      imageUrl,
    });
  });

  return { items, skipped, errors };
}

// ============================================================================
// 6. DAFTAR PENDAFTAR PPDB ONLINE
// ============================================================================
function normalizePpdbStatus(raw: string): PpdbRegistration['status'] {
  const lower = raw.trim().toLowerCase();
  if (lower.includes('terima')) return 'Diterima';
  if (lower.includes('cadang')) return 'Cadangan';
  if (lower.includes('tolak')) return 'Ditolak';
  return 'Menunggu';
}

function normalizeGender(raw: string): PpdbRegistration['gender'] {
  const lower = raw.trim().toLowerCase();
  if (lower.startsWith('p') || lower.includes('wanita')) return 'Perempuan';
  return 'Laki-laki';
}

export function ppdbToExcelRows(items: PpdbRegistration[]): Record<string, string>[] {
  return items.map((p) => ({
    ID: p.id,
    WaktuDaftar: p.registeredAt,
    NamaLengkap: p.fullName,
    NamaPanggilan: p.nickname,
    JenisKelamin: p.gender,
    TempatLahir: p.birthPlace,
    TanggalLahir: p.birthDate,
    NIK: p.nik,
    NamaOrangTua: p.parentName,
    NoTelepon: p.parentPhone,
    Alamat: p.address,
    AsalTK: p.previousSchool,
    Status: p.status,
    Catatan: p.notes || '',
  }));
}

export function parsePpdbImport(
  rows: Record<string, string>[],
  nowSeed = Date.now()
): BulkImportResult<PpdbRegistration> {
  const items: PpdbRegistration[] = [];
  const errors: string[] = [];
  let skipped = 0;

  rows.forEach((row, index) => {
    const fullName = getField(row, ['NamaLengkap', 'Nama', 'FullName', 'NamaSiswa']);
    if (!fullName) {
      skipped++;
      errors.push(`Baris ${index + 2}: kolom NamaLengkap kosong.`);
      return;
    }
    const rawId = getField(row, ['ID', 'Id', 'NoReg', 'NomorPendaftaran']);
    const suffix = String(nowSeed + index + 1).slice(-5);
    items.push({
      id: rawId || `PPDB-2026-${suffix}`,
      registeredAt:
        getField(row, ['WaktuDaftar', 'RegisteredAt', 'TanggalDaftar']) ||
        new Date().toISOString(),
      fullName,
      nickname: getField(row, ['NamaPanggilan', 'Panggilan', 'Nickname']) || fullName.split(' ')[0],
      gender: normalizeGender(getField(row, ['JenisKelamin', 'JK', 'Gender'])),
      birthPlace: getField(row, ['TempatLahir', 'BirthPlace']) || 'Tegal',
      birthDate: normalizeDateCell(getField(row, ['TanggalLahir', 'TglLahir', 'BirthDate'])),
      nik: getField(row, ['NIK', 'Nik']) || '-',
      parentName: getField(row, ['NamaOrangTua', 'OrangTua', 'Wali', 'ParentName']) || 'Orang Tua/Wali',
      parentPhone: getField(row, ['NoTelepon', 'NoWA', 'WhatsApp', 'Telepon', 'ParentPhone']) || '',
      address: getField(row, ['Alamat', 'Address']) || '-',
      previousSchool: getField(row, ['AsalTK', 'AsalSekolah', 'PreviousSchool']) || '-',
      status: normalizePpdbStatus(getField(row, ['Status'])),
      notes: getField(row, ['Catatan', 'Notes', 'Keterangan']) || '',
    });
  });

  return { items, skipped, errors };
}

export function getTemplateRowsForEntity(entity: BulkEntityType): Record<string, string>[] {
  switch (entity) {
    case 'ekstrakurikuler':
      return ekstrakurikulerToExcelRows([
        {
          id: 'ekstra-contoh-1',
          name: 'Panahan Tradisional',
          category: 'Olahraga Sunnah',
          coach: 'Ustadz Hasan',
          schedule: 'Sabtu, 08.00 – 10.00 WIB',
          description: 'Latihan fokus dan ketangkasan olahraga sunnah panahan.',
          imageUrl: '/src/assets/images/news_pramuka_scout_1797477290108.jpg',
        },
      ]);
    case 'prestasi':
      return prestasiToExcelRows([
        {
          id: 'pres-contoh-1',
          title: 'Juara 1 Olimpiade Sains MI',
          studentOrTeam: 'Nabila Putri (Kelas 5B)',
          level: 'Kabupaten',
          rank: 'Juara 1',
          year: '2026',
          category: 'Akademik',
          description: 'Meraih medali emas tingkat Kabupaten Tegal.',
          imageUrl: '/src/assets/images/news_literasi_library_1797477290483.jpg',
        },
      ]);
    case 'fasilitas':
      return fasilitasToExcelRows([
        {
          id: 'fas-contoh-1',
          name: 'Ruang UKS Sehat Ceria',
          category: 'Kesehatan',
          capacity: '6 Tempat Tidur',
          condition: 'Sangat Baik',
          description: 'Fasilitas layanan kesehatan siswa lengkap dengan kotak P3K.',
          imageUrl: '/src/assets/images/school_building_front_1797477289104.jpg',
        },
      ]);
    case 'guruStaff':
      return guruStaffToExcelRows([
        {
          id: 'gs-contoh-1',
          name: 'Ustadzah Rahmawati, S.Pd.I.',
          role: 'Wali Kelas 2B',
          nip: '19920410 202001 2 003',
          subject: 'Tematik & Bahasa Arab',
          category: 'Guru Kelas',
          education: 'S1 PGMI',
          photoUrl: '',
        },
      ]);
    case 'galeri':
      return galeriToExcelRows([
        {
          id: 'gal-contoh-1',
          title: 'Peringatan Hari Santri Nasional',
          category: 'Keagamaan',
          date: '2026-10-22',
          description: 'Upacara dan pawai ceria siswa MI Nurul Hikmah.',
          imageUrl: '/src/assets/images/news_maulid_nabi_1797477290812.jpg',
        },
      ]);
    case 'ppdb':
      return ppdbToExcelRows([
        {
          id: 'PPDB-2026-101',
          registeredAt: '2026-12-16T08:00:00.000Z',
          fullName: 'Bilqis Khairunnisa',
          nickname: 'Bilqis',
          gender: 'Perempuan',
          birthPlace: 'Tegal',
          birthDate: '2020-05-14',
          nik: '3328015405200001',
          parentName: 'Ahmad Fauzi',
          parentPhone: '081234567890',
          address: 'Desa Dukuhbenda RT 01/RW 02, Kec. Bumijawa, Kab. Tegal',
          previousSchool: 'RA Al-Hidayah Dukuhbenda',
          status: 'Menunggu',
          notes: 'Pendaftar gelombang 1.',
        },
      ]);
  }
}
