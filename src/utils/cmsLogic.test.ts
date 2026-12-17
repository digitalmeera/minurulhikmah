import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MADRASAH_LOGO_DATA_URL,
  filterBerita,
  filterGaleri,
  filterPrestasi,
  formatIndoDateParts,
  getFeaturedPrograms,
  getInitials,
  resolveDataSourceMode,
  resolveSiteLogo,
  sanitizeExternalHref,
  sanitizeMediaUrl,
  validatePpdbSubmission,
} from './cmsLogic';
import { BeritaItem, GaleriItem, PrestasiItem, ProgramBelajarItem } from '../types/cms';

test('sanitizeMediaUrl blocks javascript and html payloads while allowing safe paths and images', () => {
  assert.equal(sanitizeMediaUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeMediaUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(
    sanitizeMediaUrl('data:image/svg+xml;utf8,<svg onload=alert(1)></svg>'),
    ''
  );
  assert.equal(
    sanitizeMediaUrl('/src/assets/images/hero_madrasah_campus_1797477290412.jpg'),
    '/src/assets/images/hero_madrasah_campus_1797477290412.jpg'
  );
  assert.equal(
    sanitizeMediaUrl('https://example.com/logo.png'),
    'https://example.com/logo.png'
  );
  assert.equal(
    sanitizeMediaUrl('data:image/png;base64,iVBORw0KGgo='),
    'data:image/png;base64,iVBORw0KGgo='
  );
});

test('sanitizeExternalHref blocks unsafe protocols', () => {
  assert.equal(sanitizeExternalHref('javascript:void(0)', '#'), '#');
  assert.equal(sanitizeExternalHref('https://maps.google.com/?q=Tegal', '#'), 'https://maps.google.com/?q=Tegal');
});

test('formatIndoDateParts formats ISO dates into Indonesian short and long strings', () => {
  const parts = formatIndoDateParts('2026-12-15');
  assert.equal(parts.day, '15');
  assert.equal(parts.month, 'Des');
  assert.equal(parts.year, '2026');
  assert.equal(parts.shortFull, '15 Des 2026');
  assert.equal(parts.longFull, '15 Desember 2026');
});

test('validatePpdbSubmission validates required fields and Indonesian phone/NIK', () => {
  const invalid = validatePpdbSubmission({
    fullName: 'A',
    nickname: '',
    gender: 'Laki-laki',
    birthPlace: '',
    birthDate: 'invalid',
    nik: '1234',
    parentName: '',
    parentPhone: '123',
    address: 'pendek',
    previousSchool: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.nik);
  assert.ok(invalid.errors.parentPhone);

  const valid = validatePpdbSubmission({
    fullName: 'Ahmad Zaki Pratama',
    nickname: 'Zaki',
    gender: 'Laki-laki',
    birthPlace: 'Tegal',
    birthDate: '2020-05-12',
    nik: '3328011205200001',
    parentName: 'Hendra Pratama',
    parentPhone: '081234567890',
    address: 'Jl. Pendidikan No. 45 Dukuhbenda, Bumijawa',
    previousSchool: 'RA Al-Hidayah',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('filterBerita and filterGaleri filter by search query, category, and agenda mode', () => {
  const berita: BeritaItem[] = [
    {
      id: '1',
      title: 'Peringatan Maulid Nabi',
      date: '2026-12-15',
      category: 'Keagamaan',
      author: 'Admin',
      excerpt: 'Acara maulid di sekolah',
      content: 'Lengkap',
      imageUrl: '/a.jpg',
      isAgenda: false,
    },
    {
      id: '2',
      title: 'Ujian Akhir Semester',
      date: '2026-12-20',
      category: 'Akademik',
      author: 'Admin',
      excerpt: 'Jadwal ujian',
      content: 'Lengkap',
      imageUrl: '/b.jpg',
      isAgenda: true,
    },
  ];
  assert.equal(filterBerita(berita, 'maulid', 'Semua', 'all').length, 1);
  assert.equal(filterBerita(berita, '', 'Semua', 'agenda').length, 1);
  assert.equal(filterBerita(berita, '', 'Keagamaan', 'berita').length, 1);

  const galeri: GaleriItem[] = [
    { id: 'g1', title: 'Pramuka', category: 'Ekstrakurikuler', date: '2026-12-10', description: '', imageUrl: '/1.jpg' },
    { id: 'g2', title: 'Lab Komputer', category: 'Pembelajaran', date: '2026-12-08', description: '', imageUrl: '/2.jpg' },
  ];
  assert.equal(filterGaleri(galeri, 'Semua').length, 2);
  assert.equal(filterGaleri(galeri, 'Pembelajaran').length, 1);
});

test('resolveSiteLogo and resolveDataSourceMode handle defaults and GAS URL validation', () => {
  const def = resolveSiteLogo(null);
  assert.equal(def.logoUrl, DEFAULT_MADRASAH_LOGO_DATA_URL);
  assert.equal(def.faviconUrl, DEFAULT_MADRASAH_LOGO_DATA_URL);

  const custom = resolveSiteLogo({ logoUrl: 'https://cdn.example.com/logo.png' });
  assert.equal(custom.logoUrl, 'https://cdn.example.com/logo.png');
  assert.equal(custom.faviconUrl, 'https://cdn.example.com/logo.png');

  assert.equal(resolveDataSourceMode(true, 'https://script.google.com/macros/s/abc/exec'), 'preview');
  assert.equal(resolveDataSourceMode(false, 'https://script.google.com/macros/s/abc/exec'), 'spreadsheet');
  assert.equal(resolveDataSourceMode(false, 'https://evil.example.com/exec'), 'preview');
  assert.equal(getInitials('Ustadz Ahmad Fauzi'), 'UA');
});

test('getFeaturedPrograms and filterPrestasi return accurate subsets', () => {
  const programs: ProgramBelajarItem[] = [
    {
      id: 'p1',
      title: 'Tahfidz Al-Quran',
      category: 'Keagamaan',
      schedule: 'Harian',
      description: 'Hafalan Juz 30',
      highlights: [],
      imageUrl: '/a.jpg',
      isFeatured: true,
    },
    {
      id: 'p2',
      title: 'Kurikulum Reguler',
      category: 'Inti',
      schedule: 'Harian',
      description: 'Mapel Umum',
      highlights: [],
      imageUrl: '/b.jpg',
      isFeatured: false,
    },
  ];
  assert.equal(getFeaturedPrograms(programs).length, 1);
  assert.equal(getFeaturedPrograms(programs)[0].id, 'p1');

  const prestasi: PrestasiItem[] = [
    {
      id: 'pr1',
      title: 'Juara 1 KSM Matematika',
      studentOrTeam: 'Rizky Ramadhan',
      level: 'Kabupaten',
      rank: 'Juara 1',
      year: '2026',
      category: 'Akademik',
      description: 'Kompetisi Sains Madrasah',
      imageUrl: '/p1.jpg',
    },
    {
      id: 'pr2',
      title: 'Juara 2 Festival Hadroh',
      studentOrTeam: 'Tim Al-Hikmah',
      level: 'Provinsi',
      rank: 'Juara 2',
      year: '2025',
      category: 'Seni Islami',
      description: 'Festival Rebana',
      imageUrl: '/p2.jpg',
    },
  ];
  assert.equal(filterPrestasi(prestasi, 'Kabupaten', '').length, 1);
  assert.equal(filterPrestasi(prestasi, 'Semua', 'hadroh').length, 1);
});

import { buildPpdbWhatsappUrl, normalizeIndonesianPhone } from './cmsLogic';

test('normalizeIndonesianPhone and buildPpdbWhatsappUrl format Indonesian WA links properly', () => {
  assert.equal(normalizeIndonesianPhone('0812-3456-7890'), '6281234567890');
  assert.equal(normalizeIndonesianPhone('+62 856 7890 1234'), '6285678901234');
  assert.equal(normalizeIndonesianPhone('8123456789'), '628123456789');
  assert.equal(normalizeIndonesianPhone('123'), '');

  const url = buildPpdbWhatsappUrl(
    {
      id: 'PPDB-2026-001',
      fullName: 'Muhammad Alif',
      parentName: 'Budi Santoso',
      parentPhone: '081234567801',
      status: 'Diterima',
    },
    'MI Nurul Hikmah Dukuhbenda'
  );
  assert.ok(url.startsWith('https://wa.me/6281234567801?text='));
  assert.ok(url.includes(encodeURIComponent('PPDB-2026-001')));
  assert.ok(url.includes(encodeURIComponent('Muhammad Alif')));
});
