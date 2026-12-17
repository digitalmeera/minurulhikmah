# Panduan Pengaturan & Deployment Website + CMS Madrasah

Dokumentasi ini menjelaskan cara menyiapkan database Google Spreadsheet (`code.gs`), mengelola konten melalui Dashboard Admin CMS, serta melakukan deployment ke **Vercel** maupun **Hosting Sendiri (VPS / Nginx / PM2 / cPanel)**.

---

## Daftar Isi
1. [Arsitektur Singkat Aplikasi](#1-arsitektur-singkat-aplikasi)
2. [Menjalankan di Komputer Lokal (Development)](#2-menjalankan-di-komputer-lokal-development)
3. [Setup Google Spreadsheet (`code.gs`) & Auto-Seed Data Dummy](#3-setup-google-spreadsheet-codegs--auto-seed-data-dummy)
4. [Panduan Menggunakan Dashboard Admin CMS](#4-panduan-menggunakan-dashboard-admin-cms)
5. [Panduan Deploy ke Vercel](#5-panduan-deploy-ke-vercel)
6. [Panduan Deploy ke Hosting Sendiri (VPS / Nginx / PM2 / cPanel)](#6-panduan-deploy-ke-hosting-sendiri-vps--nginx--pm2--cpanel)
7. [Daftar Environment Variables](#7-daftar-environment-variables)
8. [Pemecahan Masalah (Troubleshooting)](#8-pemecahan-masalah-troubleshooting)

---

## 1. Arsitektur Singkat Aplikasi

- **Frontend Multi-Page (Vite + React + Tailwind CSS)**: Menghasilkan halaman HTML terpisah di folder `dist/` saat build (`index.html`, `tentang-kami.html`, `kepala-madrasah.html`, `visi-misi.html`, `program-belajar.html`, `ekstrakurikuler.html`, `prestasi.html`, `info.html`, `berita-agenda.html`, `fasilitas.html`, `guru-staff.html`, `galeri.html`, `ppdb.html`, `login.html`, dan `dashboard.html`).
- **Backend Server (`server.ts`)**: Aplikasi Express yang menangani autentikasi admin terenkripsi (`scrypt` + signed session cookie), manajemen pengaturan integrasi, penerimaan pendaftaran PPDB, serta penyajian file hasil build `dist/`.
- **Database Google Spreadsheet (`code.gs`)**: Script Google Apps Script dengan **16 tab sheet** yang sinkron 1:1 dengan seluruh menu Dashboard Admin CMS.
  - Saat **`IS_PREVIEW = true`**, aplikasi memakai data dummy lokal (`data/cms-data.json`).
  - Saat **`IS_PREVIEW = false`**, seluruh pembacaan dan penyimpanan konten serta pendaftar PPDB terhubung langsung ke Google Spreadsheet.

---

## 2. Menjalankan di Komputer Lokal (Development)

Pastikan sudah terpasang **Node.js v20 atau lebih baru** dan **npm**.

```bash
# 1. Install seluruh dependensi
npm install

# 2. (Opsional) Salin contoh variabel lingkungan
cp .env.example .env

# 3. Jalankan server development (port default 3000)
npm run dev
```

Buka browser di `http://localhost:3000`.

---

## 3. Setup Google Spreadsheet (`code.gs`) & Auto-Seed Data Dummy

### Langkah A — Memasang `code.gs`
1. Buka [Google Sheets](https://sheets.google.com) dan buat Spreadsheet baru (misalnya: **Database Website MI Nurul Hikmah**).
2. Klik menu **Ekstensi (Extensions) > Apps Script**.
3. Hapus seluruh kode bawaan di editor (`myFunction`), lalu salin seluruh isi file `code.gs` dari proyek ini dan tempelkan ke editor Apps Script (Anda juga bisa mengunduhnya langsung dari menu **Spreadsheet & Akun** di Dashboard CMS).
4. Tekan `Ctrl + S` untuk menyimpan proyek Apps Script.

### Langkah B — Membuat 16 Sheet & Mengisi Data Dummy Otomatis
1. Pada toolbar atas editor Apps Script (sebelah tombol *Debug*), pilih fungsi **`setupSpreadsheet`**.
2. Klik **Run (Jalankan)**, lalu berikan izin akses (*Review Permissions > Allow*) jika diminta Google.
3. Setelah selesai, kembali ke tab Spreadsheet Anda. Sistem secara otomatis telah membuat **16 tab sheet** yang sesuai dengan menu Admin CMS sekaligus mengisi **data dummy contoh**:
   - `PPDB` (Daftar Pendaftar PPDB)
   - `PPDBOnline` (Pengaturan formulir, syarat, alur & brosur PPDB)
   - `SiteConfig` (Beranda, Tentang Kami, Logo, Footer & Peta)
   - `PilarBeranda` (4 Pilar RCTI)
   - `KepalaMadrasah`, `VisiMisi`
   - `ProgramBelajar`, `Ekstrakulikuler`, `Prestasi`, `InfoAkademik`
   - `BeritaAgenda`, `Fasilitas`, `GuruStaff`, `GaleriFoto`
   - `CmsDataStore`, `AdminAuth`

> **Tips:** Jika sewaktu-waktu ingin mengembalikan seluruh isi konten sheet ke data dummy awal, pilih fungsi **`resetAndSeedDummyData`** di toolbar Apps Script lalu klik **Run**.

### Langkah C — Deploy `code.gs` sebagai Web App
1. Di editor Apps Script, klik **Deploy > New deployment**.
2. Klik ikon gir di sebelah *Select type*, pilih **Web app**.
3. Isi konfigurasi:
   - **Description**: `CMS Madrasah v3`
   - **Execute as**: `Me` (email Anda)
   - **Who has access**: `Anyone`
4. Klik **Deploy**, lalu salin **Web app URL** (`https://script.google.com/macros/s/.../exec`).

> **Penting:** Setiap kali Anda mengubah kode di `code.gs`, selalu lakukan **Deploy > Manage deployments > Edit (ikon pensil) > New version > Deploy** agar perubahan aktif pada URL Web App yang sama.

### Langkah D — Menghubungkan Website ke Spreadsheet (`IS_PREVIEW = false`) & Membuat Akun Admin
1. Buka halaman `/login.html` (atau klik ikon gembok/tombol tersembunyi di pojok kanan teks hak cipta pada **Footer** halaman utama).
2. Jika di Spreadsheet (tab `AdminAuth`) atau server lokal **belum ada akun admin**, halaman `/login.html` akan **otomatis menampilkan form Aktivasi Akun Pengelola Pertama** untuk membuat **Username** dan **Password** baru (yang langsung dienkripsi dan disimpan ke tab `AdminAuth` bila Spreadsheet sudah aktif).
3. Setelah masuk ke Dashboard, buka menu **Spreadsheet & Akun**.
4. Tempelkan **URL Web App Google Apps Script**, klik **Tes Koneksi Spreadsheet** hingga muncul status berhasil.
5. Hilangkan centang **Aktifkan IS_PREVIEW (Dummy)** agar `IS_PREVIEW` menjadi `false`, lalu klik **Simpan Pengaturan Sumber Data**.
   *(Sebagai alternatif di kode sumber atau saat deploy di Vercel, atur `export const IS_PREVIEW = false;` di `src/config/appConfig.ts` dan isi `GAS_WEBAPP_URL` pada Environment Variables. Jika sheet `AdminAuth` masih kosong saat deploy pertama kali, cukup buka `/login.html` dan buat username & password baru — akun akan tersimpan otomatis ke sheet `AdminAuth` di Google Spreadsheet.)*

---

## 4. Panduan Menggunakan Dashboard Admin CMS

- **Daftar PPDB**:
  - Ubah status pendaftar (`Menunggu`, `Diterima`, `Cadangan`, `Ditolak`).
  - Klik **Chat WA** pada baris pendaftar untuk langsung membuka obrolan WhatsApp ke nomor orang tua/wali dengan pesan otomatis berisi nama siswa, nomor registrasi, dan status.
  - Gunakan **Export Excel**, **Template Excel**, dan **Import Masal** (`.xlsx` / `.xls` / `.csv`) dengan mode *Tambahkan* atau *Ganti Seluruh Data*.
- **PPDB Online**:
  - Atur buka/tutup pendaftaran, syarat, alur pendaftaran, kolom formulir, serta bagian **Brosur & Dokumen Unduhan PPDB** (unggah gambar brosur atau tempel tautan unduhan PDF/Drive untuk tampil di `ppdb.html`).
- **Ekstrakulikuler, Prestasi, Fasilitas, Guru & Staff, Galeri Foto**:
  - Seluruh menu ini tampil dalam format tabel dengan pencarian cepat, modal **Edit**, konfirmasi **Hapus**, serta fitur **Export Excel** dan **Import Masal**.
- **Logo & Identitas**:
  - Upload file logo atau masukkan link gambar. Tersedia **Preview Real-Time** untuk tab browser (favicon), header utama, halaman login, dan sidebar dashboard sebelum disimpan.

---

## 5. Panduan Deploy ke Vercel

Aplikasi ini sudah dilengkapi `vercel.json` dan `api/index.ts` agar Vercel otomatis membangun halaman HTML (`dist/`) sekaligus menjalankan rute API `/api/*` sebagai Serverless Function.

> **Catatan Kritis untuk Vercel:**
> Filesystem pada Vercel bersifat sementara (*read-only / ephemeral*), sehingga file lokal tidak bertahan antar restart. Karena itu, **saat deploy di Vercel wajib memakai mode Live Spreadsheet (`IS_PREVIEW = false`)** serta mengisi `GAS_WEBAPP_URL` dan `SESSION_SECRET` di Environment Variables Vercel.

### Langkah Deploy di Vercel
1. Pastikan `export const IS_PREVIEW = false;` di `src/config/appConfig.ts`, lalu dorong kode ke repository **GitHub / GitLab / Bitbucket** (pastikan folder lokal `data/` tidak ikut terkirim — sudah diabaikan oleh `.gitignore`).
2. Buka [Dashboard Vercel](https://vercel.com), klik **Add New > Project**, lalu impor repository Anda.
3. Pada bagian **Build & Output Settings** (otomatis terbaca dari `vercel.json`):
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Pada bagian **Environment Variables**, tambahkan variabel berikut:
   - `NODE_ENV` = `production`
   - `GAS_WEBAPP_URL` = `https://script.google.com/macros/s/ID_DEPLOYMENT_ANDA/exec` *(wajib)*
   - `SESSION_SECRET` = string acak minimal 32 karakter *(wajib, agar sesi login admin tidak ter-reset)*
   - *(Opsional)* `ADMIN_USERNAME` dan `ADMIN_PASSWORD`: **isi hanya jika** Anda ingin mengunci login admin lewat Environment Variables Vercel. **Kosongkan** kedua variabel ini jika Anda ingin membuat & mengelola akun admin langsung melalui halaman `/login.html` dan sheet `AdminAuth` di Google Spreadsheet!
5. Klik **Deploy** dan tunggu hingga selesai.
6. Buka `https://domain-anda.vercel.app/login.html`. Karena sheet `AdminAuth` di Spreadsheet masih kosong (dan `ADMIN_USERNAME`/`ADMIN_PASSWORD` tidak diisi), halaman login akan otomatis menampilkan form **Aktivasi Akun Pengelola Pertama** untuk membuat username & password baru yang langsung tersimpan terenkripsi ke sheet `AdminAuth`.

---

## 6. Panduan Deploy ke Hosting Sendiri (VPS / Nginx / PM2 / cPanel)

Hosting mandiri (VPS Ubuntu/Debian atau cPanel dengan Node.js) adalah pilihan yang paling sederhana karena `server.ts` sudah siap melayani baik file statis `dist/` maupun rute API `/api/*` dalam satu proses.

### Opsi A — VPS Linux (Ubuntu + PM2 + Nginx + SSL)

#### 1. Siapkan Server & Node.js
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx certbot python3-certbot-nginx
sudo npm install -g pm2
```

#### 2. Upload Proyek & Build Produksi
```bash
cd /var/www
git clone https://github.com/username-anda/web-madrasah.git madrasah
cd madrasah

# Install dependensi & build frontend (menghasilkan folder dist/)
npm install
npm run build
```

#### 3. Buat File `.env` di Root Proyek
```env
NODE_ENV=production
PORT=3000
SESSION_SECRET=ganti-dengan-string-acak-panjang-minimal-32-karakter
GAS_WEBAPP_URL=https://script.google.com/macros/s/.../exec
ADMIN_USERNAME=admin
ADMIN_PASSWORD=SandiMadrasahYangKuat!
```
*(Jika `ADMIN_USERNAME` dan `ADMIN_PASSWORD` tidak diisi di `.env`, Anda dapat membuat akun langsung melalui halaman `/login.html` saat pertama kali dibuka dan datanya akan tersimpan di folder `data/admin-auth.json`.)*

#### 4. Jalankan Aplikasi Menggunakan PM2
```bash
NODE_ENV=production pm2 start "npm run start" --name "web-madrasah"
pm2 save
pm2 startup
```
Cek apakah server berjalan:
```bash
pm2 status
curl http://127.0.0.1:3000/api/cms
```

#### 5. Konfigurasi Reverse Proxy Nginx & HTTPS (SSL)
Buat konfigurasi site `/etc/nginx/sites-available/madrasah`:
```nginx
server {
    listen 80;
    server_name minurulhikmah.sch.id www.minurulhikmah.sch.id;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Aktifkan konfigurasi & pasang SSL gratis Let's Encrypt:
```bash
sudo ln -s /etc/nginx/sites-available/madrasah /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d minurulhikmah.sch.id -d www.minurulhikmah.sch.id
```

> **Catatan Cookie Session:** Cookie sesi admin memakai atribut `Secure; SameSite=None`. Pastikan website diakses melalui **HTTPS** di domain produksi agar browser menyimpan cookie login admin dengan benar.

---

### Opsi B — Shared Hosting cPanel (Setup Node.js App)

1. Jalankan `npm run build` di komputer lokal terlebih dahulu (pastikan folder `dist/` terbentuk), atau jalankan via Terminal cPanel.
2. Unggah seluruh proyek (kecuali `node_modules`) ke direktori aplikasi cPanel (mis. `/home/user/madrasah-web`).
3. Buka menu **Setup Node.js App** di cPanel:
   - **Node.js Version**: pilih `20.x` atau terbaru.
   - **Application Mode**: `Production`.
   - **Application Root**: `madrasah-web`.
   - **Application URL**: pilih domain/subdomain madrasah Anda.
   - **Application Startup File**: `node_modules/tsx/dist/cli.mjs` dengan argumen `server.ts` (atau jalankan melalui custom npm start script).
4. Tambahkan Environment Variables (`NODE_ENV=production`, `SESSION_SECRET`, `GAS_WEBAPP_URL`, dll.) di panel **Setup Node.js App**.
5. Klik **Run NPM Install**, lalu klik **Restart Application**.

---

## 7. Daftar Environment Variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `PORT` | Tidak (Default `3000`) | Port HTTP tempat Express server berjalan. |
| `NODE_ENV` | Ya (di Produksi) | Set ke `production` agar Express menyajikan file build dari `dist/`. |
| `SESSION_SECRET` | Ya (di Produksi) | Kunci acak (>= 16 karakter) untuk menandatangani token cookie sesi admin. |
| `GAS_WEBAPP_URL` | Disarankan | URL Web App Google Apps Script (`https://script.google.com/macros/s/.../exec`). |
| `ADMIN_USERNAME` | Opsional | Username admin tetap berbasis environment (jika diset, login menggunakan nilai ini). |
| `ADMIN_PASSWORD` | Opsional | Password admin berbasis environment (wajib diisi jika `ADMIN_USERNAME` digunakan). |

---

## 8. Pemecahan Masalah (Troubleshooting)

1. **Login admin selalu mental kembali ke halaman login di hosting baru**
   - Pastikan website sudah memakai **HTTPS** (karena cookie sesi diset `Secure`).
   - Pastikan `SESSION_SECRET` sudah diisi tetap di `.env` agar server tidak membuat kunci acak baru setiap restart.
2. **Perubahan konten tidak tersimpan ke Google Spreadsheet**
   - Pastikan `IS_PREVIEW` sudah diubah ke `false` di menu **Spreadsheet & Akun**.
   - Pastikan Anda baru saja login dengan akun yang juga terdaftar di sheet `AdminAuth` (jika sebelumnya akun hanya lokal, klik **Setup / Login** setelah URL GAS terpasang, atau pastikan akun di sheet `AdminAuth` sama).
   - Pastikan deployment Web App di Apps Script disetel **Execute as: Me** dan **Who has access: Anyone**.
3. **Gambar unggahan atau brosur terlalu besar**
   - Unggahan gambar langsung di CMS dibatasi maksimal **2 MB** per gambar (terutama agar aman disimpan di sel Google Spreadsheet). Untuk brosur beresolusi tinggi atau dokumen PDF, unggah file ke Google Drive/hosting gambar lalu tempelkan URL-nya ke kolom **Link URL** atau **Tautan Download File Brosur**.
