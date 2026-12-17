/**
 * Pengaturan mode sumber data aplikasi.
 * - IS_PREVIEW = true  -> Menggunakan data dummy/lokal yang tersimpan di server/memory.
 * - IS_PREVIEW = false -> Mengambil dan menyimpan data asli dari Google Spreadsheet (code.gs).
 *
 * Anda juga dapat mengubah pengaturan ini langsung melalui Dashboard Admin > Spreadsheet & Akun.
 */
export const IS_PREVIEW = false;

export type PageId =
  | 'beranda'
  | 'tentang-kami'
  | 'kepala-madrasah'
  | 'visi-misi'
  | 'program-belajar'
  | 'ekstrakurikuler'
  | 'prestasi'
  | 'info'
  | 'berita-agenda'
  | 'fasilitas'
  | 'guru-staff'
  | 'galeri'
  | 'ppdb'
  | 'login'
  | 'dashboard';

export const PAGE_ROUTES: Record<PageId, string> = {
  beranda: '/index.html',
  'tentang-kami': '/tentang-kami.html',
  'kepala-madrasah': '/kepala-madrasah.html',
  'visi-misi': '/visi-misi.html',
  'program-belajar': '/program-belajar.html',
  ekstrakurikuler: '/ekstrakurikuler.html',
  prestasi: '/prestasi.html',
  info: '/info.html',
  'berita-agenda': '/berita-agenda.html',
  fasilitas: '/fasilitas.html',
  'guru-staff': '/guru-staff.html',
  galeri: '/galeri.html',
  ppdb: '/ppdb.html',
  login: '/login.html',
  dashboard: '/dashboard.html',
};
