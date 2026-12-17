/**
 * ============================================================================
 * GOOGLE APPS SCRIPT BACKEND (code.gs)
 * Website & CMS Admin MI Nurul Hikmah Dukuhbenda
 * ============================================================================
 * Seluruh 16 Sheet pada Spreadsheet diselaraskan 1:1 dengan menu Dashboard Admin CMS:
 * 1.  PPDB            : Daftar pendaftar PPDB Online (Menu: Daftar PPDB)
 * 2.  PPDBOnline      : Pengaturan formulir, syarat, alur & brosur (Menu: PPDB Online)
 * 3.  SiteConfig      : Konten Beranda, Tentang Kami, Logo & Identitas, Footer & Lokasi
 * 4.  PilarBeranda    : 4 Pilar Unggulan Beranda / RCTI (Menu: Kontent Beranda)
 * 5.  KepalaMadrasah  : Profil & sambutan Kepala Madrasah (Menu: Profil > Kepala Madrasah)
 * 6.  VisiMisi        : Visi, Misi, Tujuan & Nilai RCTI (Menu: Profil > Visi & Misi)
 * 7.  ProgramBelajar  : Program belajar & Program Unggulan (Menu: Akademik > Program Belajar)
 * 8.  Ekstrakulikuler : Daftar kegiatan ekstrakurikuler (Menu: Akademik > Ekstrakulikuler)
 * 9.  Prestasi        : Daftar prestasi & kejuaraan siswa (Menu: Akademik > Prestasi)
 * 10. InfoAkademik    : Kalender, jadwal, tata tertib & pengumuman (Menu: Akademik > Info)
 * 11. BeritaAgenda    : Artikel berita blog & agenda madrasah (Menu: Berita & Agenda)
 * 12. Fasilitas       : Daftar sarana & prasarana madrasah (Menu: Fasilitas)
 * 13. GuruStaff       : Daftar dewan guru, wali kelas & staff (Menu: Guru & Staff)
 * 14. GaleriFoto      : Dokumentasi galeri foto kegiatan (Menu: Galeri Foto)
 * 15. CmsDataStore    : Penyimpanan JSON terstruktur untuk sinkronisasi cepat
 * 16. AdminAuth       : Kredensial admin terenkripsi (Salt + Iterated SHA-256)
 *
 * Cara Penggunaan:
 * 1. Buka Google Spreadsheet baru di Google Drive Anda.
 * 2. Klik menu Ekstensi (Extensions) > Apps Script.
 * 3. Hapus semua kode bawaan, lalu tempel (paste) seluruh isi file code.gs ini.
 * 4. Simpan proyek (Ctrl+S), pilih fungsi "setupSpreadsheet" di toolbar atas,
 *    lalu klik "Run" (Jalankan) satu kali.
 *    -> Semua 16 sheet akan dibuat OTOMATIS beserta DATA DUMMY contohnya!
 *    (Jika ingin mereset ulang seluruh sheet ke data dummy awal, jalankan "resetAndSeedDummyData").
 * 5. Klik "Deploy" > "New deployment" > Type: "Web app":
 *    - Description: CMS MI Nurul Hikmah v3
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Salin Web App URL yang muncul, lalu masukkan ke Dashboard Admin >
 *    Spreadsheet & Akun dan ubah IS_PREVIEW menjadi false.
 * ============================================================================
 */

var SHEET_NAMES = {
  PPDB: 'PPDB',
  PPDB_CONFIG: 'PPDBOnline',
  SITE_CONFIG: 'SiteConfig',
  PILAR_BERANDA: 'PilarBeranda',
  KEPALA_MADRASAH: 'KepalaMadrasah',
  VISI_MISI: 'VisiMisi',
  PROGRAM_BELAJAR: 'ProgramBelajar',
  EKSTRAKURIKULER: 'Ekstrakulikuler',
  PRESTASI: 'Prestasi',
  INFO_AKADEMIK: 'InfoAkademik',
  BERITA_AGENDA: 'BeritaAgenda',
  FASILITAS: 'Fasilitas',
  GURU_STAFF: 'GuruStaff',
  GALERI_FOTO: 'GaleriFoto',
  CMS_JSON: 'CmsDataStore',
  ADMIN_AUTH: 'AdminAuth'
};

var TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 jam

function getSecretKey_() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('CMS_HMAC_SECRET');
  if (!secret) {
    secret = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty('CMS_HMAC_SECRET', secret);
  }
  return secret;
}

function sha256Hex_(input) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    input,
    Utilities.Charset.UTF_8
  );
  return bytes
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? '0' + v : v;
    })
    .join('');
}

function hmacHex_(message, secret) {
  var sig = Utilities.computeHmacSha256Signature(message, secret);
  return sig
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? '0' + v : v;
    })
    .join('');
}

function constantTimeEqual_(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function hashPassword_(password, salt) {
  var current = salt + ':' + password;
  for (var i = 0; i < 1000; i++) {
    current = sha256Hex_(current + ':' + salt);
  }
  return current;
}

function createToken_(username) {
  var payload = {
    u: username,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS
  };
  var encoded = Utilities.base64EncodeWebSafe(JSON.stringify(payload));
  var sig = hmacHex_(encoded, getSecretKey_());
  return encoded + '.' + sig;
}

function verifyToken_(token) {
  if (!token || token.indexOf('.') === -1) return null;
  var parts = token.split('.');
  if (parts.length !== 2) return null;
  var encoded = parts[0];
  var sig = parts[1];
  var expectedSig = hmacHex_(encoded, getSecretKey_());
  if (!constantTimeEqual_(sig, expectedSig)) return null;
  try {
    var jsonStr = Utilities.newBlob(Utilities.base64DecodeWebSafe(encoded)).getDataAsString();
    var payload = JSON.parse(jsonStr);
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch (err) {
    return null;
  }
}

function jsonOutput_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Jalankan fungsi ini SEKALI dari editor Apps Script untuk:
 * 1) Membuat seluruh 16 tab sheet sesuai menu Dashboard Admin CMS
 * 2) Mengisi otomatis data dummy contoh ke setiap sheet apabila masih kosong
 */
function setupSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  createAllSheets_(ss);
  getSecretKey_();
  var seeded = seedDefaultDummyDataIfEmpty_(ss);
  return seeded
    ? 'Seluruh 16 sheet CMS berhasil disiapkan & diisi otomatis dengan data dummy contoh!'
    : 'Seluruh 16 sheet CMS sudah siap (data yang ada tetap dipertahankan).';
}

/**
 * Jalankan fungsi ini secara manual jika ingin mereset ulang seluruh isi konten sheet
 * (kecuali AdminAuth) kembali ke data dummy awal.
 */
function resetAndSeedDummyData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  createAllSheets_(ss);
  getSecretKey_();
  writeAllCmsData_(getDefaultDummyData_());
  return 'Seluruh sheet konten & PPDB berhasil direset ke data dummy awal!';
}

