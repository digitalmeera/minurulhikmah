import React, { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import {
  BeritaItem,
  CmsData,
  InfoAkademikItem,
  ProgramBelajarItem,
} from '../../types/cms';
import { sanitizeMediaUrl } from '../../utils/cmsLogic';
import { AdminMediaField } from './AdminMediaField';

export type RequestDeleteFn = (
  itemName: string,
  onConfirm: () => void,
  description?: string
) => void;

interface EditorProps {
  draft: CmsData;
  setDraft: React.Dispatch<React.SetStateAction<CmsData>>;
  requestDelete: RequestDeleteFn;
}

export const KontenBerandaEditor: React.FC<EditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const sc = draft.siteConfig;
  const updateSc = (key: keyof typeof sc, val: string) =>
    setDraft((d) => ({ ...d, siteConfig: { ...d.siteConfig, [key]: val } }));

  return (
    <div className="space-y-6 w-full">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-[#0d5728]">Banner Hero Utama</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Teks Sambutan Atas</label>
            <input
              type="text"
              value={sc.heroGreeting}
              onChange={(e) => updateSc('heroGreeting', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Judul Utama Hero</label>
            <input
              type="text"
              value={sc.heroHeadline}
              onChange={(e) => updateSc('heroHeadline', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Badge Kuning Hero</label>
            <input
              type="text"
              value={sc.heroBadge}
              onChange={(e) => updateSc('heroBadge', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Teks Tombol CTA Hero</label>
            <input
              type="text"
              value={sc.heroCtaText}
              onChange={(e) => updateSc('heroCtaText', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Kutipan / Motto Hero</label>
          <input
            type="text"
            value={sc.heroQuote}
            onChange={(e) => updateSc('heroQuote', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <AdminMediaField
          label="Foto Latar Hero Beranda"
          value={sc.heroImage}
          onChange={(val) => updateSc('heroImage', val)}
          onRequestDelete={requestDelete}
          previewClassName="w-40 h-24 object-cover rounded-lg border border-slate-200"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-[#0d5728]">4 Pilar Unggulan Beranda (RCTI)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {draft.pillars.map((pillar, idx) => (
            <div key={pillar.id} className="p-4 rounded-xl border border-slate-200 space-y-3 bg-slate-50/50">
              <div className="text-xs font-bold text-[#157a37]">Pilar #{idx + 1}</div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Judul</label>
                <input
                  type="text"
                  value={pillar.title}
                  onChange={(e) => {
                    const next = [...draft.pillars];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setDraft((d) => ({ ...d, pillars: next }));
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Subjudul</label>
                <input
                  type="text"
                  value={pillar.subtitle}
                  onChange={(e) => {
                    const next = [...draft.pillars];
                    next[idx] = { ...next[idx], subtitle: e.target.value };
                    setDraft((d) => ({ ...d, pillars: next }));
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TentangKamiEditor: React.FC<EditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const sc = draft.siteConfig;
  const updateSc = (key: keyof typeof sc, val: string) =>
    setDraft((d) => ({ ...d, siteConfig: { ...d.siteConfig, [key]: val } }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 w-full">
      <h2 className="text-lg font-extrabold text-[#0d5728]">Pengaturan Section &amp; Halaman Tentang Kami</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Label Badge</label>
          <input
            type="text"
            value={sc.aboutBadge}
            onChange={(e) => updateSc('aboutBadge', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Judul Section</label>
          <input
            type="text"
            value={sc.aboutTitle}
            onChange={(e) => updateSc('aboutTitle', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Deskripsi Ringkas Beranda (gunakan **kata** untuk huruf tebal)
        </label>
        <textarea
          rows={3}
          value={sc.aboutDescription}
          onChange={(e) => updateSc('aboutDescription', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Sejarah &amp; Profil Lengkap (Halaman Tentang Kami)
        </label>
        <textarea
          rows={5}
          value={sc.aboutFullHistory}
          onChange={(e) => updateSc('aboutFullHistory', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">NPSN</label>
          <input
            type="text"
            value={sc.npsn}
            onChange={(e) => updateSc('npsn', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono-tabular"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Akreditasi</label>
          <input
            type="text"
            value={sc.accreditation}
            onChange={(e) => updateSc('accreditation', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Tahun Berdiri</label>
          <input
            type="text"
            value={sc.foundedYear}
            onChange={(e) => updateSc('foundedYear', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono-tabular"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Jumlah Siswa</label>
          <input
            type="text"
            value={sc.studentCount}
            onChange={(e) => updateSc('studentCount', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
      </div>

      <AdminMediaField
        label="Foto Gedung Madrasah (Section Tentang Kami)"
        value={sc.aboutImage}
        onChange={(val) => updateSc('aboutImage', val)}
        onRequestDelete={requestDelete}
        previewClassName="w-36 h-24 object-cover rounded-lg border border-slate-200"
      />
    </div>
  );
};

export const KepalaMadrasahEditor: React.FC<EditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const km = draft.kepalaMadrasah;
  const updateKm = (key: keyof typeof km, val: string | string[]) =>
    setDraft((d) => ({ ...d, kepalaMadrasah: { ...d.kepalaMadrasah, [key]: val } }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 w-full">
      <h2 className="text-lg font-extrabold text-[#0d5728]">Profil &amp; Sambutan Kepala Madrasah</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap &amp; Gelar</label>
          <input
            type="text"
            value={km.name}
            onChange={(e) => updateKm('name', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Jabatan</label>
          <input
            type="text"
            value={km.role}
            onChange={(e) => updateKm('role', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">NIP</label>
          <input
            type="text"
            value={km.nip}
            onChange={(e) => updateKm('nip', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono-tabular"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Pendidikan Terakhir</label>
          <input
            type="text"
            value={km.education}
            onChange={(e) => updateKm('education', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Pengalaman</label>
          <input
            type="text"
            value={km.experience}
            onChange={(e) => updateKm('experience', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Motto Kepemimpinan</label>
        <input
          type="text"
          value={km.motto}
          onChange={(e) => updateKm('motto', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Isi Sambutan (pisahkan paragraf dengan baris kosong)
        </label>
        <textarea
          rows={7}
          value={km.greetingParagraphs.join('\n\n')}
          onChange={(e) =>
            updateKm(
              'greetingParagraphs',
              e.target.value
                .split(/\n{2,}/)
                .map((p) => p.trim())
                .filter(Boolean)
            )
          }
          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
        />
      </div>

      <AdminMediaField
        label="Foto Kepala Madrasah"
        value={km.photoUrl}
        onChange={(val) => updateKm('photoUrl', val)}
        onRequestDelete={requestDelete}
        previewClassName="w-24 h-24 object-cover rounded-xl border border-slate-200"
      />
    </div>
  );
};

export const VisiMisiEditor: React.FC<EditorProps> = ({ draft, setDraft }) => {
  const vm = draft.visiMisi;
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 w-full">
      <h2 className="text-lg font-extrabold text-[#0d5728]">Pengaturan Visi, Misi &amp; Tujuan</h2>
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Visi Madrasah</label>
        <textarea
          rows={2}
          value={vm.visi}
          onChange={(e) => setDraft((d) => ({ ...d, visiMisi: { ...d.visiMisi, visi: e.target.value } }))}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Daftar Misi (1 poin per baris)
          </label>
          <textarea
            rows={7}
            value={vm.misi.join('\n')}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                visiMisi: {
                  ...d.visiMisi,
                  misi: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                },
              }))
            }
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Daftar Tujuan (1 poin per baris)
          </label>
          <textarea
            rows={7}
            value={vm.tujuan.join('\n')}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                visiMisi: {
                  ...d.visiMisi,
                  tujuan: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                },
              }))
            }
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
      </div>
    </div>
  );
};

export const ProgramBelajarEditor: React.FC<EditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const addItem = () => {
    const item: ProgramBelajarItem = {
      id: `prog-${Date.now()}`,
      title: 'Program Unggulan Baru',
      category: 'Akademik',
      schedule: 'Terjadwal',
      description: 'Deskripsi singkat program pembelajaran.',
      highlights: ['Poin keunggulan pertama'],
      imageUrl: '/src/assets/images/school_building_front_1797477289104.jpg',
      isFeatured: true,
    };
    setDraft((d) => ({ ...d, programBelajar: [item, ...d.programBelajar] }));
  };

  return (
    <div className="space-y-4 w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#0d5728]">Program Belajar &amp; Program Unggulan</h2>
          <p className="text-xs text-slate-500">
            Kelola daftar program belajar dan centang “Program Unggulan” agar tampil di Halaman Utama di bawah Tentang Kami.
          </p>
        </div>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#157a37] text-white text-xs font-bold hover:bg-[#0d5728]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Program</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {draft.programBelajar.map((prog, idx) => (
          <div key={prog.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#157a37]">Program #{idx + 1}</span>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d5728] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(prog.isFeatured)}
                    onChange={(e) => {
                      const next = [...draft.programBelajar];
                      next[idx] = { ...next[idx], isFeatured: e.target.checked };
                      setDraft((d) => ({ ...d, programBelajar: next }));
                    }}
                    className="rounded border-emerald-300"
                  />
                  <span>Program Unggulan (Beranda)</span>
                </label>
                <button
                  type="button"
                  aria-label={`Hapus ${prog.title}`}
                  onClick={() =>
                    requestDelete(`Program Belajar: ${prog.title}`, () =>
                      setDraft((d) => ({
                        ...d,
                        programBelajar: d.programBelajar.filter((p) => p.id !== prog.id),
                      }))
                    )
                  }
                  className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </div>
            <input
              type="text"
              value={prog.title}
              onChange={(e) => {
                const next = [...draft.programBelajar];
                next[idx] = { ...next[idx], title: e.target.value };
                setDraft((d) => ({ ...d, programBelajar: next }));
              }}
              placeholder="Judul Program"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={prog.category}
                onChange={(e) => {
                  const next = [...draft.programBelajar];
                  next[idx] = { ...next[idx], category: e.target.value };
                  setDraft((d) => ({ ...d, programBelajar: next }));
                }}
                placeholder="Kategori"
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={prog.schedule}
                onChange={(e) => {
                  const next = [...draft.programBelajar];
                  next[idx] = { ...next[idx], schedule: e.target.value };
                  setDraft((d) => ({ ...d, programBelajar: next }));
                }}
                placeholder="Jadwal"
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={prog.description}
              onChange={(e) => {
                const next = [...draft.programBelajar];
                next[idx] = { ...next[idx], description: e.target.value };
                setDraft((d) => ({ ...d, programBelajar: next }));
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
            />
            <textarea
              rows={2}
              value={prog.highlights.join('\n')}
              onChange={(e) => {
                const next = [...draft.programBelajar];
                next[idx] = {
                  ...next[idx],
                  highlights: e.target.value.split('\n').filter(Boolean),
                };
                setDraft((d) => ({ ...d, programBelajar: next }));
              }}
              placeholder="Poin keunggulan (1 per baris)"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
            />
            <AdminMediaField
              label="Gambar Program (Link URL atau Unggah File)"
              value={prog.imageUrl || ''}
              onChange={(val) => {
                const next = [...draft.programBelajar];
                next[idx] = { ...next[idx], imageUrl: val };
                setDraft((d) => ({ ...d, programBelajar: next }));
              }}
              onRequestDelete={requestDelete}
            />
          </div>
        ))}
      </div>
    </div>
  );
};


export const InfoAkademikEditor: React.FC<EditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const addInfo = () => {
    const item: InfoAkademikItem = {
      id: `info-${Date.now()}`,
      title: 'Pengumuman Akademik Baru',
      date: new Date().toISOString().slice(0, 10),
      category: 'Pengumuman',
      summary: 'Ringkasan pengumuman madrasah.',
      details: 'Detail lengkap informasi akademik.',
    };
    setDraft((d) => ({ ...d, infoAkademik: [item, ...d.infoAkademik] }));
  };

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 p-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#0d5728]">Info Akademik &amp; Pengumuman</h2>
          <p className="text-xs text-slate-500">Kelola kalender pendidikan, jadwal, dan tata tertib.</p>
        </div>
        <button
          type="button"
          onClick={addInfo}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#157a37] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Tambah Info
        </button>
      </div>

      <div className="space-y-3">
        {draft.infoAkademik.map((info, idx) => (
          <div key={info.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <select
                  value={info.category}
                  onChange={(e) => {
                    const next = [...draft.infoAkademik];
                    next[idx] = {
                      ...next[idx],
                      category: e.target.value as InfoAkademikItem['category'],
                    };
                    setDraft((d) => ({ ...d, infoAkademik: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                >
                  <option value="Pengumuman">Pengumuman</option>
                  <option value="Kalender">Kalender</option>
                  <option value="Jadwal">Jadwal</option>
                  <option value="Tata Tertib">Tata Tertib</option>
                </select>
                <input
                  type="date"
                  value={info.date}
                  onChange={(e) => {
                    const next = [...draft.infoAkademik];
                    next[idx] = { ...next[idx], date: e.target.value };
                    setDraft((d) => ({ ...d, infoAkademik: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <button
                type="button"
                aria-label={`Hapus info ${info.title}`}
                onClick={() =>
                  requestDelete(`Info Akademik: ${info.title}`, () =>
                    setDraft((d) => ({
                      ...d,
                      infoAkademik: d.infoAkademik.filter((x) => x.id !== info.id),
                    }))
                  )
                }
                className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus
              </button>
            </div>
            <input
              type="text"
              value={info.title}
              onChange={(e) => {
                const next = [...draft.infoAkademik];
                next[idx] = { ...next[idx], title: e.target.value };
                setDraft((d) => ({ ...d, infoAkademik: next }));
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
            />
            <input
              type="text"
              value={info.summary}
              onChange={(e) => {
                const next = [...draft.infoAkademik];
                next[idx] = { ...next[idx], summary: e.target.value };
                setDraft((d) => ({ ...d, infoAkademik: next }));
              }}
              placeholder="Ringkasan"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
            />
            <textarea
              rows={2}
              value={info.details}
              onChange={(e) => {
                const next = [...draft.infoAkademik];
                next[idx] = { ...next[idx], details: e.target.value };
                setDraft((d) => ({ ...d, infoAkademik: next }));
              }}
              placeholder="Detail pengumuman"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const BeritaAgendaEditor: React.FC<EditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const [editingId, setEditingId] = useState<string | null>(
    draft.berita[0]?.id ?? null
  );

  const addArticle = () => {
    const newItem: BeritaItem = {
      id: `berita-${Date.now()}`,
      title: 'Artikel Kegiatan Baru MI Nurul Hikmah',
      date: new Date().toISOString().slice(0, 10),
      category: 'Kegiatan',
      author: 'Admin Madrasah',
      excerpt: 'Ringkasan singkat artikel kegiatan madrasah.',
      content: 'Tulis isi artikel blog atau agenda lengkap di sini.',
      imageUrl: '/src/assets/images/news_maulid_nabi_1797477290812.jpg',
      isAgenda: false,
      eventTime: '',
      eventLocation: '',
    };
    setDraft((d) => ({ ...d, berita: [newItem, ...d.berita] }));
    setEditingId(newItem.id);
  };

  const activeIdx = draft.berita.findIndex((b) => b.id === editingId);
  const activeItem = activeIdx >= 0 ? draft.berita[activeIdx] : null;

  const updateActive = (patch: Partial<BeritaItem>) => {
    if (activeIdx < 0) return;
    const next = [...draft.berita];
    next[activeIdx] = { ...next[activeIdx], ...patch };
    setDraft((d) => ({ ...d, berita: next }));
  };

  return (
    <div className="space-y-5 w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#0d5728]">Manajemen Artikel Blog, Berita &amp; Agenda</h2>
          <p className="text-xs text-slate-500">Tambah, sunting, atau hapus artikel berita dan agenda sekolah secara dinamis.</p>
        </div>
        <button
          type="button"
          onClick={addArticle}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#157a37] hover:bg-[#0d5728] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>Tulis Artikel / Agenda Baru</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 max-h-[680px] overflow-y-auto">
          {draft.berita.map((b) => (
            <div
              key={b.id}
              className={`p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                editingId === b.id
                  ? 'border-[#157a37] bg-emerald-50/70'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <img
                src={sanitizeMediaUrl(b.imageUrl) || '/src/assets/images/news_maulid_nabi_1797477290812.jpg'}
                alt={b.title}
                referrerPolicy="no-referrer"
                className="w-16 h-12 rounded-lg object-cover shrink-0 bg-slate-100"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-[#157a37]">
                  {b.isAgenda ? 'Agenda' : 'Berita'} · {b.category} · {b.date}
                </div>
                <div className="text-sm font-bold text-slate-900 truncate">{b.title}</div>
                <div className="flex items-center gap-3 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingId(b.id)}
                    className="text-xs font-bold text-[#157a37] inline-flex items-center gap-1 hover:underline"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus artikel ${b.title}`}
                    onClick={() =>
                      requestDelete(`Artikel / Agenda: ${b.title}`, () => {
                        const remaining = draft.berita.filter((x) => x.id !== b.id);
                        setDraft((d) => ({ ...d, berita: remaining }));
                        if (editingId === b.id) setEditingId(remaining[0]?.id ?? null);
                      })
                    }
                    className="text-xs font-semibold text-red-600 inline-flex items-center gap-1 hover:underline"
                  >
                    <Trash2 className="w-3 h-3" /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          {activeItem ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-[#0d5728]">Editor Artikel / Agenda</h3>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(activeItem.isAgenda)}
                    onChange={(e) => updateActive({ isAgenda: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span>Tandai sebagai Agenda Kegiatan</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Judul Artikel</label>
                <input
                  type="text"
                  value={activeItem.title}
                  onChange={(e) => updateActive({ title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={activeItem.date}
                    onChange={(e) => updateActive({ date: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={activeItem.category}
                    onChange={(e) => updateActive({ category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Penulis</label>
                  <input
                    type="text"
                    value={activeItem.author}
                    onChange={(e) => updateActive({ author: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>

              {activeItem.isAgenda && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Waktu Agenda</label>
                    <input
                      type="text"
                      value={activeItem.eventTime || ''}
                      onChange={(e) => updateActive({ eventTime: e.target.value })}
                      placeholder="08.00 – 11.30 WIB"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Lokasi Agenda</label>
                    <input
                      type="text"
                      value={activeItem.eventLocation || ''}
                      onChange={(e) => updateActive({ eventLocation: e.target.value })}
                      placeholder="Aula Madrasah"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ringkasan (Tampil di Kartu Beranda)</label>
                <textarea
                  rows={2}
                  value={activeItem.excerpt}
                  onChange={(e) => updateActive({ excerpt: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Isi Lengkap Artikel</label>
                <textarea
                  rows={6}
                  value={activeItem.content}
                  onChange={(e) => updateActive({ content: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              <AdminMediaField
                label="Gambar Sampul Artikel"
                value={activeItem.imageUrl}
                onChange={(val) => updateActive({ imageUrl: val })}
                onRequestDelete={requestDelete}
              />
            </>
          ) : (
            <div className="text-center py-12 text-sm text-slate-500">
              Pilih artikel di sebelah kiri atau klik tombol “Tulis Artikel / Agenda Baru”.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


