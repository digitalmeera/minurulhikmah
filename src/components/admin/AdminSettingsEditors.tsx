import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Copy,
  Database,
  Download,
  Eye,
  GraduationCap,
  Image as ImageIcon,
  KeyRound,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CmsData, IntegrationSettings, PpdbConfig, PpdbRegistration } from '../../types/cms';
import {
  buildPpdbWhatsappUrl,
  DEFAULT_MADRASAH_LOGO_DATA_URL,
  resolveSiteLogo,
} from '../../utils/cmsLogic';
import { parsePpdbImport, ppdbToExcelRows } from '../../utils/excelBulkLogic';
import { AdminBulkToolbar } from './AdminBulkToolbar';
import { RequestDeleteFn } from './AdminContentEditors';
import { AdminMediaField } from './AdminMediaField';

interface EditorProps {
  draft: CmsData;
  setDraft: React.Dispatch<React.SetStateAction<CmsData>>;
  requestDelete: RequestDeleteFn;
}

export const LogoIdentitasEditor: React.FC<
  EditorProps & { onSaveImmediately?: (nextData: CmsData) => Promise<void> }
> = ({ draft, setDraft, requestDelete, onSaveImmediately }) => {
  const sc = draft.siteConfig;
  const [syncFavicon, setSyncFavicon] = useState(true);
  const { logoUrl, faviconUrl } = resolveSiteLogo(sc);

  const handleLogoChange = (newUrl: string) => {
    setDraft((d) => ({
      ...d,
      siteConfig: {
        ...d.siteConfig,
        logoUrl: newUrl,
        faviconUrl: syncFavicon ? newUrl : d.siteConfig.faviconUrl,
      },
    }));
  };

  return (
    <div className="space-y-6 w-full">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form Pengaturan Logo & Identitas */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-[#0d5728]">
              Pengaturan Logo, Favicon &amp; Identitas Madrasah
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Ubah logo menggunakan tautan URL atau unggah file gambar. Pratinjau real-time akan langsung tampil di sebelah kanan sebelum disimpan ke database.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Madrasah</label>
              <input
                type="text"
                value={sc.schoolName}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    siteConfig: { ...d.siteConfig, schoolName: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tagline / Slogan</label>
              <input
                type="text"
                value={sc.tagline}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    siteConfig: { ...d.siteConfig, tagline: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <AdminMediaField
            label="Logo Utama Madrasah (Link URL atau Unggah File)"
            value={sc.logoUrl}
            onChange={handleLogoChange}
            onRequestDelete={requestDelete}
            previewClassName="w-16 h-16 object-contain rounded-full border border-emerald-200 bg-white p-1"
          />

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={syncFavicon}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setSyncFavicon(checked);
                  if (checked) {
                    setDraft((d) => ({
                      ...d,
                      siteConfig: { ...d.siteConfig, faviconUrl: d.siteConfig.logoUrl },
                    }));
                  }
                }}
              />
              <span>Samakan Favicon tab browser otomatis dengan Logo Utama</span>
            </label>

            {!syncFavicon && (
              <AdminMediaField
                label="Favicon Kustom (Link URL atau Unggah File)"
                value={sc.faviconUrl}
                onChange={(val) =>
                  setDraft((d) => ({
                    ...d,
                    siteConfig: { ...d.siteConfig, faviconUrl: val },
                  }))
                }
                onRequestDelete={requestDelete}
                previewClassName="w-10 h-10 object-contain rounded-lg border border-slate-200 bg-white p-1"
              />
            )}
          </div>

          {onSaveImmediately && (
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSaveImmediately(draft)}
                className="px-5 py-2.5 rounded-xl bg-[#157a37] hover:bg-[#0d5728] text-white text-xs font-bold shadow-xs"
              >
                Simpan Logo &amp; Sinkronkan ke Semua Halaman
              </button>
              <button
                type="button"
                onClick={() => handleLogoChange(DEFAULT_MADRASAH_LOGO_DATA_URL)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold"
              >
                Reset Logo Default
              </button>
            </div>
          )}
        </div>

        {/* Real-Time Multi-Surface Preview Card BEFORE Saving */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-emerald-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#0d5728] font-extrabold text-sm">
              <Eye className="w-4 h-4 text-[#157a37]" />
              <span>Preview Real-Time (Sebelum Disimpan)</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700">Live Sync</span>
          </div>

          {/* 1. Preview Tab Browser + Favicon */}
          <div className="rounded-xl border border-slate-200 bg-slate-100 p-3 space-y-2">
            <div className="text-[11px] font-bold text-slate-500">1. Tab Browser &amp; Favicon</div>
            <div className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-t-lg border border-slate-200 shadow-xs max-w-full">
              <img
                src={faviconUrl}
                alt="Preview Favicon"
                className="w-4 h-4 rounded-sm object-contain shrink-0"
              />
              <span className="text-xs font-semibold text-slate-800 truncate">
                {sc.schoolName}
              </span>
            </div>
          </div>

          {/* 2. Preview Header Halaman Utama */}
          <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
            <div className="text-[11px] font-bold text-slate-500">2. Header Halaman Utama</div>
            <div className="flex items-center justify-between gap-2 border border-emerald-100 rounded-lg p-2.5 bg-emerald-50/30">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={logoUrl}
                  alt="Preview Header Logo"
                  className="w-10 h-10 rounded-full object-contain bg-white border border-emerald-100 p-0.5 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#115e2d] truncate">
                    {sc.schoolName}
                  </div>
                  <div className="text-[10px] italic text-emerald-700 truncate">{sc.tagline}</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#facc15] text-[10px] font-bold text-[#113d22] shrink-0">
                PPDB Online
              </span>
            </div>
          </div>

          {/* 3. Preview Halaman Login & Dashboard */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-emerald-50/40 p-3 text-center space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500">3. Halaman Login</div>
              <img
                src={logoUrl}
                alt="Preview Login Logo"
                className="w-12 h-12 rounded-full object-contain bg-white border border-emerald-100 p-0.5 mx-auto"
              />
              <div className="text-[11px] font-bold text-[#0d5728] truncate">
                Portal Admin CMS
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#0d5728] p-3 text-center text-white space-y-1.5">
              <div className="text-[11px] font-bold text-emerald-200">4. Sidebar Dashboard</div>
              <img
                src={logoUrl}
                alt="Preview Dashboard Logo"
                className="w-12 h-12 rounded-full object-contain bg-white p-0.5 mx-auto"
              />
              <div className="text-[11px] font-bold truncate">CMS Madrasah</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const FooterLokasiEditor: React.FC<
  Pick<EditorProps, 'draft' | 'setDraft'>
> = ({ draft, setDraft }) => {
  const sc = draft.siteConfig;
  const updateSc = (key: keyof typeof sc, val: string) =>
    setDraft((d) => ({ ...d, siteConfig: { ...d.siteConfig, [key]: val } }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 w-full">
      <h2 className="text-lg font-extrabold text-[#0d5728]">Pengaturan Footer, Kontak &amp; Peta Lokasi</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Lengkap</label>
          <textarea
            rows={3}
            value={sc.footerAddress}
            onChange={(e) => updateSc('footerAddress', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Telepon</label>
            <input
              type="text"
              value={sc.footerPhone}
              onChange={(e) => updateSc('footerPhone', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono-tabular"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={sc.footerEmail}
              onChange={(e) => updateSc('footerEmail', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Label Pin Peta</label>
          <input
            type="text"
            value={sc.footerMapLabel}
            onChange={(e) => updateSc('footerMapLabel', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Tautan Google Maps</label>
          <input
            type="url"
            value={sc.footerMapLink}
            onChange={(e) => updateSc('footerMapLink', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1">URL Embed Peta (iframe)</label>
          <input
            type="url"
            value={sc.footerMapEmbedUrl}
            onChange={(e) => updateSc('footerMapEmbedUrl', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">YouTube URL</label>
          <input
            type="url"
            value={sc.socialYoutube}
            onChange={(e) => updateSc('socialYoutube', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Facebook URL</label>
          <input
            type="url"
            value={sc.socialFacebook}
            onChange={(e) => updateSc('socialFacebook', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Instagram URL</label>
          <input
            type="url"
            value={sc.socialInstagram}
            onChange={(e) => updateSc('socialInstagram', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp URL</label>
          <input
            type="url"
            value={sc.socialWhatsapp}
            onChange={(e) => updateSc('socialWhatsapp', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Teks Hak Cipta Footer</label>
        <input
          type="text"
          value={sc.copyrightText}
          onChange={(e) => updateSc('copyrightText', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
        />
      </div>
    </div>
  );
};

export const PpdbSettingsEditor: React.FC<EditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const cfg = draft.ppdbConfig;
  const updateCfg = <K extends keyof PpdbConfig>(key: K, val: PpdbConfig[K]) => {
    setDraft((d) => ({
      ...d,
      ppdbConfig: {
        ...d.ppdbConfig,
        [key]: val,
      },
    }));
  };

  return (
    <div className="space-y-6 w-full">
      {/* Status & Header Halaman PPDB */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5 text-[#0d5728]">
            <GraduationCap className="w-5 h-5 text-[#157a37]" />
            <div>
              <h2 className="text-lg font-extrabold">
                Pengaturan Halaman &amp; Formulir PPDB Online
              </h2>
              <p className="text-xs text-slate-500">
                Atur tampilan formulir pendaftaran, syarat pendaftaran, dan alur pendaftaran PPDB.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 cursor-pointer text-xs font-bold text-[#0d5728]">
            <input
              type="checkbox"
              checked={cfg.isOpen}
              onChange={(e) => updateCfg('isOpen', e.target.checked)}
              className="rounded border-emerald-300"
            />
            <span>{cfg.isOpen ? 'Status: Pendaftaran Dibuka' : 'Status: Pendaftaran Ditutup'}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tahun Pelajaran
            </label>
            <input
              type="text"
              value={cfg.yearLabel}
              onChange={(e) => updateCfg('yearLabel', e.target.value)}
              placeholder="2026/2027"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono-tabular"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Utama Halaman PPDB
            </label>
            <input
              type="text"
              value={cfg.heroTitle}
              onChange={(e) => updateCfg('heroTitle', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Subjudul / Deskripsi Singkat Halaman PPDB
          </label>
          <textarea
            rows={2}
            value={cfg.heroSubtitle}
            onChange={(e) => updateCfg('heroSubtitle', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>

        {!cfg.isOpen && (
          <div>
            <label className="block text-xs font-bold text-red-700 mb-1">
              Pesan Saat Pendaftaran Ditutup
            </label>
            <textarea
              rows={2}
              value={cfg.closedMessage}
              onChange={(e) => updateCfg('closedMessage', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-red-200 bg-red-50/40 text-sm"
            />
          </div>
        )}
      </div>

      {/* Syarat & Alur Pendaftaran */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h3 className="text-base font-extrabold text-[#0d5728]">Syarat Pendaftaran</h3>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Bagian Syarat
            </label>
            <input
              type="text"
              value={cfg.requirementsTitle}
              onChange={(e) => updateCfg('requirementsTitle', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Daftar Syarat Pendaftaran (1 poin per baris)
            </label>
            <textarea
              rows={6}
              value={cfg.requirements.join('\n')}
              onChange={(e) =>
                updateCfg(
                  'requirements',
                  e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h3 className="text-base font-extrabold text-[#0d5728]">Alur Pendaftaran</h3>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Bagian Alur
            </label>
            <input
              type="text"
              value={cfg.stepsTitle}
              onChange={(e) => updateCfg('stepsTitle', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tahapan Alur Pendaftaran (1 langkah per baris)
            </label>
            <textarea
              rows={6}
              value={cfg.steps.join('\n')}
              onChange={(e) =>
                updateCfg(
                  'steps',
                  e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Pengaturan Tampilan Formulir */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h3 className="text-base font-extrabold text-[#0d5728]">
          Tampilan Formulir &amp; Kolom Isian
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Formulir Pendaftaran
            </label>
            <input
              type="text"
              value={cfg.formTitle}
              onChange={(e) => updateCfg('formTitle', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Teks Tombol Kirim Pendaftaran
            </label>
            <input
              type="text"
              value={cfg.submitButtonText}
              onChange={(e) => updateCfg('submitButtonText', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Subjudul / Keterangan di Atas Formulir
          </label>
          <input
            type="text"
            value={cfg.formSubtitle}
            onChange={(e) => updateCfg('formSubtitle', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.showNickname}
              onChange={(e) => updateCfg('showNickname', e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Tampilkan Kolom Nama Panggilan</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.showPreviousSchool}
              onChange={(e) => updateCfg('showPreviousSchool', e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Tampilkan Kolom Asal TK / RA</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.showNotesField}
              onChange={(e) => updateCfg('showNotesField', e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Tampilkan Kolom Catatan Tambahan</span>
          </label>
        </div>

        {cfg.showNotesField && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Label Kolom Catatan Tambahan
            </label>
            <input
              type="text"
              value={cfg.notesLabel}
              onChange={(e) => updateCfg('notesLabel', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Pesan Berhasil Daftar
            </label>
            <input
              type="text"
              value={cfg.successTitle}
              onChange={(e) => updateCfg('successTitle', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Isi Pesan Berhasil Daftar
            </label>
            <input
              type="text"
              value={cfg.successMessage}
              onChange={(e) => updateCfg('successMessage', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Pengaturan Brosur & Unduhan PPDB */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5 text-[#0d5728]">
            <ImageIcon className="w-5 h-5 text-[#157a37]" />
            <div>
              <h3 className="text-base font-extrabold">Brosur &amp; Dokumen Unduhan PPDB</h3>
              <p className="text-xs text-slate-500">
                Tampilkan gambar brosur PPDB dan tombol download brosur pada halaman PPDB Online.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 cursor-pointer text-xs font-bold text-[#0d5728]">
            <input
              type="checkbox"
              checked={cfg.showBrochure}
              onChange={(e) => updateCfg('showBrochure', e.target.checked)}
              className="rounded border-emerald-300"
            />
            <span>{cfg.showBrochure ? 'Tampilkan Brosur PPDB' : 'Brosur Disembunyikan'}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Judul Kartu Brosur PPDB
            </label>
            <input
              type="text"
              value={cfg.brochureTitle}
              onChange={(e) => updateCfg('brochureTitle', e.target.value)}
              placeholder="Contoh: Brosur Resmi PPDB TA 2026/2027"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tautan Download File Brosur Tambahan (Opsional PDF/Drive)
            </label>
            <input
              type="url"
              value={cfg.brochureDownloadUrl}
              onChange={(e) => updateCfg('brochureDownloadUrl', e.target.value)}
              placeholder="Kosongkan untuk langsung mengunduh gambar brosur di bawah"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Keterangan Brosur
          </label>
          <textarea
            rows={2}
            value={cfg.brochureDescription}
            onChange={(e) => updateCfg('brochureDescription', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>

        <AdminMediaField
          label="Gambar Brosur PPDB (Link URL atau Unggah File)"
          value={cfg.brochureImageUrl}
          onChange={(val) => updateCfg('brochureImageUrl', val)}
          onRequestDelete={requestDelete}
          previewClassName="w-40 h-28 object-cover rounded-xl border border-slate-200"
        />
      </div>
    </div>
  );
};

export const DaftarPpdbEditor: React.FC<{
  registrations: PpdbRegistration[];
  schoolName?: string;
  onUpdateStatus: (id: string, status: PpdbRegistration['status']) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onBulkImport: (items: PpdbRegistration[], mode: 'append' | 'replace') => Promise<void>;
  requestDelete: RequestDeleteFn;
}> = ({
  registrations,
  schoolName = 'MI Nurul Hikmah Dukuhbenda',
  onUpdateStatus,
  onDelete,
  onBulkImport,
  requestDelete,
}) => {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();
  const filtered = registrations.filter((r) => {
    if (statusFilter !== 'Semua' && r.status !== statusFilter) return false;
    if (!q) return true;
    return (
      r.id.toLowerCase().includes(q) ||
      r.fullName.toLowerCase().includes(q) ||
      r.parentName.toLowerCase().includes(q) ||
      r.parentPhone.toLowerCase().includes(q) ||
      r.nik.toLowerCase().includes(q) ||
      r.previousSchool.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 w-full">
      <AdminBulkToolbar<PpdbRegistration>
        title="Daftar Pendaftar PPDB Online"
        subtitle="Kelola pendaftar baru, hubungi orang tua langsung via WhatsApp, atau export & import masal data PPDB."
        totalCount={registrations.length}
        entity="ppdb"
        sheetName="PPDB"
        filePrefix="daftar-ppdb"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        getExportRows={() => ppdbToExcelRows(registrations)}
        parseImportedRows={(rawRows) => parsePpdbImport(rawRows)}
        onApplyImport={(items, mode) => {
          void onBulkImport(items, mode);
        }}
        getPreviewTitle={(item) => `${item.fullName} (${item.id})`}
        getPreviewSubtitle={(item) =>
          `${item.parentName} · ${item.parentPhone || '-'} · ${item.status}`
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-bold text-slate-600">Filter Status Pendaftaran:</div>
        <div className="flex flex-wrap gap-2">
          {['Semua', 'Menunggu', 'Diterima', 'Cadangan', 'Ditolak'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                statusFilter === st
                  ? 'bg-[#157a37] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
              <th className="py-3 px-4">No. Reg</th>
              <th className="py-3 px-4">Nama Lengkap</th>
              <th className="py-3 px-4">JK / TTL</th>
              <th className="py-3 px-4">Orang Tua &amp; WA</th>
              <th className="py-3 px-4">Asal TK/RA</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500 text-sm">
                  Belum ada data pendaftar yang cocok dengan pencarian/filter ini.
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const waUrl = buildPpdbWhatsappUrl(item, schoolName);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono-tabular text-xs font-bold text-[#0d5728]">
                      {item.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{item.fullName}</div>
                      <div className="text-xs text-slate-500 font-mono-tabular">NIK: {item.nik}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <div>{item.gender}</div>
                      <div className="tabular-nums">
                        {item.birthPlace}, {item.birthDate}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-semibold text-slate-800">{item.parentName}</div>
                      <div className="font-mono-tabular text-emerald-700">{item.parentPhone || '-'}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{item.previousSchool || '-'}</td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Ubah status ${item.fullName}`}
                        value={item.status}
                        onChange={(e) =>
                          onUpdateStatus(item.id, e.target.value as PpdbRegistration['status'])
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                      >
                        <option value="Menunggu">Menunggu</option>
                        <option value="Diterima">Diterima</option>
                        <option value="Cadangan">Cadangan</option>
                        <option value="Ditolak">Ditolak</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {waUrl ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Kirim chat WhatsApp ke ${item.parentName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold text-[#0d5728] transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-[#157a37]" />
                            <span>Chat WA</span>
                          </a>
                        ) : (
                          <span className="px-2 py-1 text-[11px] text-slate-400">
                            No. WA Kosong
                          </span>
                        )}
                        <button
                          type="button"
                          aria-label={`Hapus pendaftar ${item.fullName}`}
                          onClick={() =>
                            requestDelete(
                              `Pendaftar PPDB: ${item.fullName} (${item.id})`,
                              () => void onDelete(item.id),
                              'Data calon peserta didik ini akan dihapus permanen dari database.'
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50/70 hover:bg-red-100 text-xs font-bold text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const SpreadsheetAkunEditor: React.FC<{ onDataReload?: () => void }> = ({
  onDataReload,
}) => {
  const [settings, setSettings] = useState<IntegrationSettings>({
    isPreview: true,
    gasWebAppUrl: '',
  });
  const [adminUsername, setAdminUsername] = useState('admin');
  const [hasEnvAdmin, setHasEnvAdmin] = useState(false);
  const [codeGsContent, setCodeGsContent] = useState('');
  const [showCodeGs, setShowCodeGs] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [credMsg, setCredMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/admin/settings', { credentials: 'include' })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok && json.settings) {
          setSettings(json.settings);
          setAdminUsername(json.adminUsername || 'admin');
          setNewUsername(json.adminUsername || 'admin');
          setHasEnvAdmin(Boolean(json.hasEnvAdmin));
        }
      })
      .catch(() => {});

    fetch('/api/code-gs', { credentials: 'include' })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok && json.content) setCodeGsContent(json.content);
      })
      .catch(() => {});
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: JSON.stringify(settings),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setMsg({ type: 'err', text: json.error || 'Gagal menyimpan pengaturan.' });
      return;
    }
    setMsg({
      type: 'ok',
      text: settings.isPreview
        ? 'Mode Preview aktif (IS_PREVIEW = true). Website menggunakan data dummy lokal.'
        : 'Mode Live Spreadsheet aktif (IS_PREVIEW = false). Website membaca data dari Google Spreadsheet.',
    });
    onDataReload?.();
  };

  const handleTestGas = async () => {
    setMsg(null);
    const res = await fetch('/api/admin/test-spreadsheet', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: JSON.stringify({ gasWebAppUrl: settings.gasWebAppUrl }),
    });
    const json = (await res.json()) as { ok: boolean; message?: string; error?: string };
    setMsg({
      type: res.ok && json.ok ? 'ok' : 'err',
      text: json.message || json.error || 'Tes koneksi selesai.',
    });
  };

  const handleChangeCreds = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredMsg(null);
    const res = await fetch('/api/admin/credentials', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: JSON.stringify({
        currentPassword,
        newUsername,
        newPassword,
      }),
    });
    const json = (await res.json()) as { ok: boolean; username?: string; error?: string };
    if (!res.ok || !json.ok) {
      setCredMsg({ type: 'err', text: json.error || 'Gagal memperbarui akun admin.' });
      return;
    }
    setAdminUsername(json.username || newUsername);
    setCurrentPassword('');
    setNewPassword('');
    setCredMsg({ type: 'ok', text: 'Username & password terenkripsi berhasil diperbarui.' });
  };

  const handleCopyCodeGs = async () => {
    if (!codeGsContent) return;
    await navigator.clipboard.writeText(codeGsContent);
    setMsg({ type: 'ok', text: 'Kode code.gs berhasil disalin ke clipboard.' });
  };

  const handleDownloadCodeGs = () => {
    if (!codeGsContent) return;
    const blob = new Blob([codeGsContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'code.gs';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 w-full">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Konfigurasi Spreadsheet & IS_PREVIEW */}
        <form
          onSubmit={handleSaveSettings}
          className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-[#0d5728]">
            <Database className="w-5 h-5 text-[#157a37]" />
            <h2 className="text-lg font-extrabold">Integrasi Google Spreadsheet (code.gs)</h2>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-800">
                Status IS_PREVIEW Saat Ini:{' '}
                <span className="font-mono-tabular text-[#157a37]">
                  {settings.isPreview ? 'true (Data Dummy Preview)' : 'false (Data Asli Spreadsheet)'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Ubah ke false setelah URL Web App Apps Script (code.gs) terpasang dan diuji.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800">
              <input
                type="checkbox"
                checked={settings.isPreview}
                onChange={(e) => setSettings((s) => ({ ...s, isPreview: e.target.checked }))}
              />
              <span>Aktifkan IS_PREVIEW (Dummy)</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              URL Web App Google Apps Script (Deployment code.gs)
            </label>
            <input
              type="url"
              value={settings.gasWebAppUrl}
              onChange={(e) => setSettings((s) => ({ ...s, gasWebAppUrl: e.target.value }))}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm font-mono-tabular"
            />
          </div>

          {msg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                msg.type === 'ok'
                  ? 'bg-emerald-50 text-[#0d5728] border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{msg.text}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#157a37] hover:bg-[#0d5728] text-white text-xs font-bold"
            >
              Simpan Pengaturan Sumber Data
            </button>
            <button
              type="button"
              onClick={handleTestGas}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tes Koneksi Spreadsheet</span>
            </button>
          </div>
        </form>

        {/* Pengaturan Akun Admin & Enkripsi */}
        <form
          onSubmit={handleChangeCreds}
          className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-[#0d5728]">
            <KeyRound className="w-5 h-5 text-[#157a37]" />
            <h2 className="text-lg font-extrabold">Keamanan &amp; Akun Admin</h2>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-[#0d5728] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#157a37]" />
            <span>
              Login aktif sebagai <strong>{adminUsername}</strong>. Password dienkripsi dengan scrypt salted hash di server.
            </span>
          </div>

          {hasEnvAdmin ? (
            <p className="text-xs text-slate-600">
              Kredensial admin saat ini dikelola melalui variabel lingkungan server (Secrets).
            </p>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Username Baru</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password Saat Ini</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password Baru (min. 6 karakter)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              {credMsg && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold ${
                    credMsg.type === 'ok'
                      ? 'bg-emerald-50 text-[#0d5728] border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {credMsg.text}
                </div>
              )}
              <button
                type="submit"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
              >
                Perbarui Username &amp; Password
              </button>
            </>
          )}
        </form>
      </div>

      {/* Viewer / Download Backend code.gs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#0d5728]">
            <Code2 className="w-5 h-5 text-[#157a37]" />
            <div>
              <h3 className="text-base font-extrabold">File Backend Google Apps Script (code.gs)</h3>
              <p className="text-xs text-slate-500">
                Salin atau unduh file code.gs ini ke Google Spreadsheet &gt; Ekstensi &gt; Apps Script.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowCodeGs((s) => !s)}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {showCodeGs ? 'Sembunyikan Kode' : 'Lihat Kode code.gs'}
            </button>
            <button
              type="button"
              onClick={handleCopyCodeGs}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 text-[#0d5728] border border-emerald-200 text-xs font-bold hover:bg-emerald-100"
            >
              <Copy className="w-3.5 h-3.5" /> Salin code.gs
            </button>
            <button
              type="button"
              onClick={handleDownloadCodeGs}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#157a37] text-white text-xs font-bold hover:bg-[#0d5728]"
            >
              <Download className="w-3.5 h-3.5" /> Unduh code.gs
            </button>
          </div>
        </div>

        {showCodeGs && (
          <pre className="bg-slate-950 text-emerald-100 p-4 rounded-xl text-xs font-mono-tabular overflow-x-auto max-h-96">
            {codeGsContent || 'Memuat code.gs...'}
          </pre>
        )}
      </div>
    </div>
  );
};