function createAllSheets_(ss) {
  ensureSheet_(ss, SHEET_NAMES.PPDB, [
    'ID',
    'WaktuDaftar',
    'NamaLengkap',
    'NamaPanggilan',
    'JenisKelamin',
    'TempatLahir',
    'TanggalLahir',
    'NIK',
    'NamaOrangTua',
    'NoTelepon',
    'Alamat',
    'AsalTK',
    'Status',
    'Catatan'
  ]);
  ensureSheet_(ss, SHEET_NAMES.PPDB_CONFIG, ['Key', 'Value', 'UpdatedAt']);
  ensureSheet_(ss, SHEET_NAMES.SITE_CONFIG, ['Key', 'Value', 'UpdatedAt']);
  ensureSheet_(ss, SHEET_NAMES.PILAR_BERANDA, ['ID', 'Judul', 'Subjudul', 'Ikon', 'Aksen']);
  ensureSheet_(ss, SHEET_NAMES.KEPALA_MADRASAH, ['Key', 'Value', 'UpdatedAt']);
  ensureSheet_(ss, SHEET_NAMES.VISI_MISI, ['Tipe', 'Kode', 'Judul', 'Isi']);
  ensureSheet_(ss, SHEET_NAMES.PROGRAM_BELAJAR, [
    'ID',
    'Judul',
    'Kategori',
    'Jadwal',
    'Deskripsi',
    'Keunggulan',
    'ImageURL',
    'ProgramUnggulan'
  ]);
  ensureSheet_(ss, SHEET_NAMES.EKSTRAKURIKULER, [
    'ID',
    'Nama',
    'Kategori',
    'Pembina',
    'Jadwal',
    'Deskripsi',
    'ImageURL'
  ]);
  ensureSheet_(ss, SHEET_NAMES.PRESTASI, [
    'ID',
    'Judul',
    'PeraihTim',
    'Tingkat',
    'Peringkat',
    'Tahun',
    'Kategori',
    'Deskripsi',
    'ImageURL'
  ]);
  ensureSheet_(ss, SHEET_NAMES.INFO_AKADEMIK, [
    'ID',
    'Judul',
    'Tanggal',
    'Kategori',
    'Ringkasan',
    'Detail'
  ]);
  ensureSheet_(ss, SHEET_NAMES.BERITA_AGENDA, [
    'ID',
    'Judul',
    'Tanggal',
    'Kategori',
    'Penulis',
    'Ringkasan',
    'Konten',
    'ImageURL',
    'IsAgenda',
    'WaktuAgenda',
    'LokasiAgenda'
  ]);
  ensureSheet_(ss, SHEET_NAMES.FASILITAS, [
    'ID',
    'Nama',
    'Kategori',
    'Kapasitas',
    'Kondisi',
    'Deskripsi',
    'ImageURL'
  ]);
  ensureSheet_(ss, SHEET_NAMES.GURU_STAFF, [
    'ID',
    'Nama',
    'Jabatan',
    'NIP',
    'MapelBidang',
    'Kategori',
    'Pendidikan',
    'PhotoURL'
  ]);
  ensureSheet_(ss, SHEET_NAMES.GALERI_FOTO, [
    'ID',
    'Judul',
    'Kategori',
    'Tanggal',
    'Deskripsi',
    'ImageURL'
  ]);
  ensureSheet_(ss, SHEET_NAMES.CMS_JSON, ['Section', 'JsonPayload', 'UpdatedAt']);
  ensureSheet_(ss, SHEET_NAMES.ADMIN_AUTH, ['Username', 'Salt', 'PasswordHash', 'UpdatedAt']);
}

function seedDefaultDummyDataIfEmpty_(ss) {
  var storeSheet = ss.getSheetByName(SHEET_NAMES.CMS_JSON);
  var siteSheet = ss.getSheetByName(SHEET_NAMES.SITE_CONFIG);
  var hasContent =
    (storeSheet && storeSheet.getLastRow() >= 2) ||
    (siteSheet && siteSheet.getLastRow() >= 2);

  if (!hasContent) {
    writeAllCmsData_(getDefaultDummyData_());
    return true;
  }

  // Jika CmsDataStore sudah ada tetapi tab PPDB masih kosong, isi contoh pendaftar
  var ppdbSheet = ss.getSheetByName(SHEET_NAMES.PPDB);
  if (ppdbSheet && ppdbSheet.getLastRow() < 2) {
    var dummy = getDefaultDummyData_();
    writePpdbRegistrationsSheet_(ss, dummy.ppdbRegistrations);
  }
  return false;
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet
      .getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#15803d')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet
      .getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#15803d')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function replaceSheetRows_(ss, name, headers, rows) {
  var sheet = ensureSheet_(ss, name, headers);
  if (sheet.getLastRow() >= 2) {
    sheet
      .getRange(2, 1, sheet.getLastRow() - 1, Math.max(headers.length, sheet.getLastColumn()))
      .clearContent();
  }
  if (rows && rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'getAllData';
  try {
    if (action === 'ping') {
      return jsonOutput_({
        ok: true,
        message: 'Spreadsheet Backend Aktif (v3 Auto-Seed 16 Sheet Sinkron)'
      });
    }
    if (action === 'authStatus') {
      return jsonOutput_({ ok: true, needsSetup: !hasAdminUser_() });
    }
    if (action === 'getAllData') {
      return jsonOutput_({ ok: true, data: readAllCmsData_() });
    }
    return jsonOutput_({ ok: false, error: 'Aksi GET tidak dikenal' });
  } catch (err) {
    return jsonOutput_({ ok: false, error: err.message || String(err) });
  }
}

function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    }
    var action = body.action || '';

    if (action === 'setupAdmin') {
      if (hasAdminUser_()) {
        return jsonOutput_({ ok: false, error: 'Akun admin sudah terdaftar.' });
      }
      var username = String(body.username || '').trim();
      var password = String(body.password || '');
      if (username.length < 3 || password.length < 6) {
        return jsonOutput_({
          ok: false,
          error: 'Username min. 3 karakter dan password min. 6 karakter.'
        });
      }
      saveAdminUser_(username, password);
      var setupToken = createToken_(username);
      return jsonOutput_({ ok: true, username: username, token: setupToken });
    }

    if (action === 'login') {
      var u = String(body.username || '').trim();
      var p = String(body.password || '');
      if (!hasAdminUser_()) {
        return jsonOutput_({
          ok: false,
          needsSetup: true,
          error: 'Belum ada akun admin terdaftar di sheet AdminAuth. Silakan buat akun admin pertama.'
        });
      }
      if (!verifyAdminLogin_(u, p)) {
        return jsonOutput_({ ok: false, error: 'Username atau password salah.' });
      }
      return jsonOutput_({ ok: true, username: u, token: createToken_(u) });
    }

    if (action === 'submitPpdb') {
      var entry = savePpdbEntry_(body.entry || {});
      return jsonOutput_({ ok: true, entry: entry });
    }

    var authUser = verifyToken_(body.token);
    if (!authUser) {
      return jsonOutput_({
        ok: false,
        error: 'Sesi tidak valid atau telah berakhir. Silakan login ulang.'
      });
    }

    if (action === 'verifyToken') {
      return jsonOutput_({ ok: true, username: authUser.u });
    }

    if (action === 'saveAllData') {
      writeAllCmsData_(body.data || {});
      return jsonOutput_({ ok: true, data: readAllCmsData_() });
    }

    if (action === 'updatePpdbStatus') {
      updatePpdbRow_(body.id, body.status, body.notes);
      return jsonOutput_({ ok: true });
    }

    if (action === 'deletePpdb') {
      deletePpdbRow_(body.id);
      return jsonOutput_({ ok: true });
    }

    if (action === 'changeCredentials') {
      var currentPass = String(body.currentPassword || '');
      if (!verifyAdminLogin_(authUser.u, currentPass)) {
        return jsonOutput_({ ok: false, error: 'Password saat ini tidak cocok.' });
      }
      var newUsername = String(body.newUsername || authUser.u).trim();
      var newPassword = String(body.newPassword || '');
      if (newUsername.length < 3 || newPassword.length < 6) {
        return jsonOutput_({
          ok: false,
          error: 'Username min. 3 karakter dan password min. 6 karakter.'
        });
      }
      saveAdminUser_(newUsername, newPassword);
      return jsonOutput_({ ok: true, username: newUsername, token: createToken_(newUsername) });
    }

    return jsonOutput_({ ok: false, error: 'Aksi POST tidak dikenal' });
  } catch (err) {
    return jsonOutput_({ ok: false, error: err.message || String(err) });
  }
}

