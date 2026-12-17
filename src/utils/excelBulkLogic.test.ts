import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExcelWorkbookBuffer,
  ekstrakurikulerToExcelRows,
  fasilitasToExcelRows,
  galeriToExcelRows,
  getTemplateRowsForEntity,
  guruStaffToExcelRows,
  normalizeHeaderKey,
  parseEkstrakurikulerImport,
  parseExcelBuffer,
  parseFasilitasImport,
  parseGaleriImport,
  parseGuruStaffImport,
  parsePrestasiImport,
  prestasiToExcelRows,
} from './excelBulkLogic';

test('normalizeHeaderKey normalizes mixed casing, spaces, and punctuation', () => {
  assert.equal(normalizeHeaderKey('Image URL'), 'imageurl');
  assert.equal(normalizeHeaderKey('  Peraih / Tim  '), 'peraihtim');
  assert.equal(normalizeHeaderKey('Nama Lengkap'), 'namalengkap');
});

test('Excel round-trip export & import works for all 5 CMS entities', () => {
  // 1. Ekstrakurikuler
  const eksRows = ekstrakurikulerToExcelRows([
    {
      id: 'e1',
      name: 'Kaligrafi Islam',
      category: 'Seni',
      coach: 'Ustadz Ali',
      schedule: 'Sabtu 13.00',
      description: 'Menulis indah huruf Arab',
      imageUrl: '/src/assets/images/news_maulid_nabi_1797477290812.jpg',
    },
  ]);
  const eksParsed = parseEkstrakurikulerImport(
    parseExcelBuffer(buildExcelWorkbookBuffer(eksRows, 'Ekstrakulikuler')),
    1000
  );
  assert.equal(eksParsed.items.length, 1);
  assert.equal(eksParsed.items[0].name, 'Kaligrafi Islam');
  assert.equal(eksParsed.skipped, 0);

  // 2. Prestasi
  const presRows = prestasiToExcelRows([
    {
      id: 'p1',
      title: 'Juara 1 KSM IPA',
      studentOrTeam: 'Zaidan',
      level: 'Provinsi',
      rank: 'Juara 1',
      year: '2026',
      category: 'Sains',
      description: 'Tingkat Jawa Tengah',
      imageUrl: 'https://example.com/foto.jpg',
    },
  ]);
  const presParsed = parsePrestasiImport(
    parseExcelBuffer(buildExcelWorkbookBuffer(presRows, 'Prestasi')),
    1000
  );
  assert.equal(presParsed.items.length, 1);
  assert.equal(presParsed.items[0].level, 'Provinsi');
  assert.equal(presParsed.items[0].imageUrl, 'https://example.com/foto.jpg');

  // 3. Fasilitas
  const fasRows = fasilitasToExcelRows([
    {
      id: 'f1',
      name: 'Lab Sains',
      category: 'Akademik',
      capacity: '32 Siswa',
      condition: 'Baik',
      description: 'Alat peraga lengkap',
      imageUrl: '/img/lab.jpg',
    },
  ]);
  const fasParsed = parseFasilitasImport(
    parseExcelBuffer(buildExcelWorkbookBuffer(fasRows, 'Fasilitas')),
    1000
  );
  assert.equal(fasParsed.items.length, 1);
  assert.equal(fasParsed.items[0].capacity, '32 Siswa');

  // 4. Guru & Staff
  const gsRows = guruStaffToExcelRows([
    {
      id: 'g1',
      name: 'Ibu Khadijah, S.Pd.',
      role: 'Wali Kelas 3A',
      nip: '19900101',
      subject: 'Tematik',
      category: 'Guru Kelas',
      education: 'S1 PGMI',
      photoUrl: '',
    },
  ]);
  const gsParsed = parseGuruStaffImport(
    parseExcelBuffer(buildExcelWorkbookBuffer(gsRows, 'GuruStaff')),
    1000
  );
  assert.equal(gsParsed.items.length, 1);
  assert.equal(gsParsed.items[0].category, 'Guru Kelas');

  // 5. Galeri Foto
  const galRows = galeriToExcelRows([
    {
      id: 'gal1',
      title: 'Upacara Bendera',
      category: 'Kegiatan',
      date: '2026-08-17',
      description: 'HUT RI ke-81',
      imageUrl: '/img/upacara.jpg',
    },
  ]);
  const galParsed = parseGaleriImport(
    parseExcelBuffer(buildExcelWorkbookBuffer(galRows, 'GaleriFoto')),
    1000
  );
  assert.equal(galParsed.items.length, 1);
  assert.equal(galParsed.items[0].date, '2026-08-17');
});

test('parseImport skips empty required rows and sanitizes dangerous URLs', () => {
  const res = parseGaleriImport(
    [
      { Judul: '', ImageURL: 'https://example.com/a.jpg' },
      { Judul: 'Valid Item', ImageURL: 'javascript:alert(1)' },
    ],
    500
  );
  assert.equal(res.skipped, 1);
  assert.equal(res.errors.length, 1);
  assert.equal(res.items.length, 1);
  assert.ok(res.items[0].imageUrl.startsWith('/src/assets/'));

  assert.equal(getTemplateRowsForEntity('ekstrakurikuler').length, 1);
  assert.equal(getTemplateRowsForEntity('prestasi').length, 1);
  assert.equal(getTemplateRowsForEntity('fasilitas').length, 1);
  assert.equal(getTemplateRowsForEntity('guruStaff').length, 1);
  assert.equal(getTemplateRowsForEntity('galeri').length, 1);
  assert.equal(getTemplateRowsForEntity('ppdb').length, 1);
});

import { parsePpdbImport, ppdbToExcelRows } from './excelBulkLogic';

test('Excel round-trip export & import works for PPDB registrations', () => {
  const ppdbRows = ppdbToExcelRows([
    {
      id: 'PPDB-2026-099',
      registeredAt: '2026-12-15T08:00:00.000Z',
      fullName: 'Farhan Abdillah',
      nickname: 'Farhan',
      gender: 'Laki-laki',
      birthPlace: 'Tegal',
      birthDate: '2020-04-10',
      nik: '3328011004200001',
      parentName: 'Hendra Wijaya',
      parentPhone: '081298765432',
      address: 'Desa Dukuhbenda RT 03/RW 01, Bumijawa',
      previousSchool: 'RA Muslimat',
      status: 'Diterima',
      notes: 'Berkas lengkap',
    },
  ]);

  const parsed = parsePpdbImport(
    parseExcelBuffer(buildExcelWorkbookBuffer(ppdbRows, 'DaftarPPDB')),
    2000
  );
  assert.equal(parsed.skipped, 0);
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.items[0].id, 'PPDB-2026-099');
  assert.equal(parsed.items[0].fullName, 'Farhan Abdillah');
  assert.equal(parsed.items[0].status, 'Diterima');
  assert.equal(parsed.items[0].parentPhone, '081298765432');
});