function hasAdminUser_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.ADMIN_AUTH);
  if (!sheet) return false;
  return sheet.getLastRow() >= 2;
}

function saveAdminUser_(username, password) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ensureSheet_(ss, SHEET_NAMES.ADMIN_AUTH, [
    'Username',
    'Salt',
    'PasswordHash',
    'UpdatedAt'
  ]);
  var salt = Utilities.getUuid().replace(/-/g, '');
  var hash = hashPassword_(password, salt);
  if (sheet.getLastRow() >= 2) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).clearContent();
  }
  sheet.getRange(2, 1, 1, 4).setValues([[username, salt, hash, new Date().toISOString()]]);
}

function verifyAdminLogin_(username, password) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.ADMIN_AUTH);
  if (!sheet || sheet.getLastRow() < 2) return false;
  var row = sheet.getRange(2, 1, 1, 3).getValues()[0];
  var storedUser = String(row[0] || '');
  var salt = String(row[1] || '');
  var storedHash = String(row[2] || '');
  if (!constantTimeEqual_(username, storedUser)) return false;
  var candidateHash = hashPassword_(password, salt);
  return constantTimeEqual_(candidateHash, storedHash);
}

function readKeyValueSheet_(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  var obj = {};
  var count = 0;
  rows.forEach(function (r) {
    var key = String(r[0] || '').trim();
    if (!key) return;
    count++;
    var val = r[1];
    if (typeof val === 'string' && (val.charAt(0) === '[' || val.charAt(0) === '{')) {
      try {
        obj[key] = JSON.parse(val);
        return;
      } catch (e) {}
    }
    if (val === 'true' || val === true) obj[key] = true;
    else if (val === 'false' || val === false) obj[key] = false;
    else obj[key] = String(val == null ? '' : val);
  });
  return count > 0 ? obj : null;
}

function readTableRows_(ss, sheetName, colCount) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet
    .getRange(2, 1, sheet.getLastRow() - 1, colCount)
    .getValues()
    .filter(function (r) {
      return Boolean(r[0] || r[1]);
    });
}

function parseBool_(val) {
  return val === true || String(val).toLowerCase() === 'true' || String(val).toLowerCase() === 'ya';
}

function readAllCmsData_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var storeSheet = ss.getSheetByName(SHEET_NAMES.CMS_JSON);
  var result = {};

  if (storeSheet && storeSheet.getLastRow() >= 2) {
    var rows = storeSheet.getRange(2, 1, storeSheet.getLastRow() - 1, 2).getValues();
    rows.forEach(function (row) {
      var section = String(row[0] || '');
      var raw = String(row[1] || '');
      if (section && raw) {
        try {
          result[section] = JSON.parse(raw);
        } catch (e) {}
      }
    });
  }

  // Fallback pembacaan langsung dari masing-masing tab sheet jika belum ada di CmsDataStore
  if (!result.siteConfig) {
    var sc = readKeyValueSheet_(ss, SHEET_NAMES.SITE_CONFIG);
    if (sc) result.siteConfig = sc;
  }
  if (!result.ppdbConfig) {
    var pc = readKeyValueSheet_(ss, SHEET_NAMES.PPDB_CONFIG);
    if (pc) result.ppdbConfig = pc;
  }
  if (!result.kepalaMadrasah) {
    var km = readKeyValueSheet_(ss, SHEET_NAMES.KEPALA_MADRASAH);
    if (km) result.kepalaMadrasah = km;
  }
  if (!result.pillars) {
    var pRows = readTableRows_(ss, SHEET_NAMES.PILAR_BERANDA, 5);
    if (pRows.length > 0) {
      result.pillars = pRows.map(function (r) {
        return {
          id: String(r[0]),
          title: String(r[1]),
          subtitle: String(r[2]),
          icon: String(r[3] || 'mosque'),
          accent: String(r[4] || 'green')
        };
      });
    }
  }
  if (!result.visiMisi) {
    var vmRows = readTableRows_(ss, SHEET_NAMES.VISI_MISI, 4);
    if (vmRows.length > 0) {
      var vm = { visi: '', misi: [], tujuan: [], rctiValues: [] };
      vmRows.forEach(function (r) {
        var tipe = String(r[0]).toLowerCase();
        if (tipe === 'visi') vm.visi = String(r[3] || '');
        else if (tipe === 'misi') vm.misi.push(String(r[3] || ''));
        else if (tipe === 'tujuan') vm.tujuan.push(String(r[3] || ''));
        else if (tipe === 'rcti') {
          vm.rctiValues.push({
            code: String(r[1] || ''),
            title: String(r[2] || ''),
            description: String(r[3] || '')
          });
        }
      });
      result.visiMisi = vm;
    }
  }
  if (!result.programBelajar) {
    var progRows = readTableRows_(ss, SHEET_NAMES.PROGRAM_BELAJAR, 8);
    if (progRows.length > 0) {
      result.programBelajar = progRows.map(function (r) {
        return {
          id: String(r[0]),
          title: String(r[1]),
          category: String(r[2]),
          schedule: String(r[3]),
          description: String(r[4]),
          highlights: String(r[5] || '')
            .split('\n')
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean),
          imageUrl: String(r[6] || ''),
          isFeatured: parseBool_(r[7])
        };
      });
    }
  }
  if (!result.ekstrakurikuler) {
    var eksRows = readTableRows_(ss, SHEET_NAMES.EKSTRAKURIKULER, 7);
    if (eksRows.length > 0) {
      result.ekstrakurikuler = eksRows.map(function (r) {
        return {
          id: String(r[0]),
          name: String(r[1]),
          category: String(r[2]),
          coach: String(r[3]),
          schedule: String(r[4]),
          description: String(r[5]),
          imageUrl: String(r[6] || '')
        };
      });
    }
  }
  if (!result.prestasi) {
    var presRows = readTableRows_(ss, SHEET_NAMES.PRESTASI, 9);
    if (presRows.length > 0) {
      result.prestasi = presRows.map(function (r) {
        return {
          id: String(r[0]),
          title: String(r[1]),
          studentOrTeam: String(r[2]),
          level: String(r[3] || 'Kabupaten'),
          rank: String(r[4]),
          year: String(r[5]),
          category: String(r[6]),
          description: String(r[7]),
          imageUrl: String(r[8] || '')
        };
      });
    }
  }
  if (!result.infoAkademik) {
    var infoRows = readTableRows_(ss, SHEET_NAMES.INFO_AKADEMIK, 6);
    if (infoRows.length > 0) {
      result.infoAkademik = infoRows.map(function (r) {
        return {
          id: String(r[0]),
          title: String(r[1]),
          date: String(r[2]),
          category: String(r[3] || 'Pengumuman'),
          summary: String(r[4]),
          details: String(r[5])
        };
      });
    }
  }
  if (!result.berita) {
    var bRows = readTableRows_(ss, SHEET_NAMES.BERITA_AGENDA, 11);
    if (bRows.length === 0) bRows = readTableRows_(ss, 'Berita', 11);
    if (bRows.length > 0) {
      result.berita = bRows.map(function (r) {
        return {
          id: String(r[0]),
          title: String(r[1]),
          date: String(r[2]),
          category: String(r[3]),
          author: String(r[4]),
          excerpt: String(r[5]),
          content: String(r[6]),
          imageUrl: String(r[7] || ''),
          isAgenda: parseBool_(r[8]),
          eventTime: String(r[9] || ''),
          eventLocation: String(r[10] || '')
        };
      });
    }
  }
  if (!result.fasilitas) {
    var fasRows = readTableRows_(ss, SHEET_NAMES.FASILITAS, 7);
    if (fasRows.length > 0) {
      result.fasilitas = fasRows.map(function (r) {
        return {
          id: String(r[0]),
          name: String(r[1]),
          category: String(r[2]),
          capacity: String(r[3]),
          condition: String(r[4]),
          description: String(r[5]),
          imageUrl: String(r[6] || '')
        };
      });
    }
  }
  if (!result.guruStaff) {
    var gsRows = readTableRows_(ss, SHEET_NAMES.GURU_STAFF, 8);
    if (gsRows.length > 0) {
      result.guruStaff = gsRows.map(function (r) {
        return {
          id: String(r[0]),
          name: String(r[1]),
          role: String(r[2]),
          nip: String(r[3]),
          subject: String(r[4]),
          category: String(r[5] || 'Guru Kelas'),
          education: String(r[6]),
          photoUrl: String(r[7] || '')
        };
      });
    }
  }
  if (!result.galeri) {
    var gRows = readTableRows_(ss, SHEET_NAMES.GALERI_FOTO, 6);
    if (gRows.length === 0) gRows = readTableRows_(ss, 'Galeri', 6);
    if (gRows.length > 0) {
      result.galeri = gRows.map(function (r) {
        return {
          id: String(r[0]),
          title: String(r[1]),
          category: String(r[2]),
          date: String(r[3]),
          description: String(r[4]),
          imageUrl: String(r[5] || '')
        };
      });
    }
  }

  // Selalu sinkronkan pendaftar PPDB dari sheet PPDB secara real-time
  var ppdbSheet = ss.getSheetByName(SHEET_NAMES.PPDB);
  if (ppdbSheet && ppdbSheet.getLastRow() >= 2) {
    var pRows = ppdbSheet.getRange(2, 1, ppdbSheet.getLastRow() - 1, 14).getValues();
    result.ppdbRegistrations = pRows
      .filter(function (r) {
        return Boolean(r[0]);
      })
      .map(function (r) {
        return {
          id: String(r[0]),
          registeredAt: String(r[1]),
          fullName: String(r[2]),
          nickname: String(r[3]),
          gender: String(r[4]),
          birthPlace: String(r[5]),
          birthDate: String(r[6]),
          nik: String(r[7]),
          parentName: String(r[8]),
          parentPhone: String(r[9]),
          address: String(r[10]),
          previousSchool: String(r[11]),
          status: String(r[12] || 'Menunggu'),
          notes: String(r[13] || '')
        };
      });
  }

  return result;
}

function writePpdbRegistrationsSheet_(ss, list) {
  if (!Array.isArray(list)) return;
  replaceSheetRows_(
    ss,
    SHEET_NAMES.PPDB,
    [
      'ID',
      'WaktuDaftar',
      'NamaLengkap',
      'NamaPanggilan',
      'JenisKelamin',
      'TempatLahir',
      'TanggalLahir',
      'NIK',
      'NamaOrangTua',
      'NoTelepon',
      'Alamat',
      'AsalTK',
      'Status',
      'Catatan'
    ],
    list.map(function (r) {
      return [
        r.id || '',
        r.registeredAt || '',
        r.fullName || '',
        r.nickname || '',
        r.gender || 'Laki-laki',
        r.birthPlace || '',
        r.birthDate || '',
        r.nik || '',
        r.parentName || '',
        r.parentPhone || '',
        r.address || '',
        r.previousSchool || '',
        r.status || 'Menunggu',
        r.notes || ''
      ];
    })
  );
}

function writeAllCmsData_(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var now = new Date().toISOString();

  // 1. Simpan payload canonical JSON pada CmsDataStore
  var storeSheet = ensureSheet_(ss, SHEET_NAMES.CMS_JSON, [
    'Section',
    'JsonPayload',
    'UpdatedAt'
  ]);
  var sections = Object.keys(data).filter(function (k) {
    return k !== 'ppdbRegistrations';
  });
  if (storeSheet.getLastRow() >= 2) {
    storeSheet.getRange(2, 1, storeSheet.getLastRow() - 1, 3).clearContent();
  }
  var storeRows = sections.map(function (k) {
    return [k, JSON.stringify(data[k]), now];
  });
  if (storeRows.length > 0) {
    storeSheet.getRange(2, 1, storeRows.length, 3).setValues(storeRows);
  }

  // 2. Mirror SiteConfig (Kontent Beranda, Tentang Kami, Logo & Identitas, Footer & Lokasi)
  if (data.siteConfig && typeof data.siteConfig === 'object') {
    var scRows = Object.keys(data.siteConfig).map(function (k) {
      return [k, String(data.siteConfig[k] == null ? '' : data.siteConfig[k]), now];
    });
    replaceSheetRows_(ss, SHEET_NAMES.SITE_CONFIG, ['Key', 'Value', 'UpdatedAt'], scRows);
  }

  // 3. Mirror 4 Pilar Beranda (RCTI)
  if (Array.isArray(data.pillars)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.PILAR_BERANDA,
      ['ID', 'Judul', 'Subjudul', 'Ikon', 'Aksen'],
      data.pillars.map(function (p) {
        return [
          p.id || '',
          p.title || '',
          p.subtitle || '',
          p.icon || 'mosque',
          p.accent || 'green'
        ];
      })
    );
  }

  // 4. Mirror Kepala Madrasah
  if (data.kepalaMadrasah && typeof data.kepalaMadrasah === 'object') {
    var kmRows = Object.keys(data.kepalaMadrasah).map(function (k) {
      var val = data.kepalaMadrasah[k];
      return [k, Array.isArray(val) ? JSON.stringify(val) : String(val == null ? '' : val), now];
    });
    replaceSheetRows_(ss, SHEET_NAMES.KEPALA_MADRASAH, ['Key', 'Value', 'UpdatedAt'], kmRows);
  }

  // 5. Mirror Visi & Misi
  if (data.visiMisi && typeof data.visiMisi === 'object') {
    var vmRows = [];
    vmRows.push(['Visi', 'VISI', 'Visi Madrasah', data.visiMisi.visi || '']);
    (data.visiMisi.misi || []).forEach(function (m, i) {
      vmRows.push(['Misi', 'M' + (i + 1), 'Misi ' + (i + 1), m]);
    });
    (data.visiMisi.tujuan || []).forEach(function (t, i) {
      vmRows.push(['Tujuan', 'T' + (i + 1), 'Tujuan ' + (i + 1), t]);
    });
    (data.visiMisi.rctiValues || []).forEach(function (v) {
      vmRows.push(['RCTI', v.code || '', v.title || '', v.description || '']);
    });
    replaceSheetRows_(ss, SHEET_NAMES.VISI_MISI, ['Tipe', 'Kode', 'Judul', 'Isi'], vmRows);
  }

  // 6. Mirror Program Belajar & Program Unggulan
  if (Array.isArray(data.programBelajar)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.PROGRAM_BELAJAR,
      ['ID', 'Judul', 'Kategori', 'Jadwal', 'Deskripsi', 'Keunggulan', 'ImageURL', 'ProgramUnggulan'],
      data.programBelajar.map(function (p) {
        return [
          p.id || '',
          p.title || '',
          p.category || '',
          p.schedule || '',
          p.description || '',
          Array.isArray(p.highlights) ? p.highlights.join('\n') : '',
          p.imageUrl || '',
          Boolean(p.isFeatured)
        ];
      })
    );
  }

  // 7. Mirror Ekstrakulikuler
  if (Array.isArray(data.ekstrakurikuler)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.EKSTRAKURIKULER,
      ['ID', 'Nama', 'Kategori', 'Pembina', 'Jadwal', 'Deskripsi', 'ImageURL'],
      data.ekstrakurikuler.map(function (e) {
        return [
          e.id || '',
          e.name || '',
          e.category || '',
          e.coach || '',
          e.schedule || '',
          e.description || '',
          e.imageUrl || ''
        ];
      })
    );
  }

  // 8. Mirror Prestasi
  if (Array.isArray(data.prestasi)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.PRESTASI,
      ['ID', 'Judul', 'PeraihTim', 'Tingkat', 'Peringkat', 'Tahun', 'Kategori', 'Deskripsi', 'ImageURL'],
      data.prestasi.map(function (pr) {
        return [
          pr.id || '',
          pr.title || '',
          pr.studentOrTeam || '',
          pr.level || 'Kabupaten',
          pr.rank || '',
          pr.year || '',
          pr.category || '',
          pr.description || '',
          pr.imageUrl || ''
        ];
      })
    );
  }

  // 9. Mirror Info Akademik
  if (Array.isArray(data.infoAkademik)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.INFO_AKADEMIK,
      ['ID', 'Judul', 'Tanggal', 'Kategori', 'Ringkasan', 'Detail'],
      data.infoAkademik.map(function (inf) {
        return [
          inf.id || '',
          inf.title || '',
          inf.date || '',
          inf.category || 'Pengumuman',
          inf.summary || '',
          inf.details || ''
        ];
      })
    );
  }

  // 10. Mirror Berita & Agenda
  if (Array.isArray(data.berita)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.BERITA_AGENDA,
      [
        'ID',
        'Judul',
        'Tanggal',
        'Kategori',
        'Penulis',
        'Ringkasan',
        'Konten',
        'ImageURL',
        'IsAgenda',
        'WaktuAgenda',
        'LokasiAgenda'
      ],
      data.berita.map(function (b) {
        return [
          b.id || '',
          b.title || '',
          b.date || '',
          b.category || '',
          b.author || '',
          b.excerpt || '',
          b.content || '',
          b.imageUrl || '',
          Boolean(b.isAgenda),
          b.eventTime || '',
          b.eventLocation || ''
        ];
      })
    );
  }

  // 11. Mirror Fasilitas
  if (Array.isArray(data.fasilitas)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.FASILITAS,
      ['ID', 'Nama', 'Kategori', 'Kapasitas', 'Kondisi', 'Deskripsi', 'ImageURL'],
      data.fasilitas.map(function (f) {
        return [
          f.id || '',
          f.name || '',
          f.category || '',
          f.capacity || '',
          f.condition || '',
          f.description || '',
          f.imageUrl || ''
        ];
      })
    );
  }

  // 12. Mirror Guru & Staff
  if (Array.isArray(data.guruStaff)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.GURU_STAFF,
      ['ID', 'Nama', 'Jabatan', 'NIP', 'MapelBidang', 'Kategori', 'Pendidikan', 'PhotoURL'],
      data.guruStaff.map(function (g) {
        return [
          g.id || '',
          g.name || '',
          g.role || '',
          g.nip || '',
          g.subject || '',
          g.category || 'Guru Kelas',
          g.education || '',
          g.photoUrl || ''
        ];
      })
    );
  }

  // 13. Mirror Galeri Foto
  if (Array.isArray(data.galeri)) {
    replaceSheetRows_(
      ss,
      SHEET_NAMES.GALERI_FOTO,
      ['ID', 'Judul', 'Kategori', 'Tanggal', 'Deskripsi', 'ImageURL'],
      data.galeri.map(function (g) {
        return [
          g.id || '',
          g.title || '',
          g.category || '',
          g.date || '',
          g.description || '',
          g.imageUrl || ''
        ];
      })
    );
  }

  // 14. Mirror Pengaturan PPDB Online (termasuk Brosur PPDB)
  if (data.ppdbConfig && typeof data.ppdbConfig === 'object') {
    var pcRows = Object.keys(data.ppdbConfig).map(function (k) {
      var val = data.ppdbConfig[k];
      return [
        k,
        Array.isArray(val) ? JSON.stringify(val) : String(val == null ? '' : val),
        now
      ];
    });
    replaceSheetRows_(ss, SHEET_NAMES.PPDB_CONFIG, ['Key', 'Value', 'UpdatedAt'], pcRows);
  }

  // 15. Mirror Daftar Pendaftar PPDB (jika dikirim saat Import Masal / Seed)
  if (Array.isArray(data.ppdbRegistrations)) {
    writePpdbRegistrationsSheet_(ss, data.ppdbRegistrations);
  }
}

function savePpdbEntry_(entry) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ensureSheet_(ss, SHEET_NAMES.PPDB, [
    'ID',
    'WaktuDaftar',
    'NamaLengkap',
    'NamaPanggilan',
    'JenisKelamin',
    'TempatLahir',
    'TanggalLahir',
    'NIK',
    'NamaOrangTua',
    'NoTelepon',
    'Alamat',
    'AsalTK',
    'Status',
    'Catatan'
  ]);
  var id = entry.id || 'PPDB-' + Date.now();
  var now = entry.registeredAt || new Date().toISOString();
  var record = {
    id: id,
    registeredAt: now,
    fullName: String(entry.fullName || ''),
    nickname: String(entry.nickname || ''),
    gender: String(entry.gender || 'Laki-laki'),
    birthPlace: String(entry.birthPlace || ''),
    birthDate: String(entry.birthDate || ''),
    nik: String(entry.nik || ''),
    parentName: String(entry.parentName || ''),
    parentPhone: String(entry.parentPhone || ''),
    address: String(entry.address || ''),
    previousSchool: String(entry.previousSchool || ''),
    status: 'Menunggu',
    notes: String(entry.notes || '')
  };
  sheet.appendRow([
    record.id,
    record.registeredAt,
    record.fullName,
    record.nickname,
    record.gender,
    record.birthPlace,
    record.birthDate,
    record.nik,
    record.parentName,
    record.parentPhone,
    record.address,
    record.previousSchool,
    record.status,
    record.notes
  ]);
  return record;
}

function updatePpdbRow_(id, status, notes) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.PPDB);
  if (!sheet || sheet.getLastRow() < 2) return;
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 14).getValues();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) {
      if (status) sheet.getRange(i + 2, 13).setValue(status);
      if (typeof notes === 'string') sheet.getRange(i + 2, 14).setValue(notes);
      break;
    }
  }
}

function deletePpdbRow_(id) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.PPDB);
  if (!sheet || sheet.getLastRow() < 2) return;
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (var i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i][0]) === String(id)) {
      sheet.deleteRow(i + 2);
      break;
    }
  }
}

/**
 * ============================================================================
 * DATA DUMMY CONTOH OTOMATIS (Diselaraskan dengan DEFAULT_CMS_DATA Web App)
 * ============================================================================
 */
function getDefaultDummyData_() {
  return {
    siteConfig: {
      schoolName: 'MI Nurul Hikmah Dukuhbenda',
      schoolLocation: 'Dukuhbenda, Bumijawa - Tegal',
      tagline: 'RCTI (Religius, Cerdas, Terampil & Inovatif)',
      logoUrl: '',
      faviconUrl: '',
      heroGreeting: 'Selamat Datang di',
      heroHeadline: 'MI Nurul Hikmah Dukuhbenda',
      heroBadge: 'RCTI (Religius, Cerdas, Terampil & Inovatif)',
      heroQuote: '“Mendidik dengan hati, Membangun masa depan Islami”',
      heroCtaText: 'Kenali Sekolah Kami',
      heroImage: '/src/assets/images/hero_madrasah_campus_1797477290412.jpg',
      aboutBadge: 'Tentang Kami',
      aboutTitle: 'MI Nurul Hikmah Dukuhbenda',
      aboutDescription:
        'MI Nurul Hikmah Dukuhbenda adalah madrasah ibtidaiyah yang berkomitmen memberikan **pendidikan berkualitas** dengan berlandaskan nilai-nilai Islam, **mengembangkan** potensi siswa secara optimal, serta membentuk **generasi** yang **religius, cerdas, terampil dan inovatif.**',
      aboutFullHistory:
        'Didirikan sebagai wujud kepedulian masyarakat Dukuhbenda terhadap pendidikan dasar berbasis nilai-nilai Islam Ahlussunnah wal Jamaah, MI Nurul Hikmah Dukuhbenda memadukan kurikulum Kemenag RI, Kurikulum Merdeka, pembiasaan ibadah harian, serta penguasaan literasi digital dan sains terapan.',
      aboutImage: '/src/assets/images/school_building_front_1797477289104.jpg',
      npsn: '60713428',
      accreditation: 'A (Unggul)',
      foundedYear: '1986',
      studentCount: '384 Siswa',
      footerAddress: 'Jl. Pendidikan No. 123\nDukuhbenda, Bumijawa - Tegal\nJawa Tengah 52466',
      footerPhone: '(0283) 123 4567',
      footerEmail: 'info@nurulhikmah.sch.id',
      footerMapLabel: 'MI Nurul Hikmah Dukuhbenda',
      footerMapLink: 'https://maps.google.com/?q=Dukuhbenda+Bumijawa+Tegal+Jawa+Tengah',
      footerMapEmbedUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=109.105%2C-7.175%2C109.165%2C-7.135&layer=mapnik',
      socialYoutube: 'https://youtube.com',
      socialFacebook: 'https://facebook.com',
      socialInstagram: 'https://instagram.com',
      socialWhatsapp: 'https://wa.me/6281234567890',
      copyrightText: '© 2026 MI Nurul Hikmah Dukuhbenda. All Rights Reserved.'
    },
    pillars: [
      { id: 'pillar-1', title: 'Religius', subtitle: 'Berakhlak Mulia', icon: 'mosque', accent: 'green' },
      { id: 'pillar-2', title: 'Cerdas', subtitle: 'Berprestasi', icon: 'book', accent: 'green' },
      { id: 'pillar-3', title: 'Terampil', subtitle: 'Siap Berkarya', icon: 'trophy', accent: 'gold' },
      { id: 'pillar-4', title: 'Inovatif', subtitle: 'Selalu Berkreasi', icon: 'lightbulb', accent: 'gold' }
    ],
    kepalaMadrasah: {
      name: 'H. Ahmad Miftahudin, S.Pd.I., M.Pd.',
      nip: '19780412 200501 1 004',
      role: 'Kepala MI Nurul Hikmah Dukuhbenda',
      photoUrl: '/src/assets/images/school_building_front_1797477289104.jpg',
      greetingTitle: 'Sambutan Kepala Madrasah',
      greetingParagraphs: [
        'Assalamu’alaikum Warahmatullahi Wabarakatuh. Puji syukur ke hadirat Allah SWT sehingga MI Nurul Hikmah Dukuhbenda terus menghadirkan pendidikan dasar Islam yang ramah anak dan bermutu.',
        'Melalui semangat RCTI (Religius, Cerdas, Terampil & Inovatif), seluruh pendidik berkomitmen mendampingi setiap ananda agar unggul secara akademik maupun akhlakul karimah.'
      ],
      education: 'S2 Manajemen Pendidikan Islam — UIN Prof. K.H. Saifuddin Zuhri Purwokerto',
      experience: '19 Tahun Mengabdi di Pendidikan Madrasah & Penggerak Literasi Kabupaten Tegal',
      motto: 'Mendidik dengan Keteladanan, Melayani dengan Hati, Meraih Prestasi dengan Akhlak.'
    },
    visiMisi: {
      visi: 'Terwujudnya Generasi Islami yang Religius, Cerdas, Terampil, Inovatif, dan Berakhlakul Karimah.',
      misi: [
        'Menanamkan keimanan, ketakwaan, dan pembiasaan ibadah harian melalui sholat dhuha, dhuhur berjamaah, serta tahfidz Al-Qur’an Juz 30.',
        'Menyelenggarakan pembelajaran aktif, kreatif, ramah anak, dan berpusat pada peserta didik sesuai Kurikulum Merdeka dan Kemenag RI.',
        'Mengembangkan keterampilan abad 21 melalui literasi, numerasi, teknologi komputer dasar, dan pramuka madrasah.',
        'Mendorong budaya inovasi dan prestasi akademik maupun non-akademik hingga tingkat kabupaten dan provinsi.'
      ],
      tujuan: [
        'Lulusan hafal minimal Juz 30 dan mampu membaca Al-Qur’an dengan tartil dan tajwid yang benar.',
        'Terbiasa menerapkan 5S (Senyum, Sapa, Salam, Sopan, Santun) dalam keseharian.',
        'Meraih rata-rata kelulusan 100% dengan capaian literasi-numerasi di atas standar nasional.'
      ],
      rctiValues: [
        { code: 'R', title: 'Religius', description: 'Menjadikan nilai Al-Qur’an dan akhlakul karimah sebagai fondasi karakter.' },
        { code: 'C', title: 'Cerdas', description: 'Mengasah daya nalar kritis, rasa ingin tahu ilmiah, dan prestasi akademik.' },
        { code: 'T', title: 'Terampil', description: 'Melatih kemandirian, kecakapan hidup, kepramukaan, dan seni Islami.' },
        { code: 'I', title: 'Inovatif', description: 'Mendorong keberanian berkreasi dan melek teknologi secara bijak.' }
      ]
    },
    programBelajar: [
      {
        id: 'prog-1',
        title: 'Kurikulum Terpadu Kemenag & Merdeka',
        category: 'Kurikulum Inti',
        schedule: 'Senin – Sabtu, 07.00 – 13.00 WIB',
        description: 'Memadukan mata pelajaran umum dengan rumpun Pendidikan Agama Islam secara seimbang.',
        highlights: ['Pembelajaran diferensiasi sesuai minat anak', 'Pendampingan khusus literasi dan numerasi'],
        imageUrl: '/src/assets/images/news_literasi_library_1797477290483.jpg',
        isFeatured: true
      },
      {
        id: 'prog-2',
        title: 'Program Unggulan Tahfidz & Tilawah Al-Qur’an',
        category: 'Program Keagamaan',
        schedule: 'Setiap Pagi, 07.00 – 07.45 WIB',
        description: 'Bimbingan harian bersama guru tahfidz bersertifikat metode Yanbu’a dengan target Juz 30.',
        highlights: ['Target hafalan minimal Juz 30 saat lulus', 'Buku mutabaah setoran bersama orang tua'],
        imageUrl: '/src/assets/images/news_maulid_nabi_1797477290812.jpg',
        isFeatured: true
      },
      {
        id: 'prog-3',
        title: 'Pembiasaan Ibadah & Karakter Islami',
        category: 'Pembinaan Karakter',
        schedule: 'Harian Terjadwal',
        description: 'Membiasakan sholat Dhuha, Dhuhur berjamaah, doa harian, dan budaya antre.',
        highlights: ['Praktik wudhu dan sholat sejak kelas 1', 'Kultum siswa setiap hari Jumat'],
        imageUrl: '/src/assets/images/school_building_front_1797477289104.jpg',
        isFeatured: false
      },
      {
        id: 'prog-4',
        title: 'Literasi Digital & Sains Terapan',
        category: 'Inovasi & Teknologi',
        schedule: 'Terjadwal per Rombel',
        description: 'Pengenalan komputer, logika dasar, dan eksperimen sains sederhana di lab komputer.',
        highlights: ['Praktik 1 siswa 1 komputer', 'Persiapan OSN & KSM Madrasah'],
        imageUrl: '/src/assets/images/gallery_computer_lab_1797477291460.jpg',
        isFeatured: true
      }
    ],
    ekstrakurikuler: [
      {
        id: 'ekstra-1',
        name: 'Pramuka Penggalang & Siaga',
        category: 'Kepemimpinan',
        coach: 'Kak Rudi Hartono, S.Pd.',
        schedule: 'Jumat, 14.00 – 16.00 WIB',
        description: 'Melatih kedisiplinan, kerja sama tim, kemandirian, dan cinta alam.',
        imageUrl: '/src/assets/images/news_pramuka_scout_1797477290108.jpg'
      },
      {
        id: 'ekstra-2',
        name: 'Hadroh & Rebana Al-Hikmah',
        category: 'Seni Islami',
        coach: 'Ustadz Muhammad Yusuf',
        schedule: 'Sabtu, 13.00 – 15.00 WIB',
        description: 'Mengasah bakat seni musik Islami dan sholawat nabi.',
        imageUrl: '/src/assets/images/news_maulid_nabi_1797477290812.jpg'
      },
      {
        id: 'ekstra-3',
        name: 'Klub Komputer & Desain Cilik',
        category: 'Teknologi',
        coach: 'Ibu Siti Aminah, S.Kom.',
        schedule: 'Rabu, 13.30 – 15.00 WIB',
        description: 'Membekali siswa keterampilan mengolah kata, presentasi kreatif, dan logika komputer.',
        imageUrl: '/src/assets/images/gallery_computer_lab_1797477291460.jpg'
      },
      {
        id: 'ekstra-4',
        name: 'Klub Literasi & Jurnalistik Siswa',
        category: 'Akademik',
        coach: 'Ibu Nurul Hidayah, S.Pd.',
        schedule: 'Kamis, 13.30 – 15.00 WIB',
        description: 'Menumbuhkan kegemaran membaca buku cerita Islami dan mengisi mading madrasah.',
        imageUrl: '/src/assets/images/news_literasi_library_1797477290483.jpg'
      }
    ],
    prestasi: [
      {
        id: 'pres-1',
        title: 'Juara 1 Kompetisi Sains Madrasah (KSM) Matematika',
        studentOrTeam: 'Muhammad Fathir Al-Ghazali (Kelas 5A)',
        level: 'Kabupaten',
        rank: 'Juara 1',
        year: '2026',
        category: 'Akademik',
        description: 'Meraih peringkat pertama cabang Matematika Terintegrasi tingkat Kabupaten Tegal.',
        imageUrl: '/src/assets/images/news_literasi_library_1797477290483.jpg'
      },
      {
        id: 'pres-2',
        title: 'Juara 1 Lomba Musabaqah Hifdzil Qur’an (MHQ) Juz 30',
        studentOrTeam: 'Aisyah Nurul Azkia (Kelas 6B)',
        level: 'Kabupaten',
        rank: 'Juara 1',
        year: '2026',
        category: 'Keagamaan',
        description: 'Menampilkan hafalan Al-Qur’an Juz 30 terbaik pada ajang AKSIOMA Kemenag.',
        imageUrl: '/src/assets/images/news_maulid_nabi_1797477290812.jpg'
      },
      {
        id: 'pres-3',
        title: 'Juara Umum Pesta Siaga & Regu Penggalang Terpuji',
        studentOrTeam: 'Regu Pramuka Garuda MI Nurul Hikmah',
        level: 'Kecamatan',
        rank: 'Juara Umum',
        year: '2025',
        category: 'Kepramukaan',
        description: 'Memenangkan kategori PBB variasi, tali-temali, dan kekompakan regu di Kwarran Bumijawa.',
        imageUrl: '/src/assets/images/news_pramuka_scout_1797477290108.jpg'
      }
    ],
    infoAkademik: [
      {
        id: 'info-1',
        title: 'Pembukaan PPDB Gelombang 1 Tahun Ajaran 2026/2027',
        date: '2026-12-01',
        category: 'Pengumuman',
        summary: 'Pendaftaran peserta didik baru kelas 1 telah dibuka secara online dan tatap muka.',
        details: 'Calon peserta didik berusia minimal 6 tahun per Juli 2027 dapat mendaftar melalui menu PPDB Online.'
      },
      {
        id: 'info-2',
        title: 'Kalender Penilaian Akhir Semester (PAS) Ganjil',
        date: '2026-12-08',
        category: 'Kalender',
        summary: 'Pelaksanaan PAS Ganjil dijadwalkan berlangsung pada 7–14 Desember 2026.',
        details: 'Pembagian rapor dilaksanakan bersama orang tua di aula utama madrasah.'
      }
    ],
    berita: [
      {
        id: 'berita-1',
        title: 'Peringatan Maulid Nabi di MI Nurul Hikmah',
        date: '2026-12-15',
        category: 'Keagamaan',
        author: 'Humas Madrasah',
        excerpt: 'Madrasah menggelar pengajian akbar, pembacaan sholawat, dan santunan anak yatim.',
        content: 'MI Nurul Hikmah Dukuhbenda menggelar rangkaian peringatan Maulid Nabi Muhammad SAW dengan penuh khidmat dan keceriaan bersama siswa, guru, serta wali murid.',
        imageUrl: '/src/assets/images/news_maulid_nabi_1797477290812.jpg',
        isAgenda: false
      },
      {
        id: 'berita-2',
        title: 'Kegiatan Ekstrakurikuler Pramuka',
        date: '2026-12-10',
        category: 'Ekstrakurikuler',
        author: 'Pembina Pramuka',
        excerpt: 'Siswa-siswi MI Nurul Hikmah mengikuti kegiatan Pramuka dengan penuh semangat.',
        content: 'Latihan rutin Pramuka Siaga dan Penggalang melatih kemandirian, sandi morse, dan kekompakan regu di halaman hijau madrasah.',
        imageUrl: '/src/assets/images/news_pramuka_scout_1797477290108.jpg',
        isAgenda: false
      },
      {
        id: 'berita-3',
        title: 'Program Literasi Sekolah',
        date: '2026-12-01',
        category: 'Akademik',
        author: 'Tim Perpustakaan',
        excerpt: 'Meningkatkan minat baca siswa melalui program literasi di sudut baca dan perpustakaan.',
        content: 'Setiap hari selama 15 menit sebelum pelajaran inti dimulai, siswa diajak membaca buku cerita Islami dan ensiklopedia anak.',
        imageUrl: '/src/assets/images/news_literasi_library_1797477290483.jpg',
        isAgenda: false
      },
      {
        id: 'agenda-1',
        title: 'Pembagian Rapor Semester Ganjil & Parenting Orang Tua',
        date: '2026-12-19',
        category: 'Agenda',
        author: 'Kurikulum',
        excerpt: 'Pertemuan wali murid kelas 1–6 dalam rangka evaluasi perkembangan belajar semester ganjil.',
        content: 'Mengundang seluruh orang tua wali murid untuk menghadiri pembagian rapor sekaligus sesi parenting.',
        imageUrl: '/src/assets/images/school_building_front_1797477289104.jpg',
        isAgenda: true,
        eventTime: '08.00 – 11.30 WIB',
        eventLocation: 'Aula Utama MI Nurul Hikmah Dukuhbenda'
      }
    ],
    fasilitas: [
      {
        id: 'fas-1',
        name: 'Gedung Kelas Nyaman & Ramah Anak',
        category: 'Ruang Belajar',
        capacity: '12 Rombongan Belajar',
        condition: 'Sangat Baik',
        description: 'Ruang kelas bersih dengan pencahayaan alami optimal, loker siswa, dan sudut baca.',
        imageUrl: '/src/assets/images/school_building_front_1797477289104.jpg'
      },
      {
        id: 'fas-2',
        name: 'Laboratorium Komputer Madrasah',
        category: 'Teknologi',
        capacity: '28 Unit Komputer',
        condition: 'Sangat Baik',
        description: 'Dilengkapi komputer modern, internet terfilter aman, serta proyektor interaktif.',
        imageUrl: '/src/assets/images/gallery_computer_lab_1797477291460.jpg'
      },
      {
        id: 'fas-3',
        name: 'Perpustakaan Cahaya Hikmah',
        category: 'Literasi',
        capacity: '2.400+ Koleksi Buku',
        condition: 'Baik',
        description: 'Menyediakan buku pelajaran, ensiklopedia sains, kisah nabi, dan area membaca lesehan.',
        imageUrl: '/src/assets/images/news_literasi_library_1797477290483.jpg'
      }
    ],
    guruStaff: [
      {
        id: 'gs-1',
        name: 'H. Ahmad Miftahudin, S.Pd.I., M.Pd.',
        role: 'Kepala Madrasah',
        nip: '19780412 200501 1 004',
        subject: 'Manajemen & Pembinaan Tahfidz',
        category: 'Pimpinan',
        education: 'S2 MPI UIN Saizu',
        photoUrl: ''
      },
      {
        id: 'gs-2',
        name: 'Hj. Siti Fatimah, S.Pd.I.',
        role: 'Wakil Kepala Kurikulum',
        nip: '19820719 200901 2 006',
        subject: 'Al-Qur’an Hadits & Akidah Akhlak',
        category: 'Pimpinan',
        education: 'S1 PAI',
        photoUrl: ''
      },
      {
        id: 'gs-3',
        name: 'Nurul Hidayah, S.Pd.',
        role: 'Wali Kelas 1A',
        nip: '19910315 201903 2 011',
        subject: 'Tematik & Literasi Awal',
        category: 'Guru Kelas',
        education: 'S1 PGMI',
        photoUrl: ''
      },
      {
        id: 'gs-4',
        name: 'Fajar Setiawan, S.E.',
        role: 'Kepala Tata Usaha & Bendahara',
        nip: '19880910 201402 1 002',
        subject: 'Administrasi & PPDB',
        category: 'Staff',
        education: 'S1 Ekonomi',
        photoUrl: ''
      }
    ],
    galeri: [
      {
        id: 'gal-1',
        title: 'Apel Pagi & Pembiasaan Akhlak',
        category: 'Kegiatan Sekolah',
        date: '2026-12-12',
        description: 'Siswa-siswi berbaris rapi di halaman madrasah saat apel pagi dan doa bersama.',
        imageUrl: '/src/assets/images/hero_madrasah_campus_1797477290412.jpg'
      },
      {
        id: 'gal-2',
        title: 'Latihan Pramuka Siaga & Penggalang',
        category: 'Ekstrakurikuler',
        date: '2026-12-10',
        description: 'Pembinaan karakter kepemimpinan dan kemandirian melalui Pramuka madrasah.',
        imageUrl: '/src/assets/images/news_pramuka_scout_1797477290108.jpg'
      },
      {
        id: 'gal-3',
        title: 'Gedung Utama MI Nurul Hikmah',
        category: 'Lingkungan',
        date: '2026-12-08',
        description: 'Tampak depan gedung madrasah yang asri, bersih, dan dikelilingi pepohonan hijau.',
        imageUrl: '/src/assets/images/school_building_front_1797477289104.jpg'
      },
      {
        id: 'gal-4',
        title: 'Praktik Komputer & Literasi Digital',
        category: 'Pembelajaran',
        date: '2026-12-05',
        description: 'Siswa belajar mengoperasikan komputer dengan bimbingan guru di laboratorium.',
        imageUrl: '/src/assets/images/gallery_computer_lab_1797477291460.jpg'
      },
      {
        id: 'gal-5',
        title: 'Pojok Baca & Literasi Kelas',
        category: 'Pembelajaran',
        date: '2026-12-01',
        description: 'Kegiatan membaca buku cerita bersama di perpustakaan madrasah.',
        imageUrl: '/src/assets/images/news_literasi_library_1797477290483.jpg'
      }
    ],
    ppdbConfig: {
      isOpen: true,
      yearLabel: 'Tahun Pelajaran 2026/2027',
      heroTitle: 'Penerimaan Peserta Didik Baru (PPDB Online)',
      heroSubtitle:
        'Daftarkan putra-putri Anda di MI Nurul Hikmah Dukuhbenda secara mudah, cepat, dan transparan.',
      closedMessage:
        'Pendaftaran PPDB Online gelombang ini telah ditutup. Silakan hubungi panitia madrasah untuk informasi kuota tambahan.',
      requirementsTitle: 'Syarat Pendaftaran',
      requirements: [
        'Berusia minimal 6 tahun pada 1 Juli 2027.',
        'Fotokopi Akta Kelahiran (2 lembar).',
        'Fotokopi Kartu Keluarga (2 lembar).',
        'Pas foto berwarna ukuran 3x4 (4 lembar).',
        'Fotokopi ijazah/surat keterangan TK/RA (jika ada).'
      ],
      stepsTitle: 'Alur PPDB',
      steps: [
        'Isi formulir pendaftaran online dengan data yang benar dan lengkap.',
        'Simpan Nomor Pendaftaran PPDB yang tampil setelah formulir dikirim.',
        'Panitia madrasah memverifikasi data dan menghubungi WhatsApp orang tua/wali.',
        'Penyerahan berkas fisik dan pengukuran seragam di sekretariat madrasah.'
      ],
      formTitle: 'Formulir Pendaftaran Siswa Baru',
      formSubtitle: 'Mohon isi data calon peserta didik dan orang tua/wali dengan benar.',
      submitButtonText: 'Kirim Pendaftaran PPDB',
      successTitle: 'Pendaftaran Berhasil Dikirim!',
      successMessage:
        'Terima kasih, data calon siswa telah tercatat dalam database PPDB MI Nurul Hikmah Dukuhbenda.',
      showNickname: true,
      showPreviousSchool: true,
      showNotesField: true,
      notesLabel: 'Catatan Tambahan (Opsional)',
      showBrochure: true,
      brochureTitle: 'Brosur Resmi PPDB TA 2026/2027',
      brochureDescription:
        'Unduh brosur resmi untuk melihat rincian program unggulan, jadwal daftar ulang, dan informasi seragam madrasah.',
      brochureImageUrl: '/src/assets/images/hero_madrasah_campus_1797477290412.jpg',
      brochureDownloadUrl: ''
    },
    ppdbRegistrations: [
      {
        id: 'PPDB-2026-001',
        registeredAt: '2026-12-10T08:30:00.000Z',
        fullName: 'Muhammad Alif Pratama',
        nickname: 'Alif',
        gender: 'Laki-laki',
        birthPlace: 'Tegal',
        birthDate: '2020-03-14',
        nik: '3328011403200001',
        parentName: 'Budi Santoso',
        parentPhone: '081234567801',
        address: 'Desa Dukuhbenda RT 02/RW 01, Kec. Bumijawa, Kab. Tegal',
        previousSchool: 'RA Miftahul Huda',
        status: 'Diterima',
        notes: 'Berkas Akta & KK lengkap.'
      },
      {
        id: 'PPDB-2026-002',
        registeredAt: '2026-12-14T10:15:00.000Z',
        fullName: 'Aisyah Azzahra Putri',
        nickname: 'Zahra',
        gender: 'Perempuan',
        birthPlace: 'Tegal',
        birthDate: '2020-06-21',
        nik: '3328016106200003',
        parentName: 'Siti Rahmawati',
        parentPhone: '085678901234',
        address: 'Desa Dukuhbenda RT 04/RW 02, Kec. Bumijawa, Kab. Tegal',
        previousSchool: 'TK Pertiwi Bumijawa',
        status: 'Menunggu',
        notes: 'Menunggu verifikasi berkas fisik.'
      }
    ]
  };
}
