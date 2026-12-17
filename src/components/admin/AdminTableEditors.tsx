import React, { useMemo, useState } from 'react';
import { Edit3, Trash2, X } from 'lucide-react';
import {
  CmsData,
  EkstrakurikulerItem,
  FasilitasItem,
  GaleriItem,
  GuruStaffItem,
  PrestasiItem,
} from '../../types/cms';
import { formatIndoDateParts, getInitials, sanitizeMediaUrl } from '../../utils/cmsLogic';
import {
  ekstrakurikulerToExcelRows,
  fasilitasToExcelRows,
  galeriToExcelRows,
  guruStaffToExcelRows,
  parseEkstrakurikulerImport,
  parseFasilitasImport,
  parseGaleriImport,
  parseGuruStaffImport,
  parsePrestasiImport,
  prestasiToExcelRows,
} from '../../utils/excelBulkLogic';
import { AdminBulkToolbar } from './AdminBulkToolbar';
import type { RequestDeleteFn } from './AdminContentEditors';
import { AdminMediaField } from './AdminMediaField';

interface TableEditorProps {
  draft: CmsData;
  setDraft: React.Dispatch<React.SetStateAction<CmsData>>;
  requestDelete: RequestDeleteFn;
}

interface EditModalShellProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  submitLabel: string;
  children: React.ReactNode;
}

const EditModalShell: React.FC<EditModalShellProps> = ({
  open,
  title,
  onClose,
  onSubmit,
  submitLabel,
  children,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <form
        onSubmit={onSubmit}
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-emerald-100 overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <h3 className="text-base font-extrabold text-[#0d5728]">{title}</h3>
          <button
            type="button"
            aria-label="Tutup form"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-4 overflow-y-auto">{children}</div>
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#157a37] hover:bg-[#0d5728] text-white text-xs font-bold shadow-xs"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
};

// ============================================================================
// 1. EKSTRAKULIKULER (Table + Edit/Delete + Excel Export/Bulk Import)
// ============================================================================
export const EkstrakurikulerEditor: React.FC<TableEditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<EkstrakurikulerItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return draft.ekstrakurikuler;
    return draft.ekstrakurikuler.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.coach.toLowerCase().includes(q) ||
        e.schedule.toLowerCase().includes(q)
    );
  }, [draft.ekstrakurikuler, query]);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `ekstra-${Date.now()}`,
      name: '',
      category: 'Minat & Bakat',
      coach: '',
      schedule: '',
      description: '',
      imageUrl: '/src/assets/images/news_pramuka_scout_1797477290108.jpg',
    });
  };

  const openEdit = (item: EkstrakurikulerItem) => {
    setIsNew(false);
    setEditing({ ...item });
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setDraft((d) => ({
      ...d,
      ekstrakurikuler: isNew
        ? [editing, ...d.ekstrakurikuler]
        : d.ekstrakurikuler.map((x) => (x.id === editing.id ? editing : x)),
    }));
    setEditing(null);
  };

  return (
    <div className="space-y-4 w-full">
      <AdminBulkToolbar<EkstrakurikulerItem>
        title="Ekstrakulikuler Madrasah"
        subtitle="Kelola daftar kegiatan pengembangan minat & bakat siswa dalam format tabel, export Excel, atau import masal."
        totalCount={draft.ekstrakurikuler.length}
        entity="ekstrakurikuler"
        sheetName="Ekstrakulikuler"
        filePrefix="ekstrakulikuler-madrasah"
        addLabel="Tambah Ekskul"
        searchQuery={query}
        onSearchChange={setQuery}
        onAdd={openNew}
        getExportRows={() => ekstrakurikulerToExcelRows(draft.ekstrakurikuler)}
        parseImportedRows={(rows) => parseEkstrakurikulerImport(rows)}
        onApplyImport={(items, mode) =>
          setDraft((d) => ({
            ...d,
            ekstrakurikuler: mode === 'replace' ? items : [...items, ...d.ekstrakurikuler],
          }))
        }
        getPreviewTitle={(item) => item.name}
        getPreviewSubtitle={(item) => `${item.category} · Pembina: ${item.coach}`}
      />

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
              <th className="py-3 px-4 w-12">No</th>
              <th className="py-3 px-4">Nama Ekstrakulikuler</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Pembina</th>
              <th className="py-3 px-4">Jadwal</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500 text-sm">
                  Belum ada data ekstrakulikuler yang sesuai.
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                const img = sanitizeMediaUrl(item.imageUrl);
                return (
                  <tr key={item.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-3 px-4 text-xs font-bold text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={img || '/src/assets/images/news_pramuka_scout_1797477290108.jpg'}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900">{item.name}</div>
                          <div className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-50 text-[#157a37] text-xs font-bold">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                      {item.coach}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{item.schedule}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit ekstrakurikuler ${item.name}`}
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 text-[#0d5728] text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus ekstrakurikuler ${item.name}`}
                          onClick={() =>
                            requestDelete(`Ekstrakurikuler: ${item.name}`, () =>
                              setDraft((d) => ({
                                ...d,
                                ekstrakurikuler: d.ekstrakurikuler.filter(
                                  (x) => x.id !== item.id
                                ),
                              }))
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold"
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

      <EditModalShell
        open={Boolean(editing)}
        title={isNew ? 'Tambah Ekstrakulikuler Baru' : 'Edit Data Ekstrakulikuler'}
        onClose={() => setEditing(null)}
        onSubmit={handleSaveModal}
        submitLabel={isNew ? 'Tambah Data' : 'Simpan Perubahan'}
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Ekstrakulikuler *
                </label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Contoh: Pramuka Penggalang"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                <input
                  type="text"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pembina</label>
                <input
                  type="text"
                  value={editing.coach}
                  onChange={(e) => setEditing({ ...editing, coach: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jadwal</label>
                <input
                  type="text"
                  value={editing.schedule}
                  onChange={(e) => setEditing({ ...editing, schedule: e.target.value })}
                  placeholder="Sabtu, 13.00 – 15.00 WIB"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <AdminMediaField
              label="Foto Kegiatan"
              value={editing.imageUrl}
              onChange={(val) => setEditing({ ...editing, imageUrl: val })}
              onRequestDelete={requestDelete}
            />
          </>
        )}
      </EditModalShell>
    </div>
  );
};

// ============================================================================
// 2. PRESTASI (Table + Edit/Delete + Excel Export/Bulk Import)
// ============================================================================
export const PrestasiEditor: React.FC<TableEditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<PrestasiItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const list = draft.prestasi || [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.studentOrTeam.toLowerCase().includes(q) ||
        p.level.toLowerCase().includes(q) ||
        p.rank.toLowerCase().includes(q) ||
        p.year.toLowerCase().includes(q)
    );
  }, [list, query]);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `pres-${Date.now()}`,
      title: '',
      studentOrTeam: '',
      level: 'Kabupaten',
      rank: 'Juara 1',
      year: String(new Date().getFullYear()),
      category: 'Akademik',
      description: '',
      imageUrl: '/src/assets/images/news_literasi_library_1797477290483.jpg',
    });
  };

  const openEdit = (item: PrestasiItem) => {
    setIsNew(false);
    setEditing({ ...item });
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setDraft((d) => ({
      ...d,
      prestasi: isNew
        ? [editing, ...(d.prestasi || [])]
        : (d.prestasi || []).map((x) => (x.id === editing.id ? editing : x)),
    }));
    setEditing(null);
  };

  return (
    <div className="space-y-4 w-full">
      <AdminBulkToolbar<PrestasiItem>
        title="Manajemen Prestasi Madrasah"
        subtitle="Kelola daftar kejuaraan siswa dalam format tabel, export Excel, atau import data masal."
        totalCount={list.length}
        entity="prestasi"
        sheetName="Prestasi"
        filePrefix="prestasi-madrasah"
        addLabel="Tambah Prestasi"
        searchQuery={query}
        onSearchChange={setQuery}
        onAdd={openNew}
        getExportRows={() => prestasiToExcelRows(list)}
        parseImportedRows={(rows) => parsePrestasiImport(rows)}
        onApplyImport={(items, mode) =>
          setDraft((d) => ({
            ...d,
            prestasi: mode === 'replace' ? items : [...items, ...(d.prestasi || [])],
          }))
        }
        getPreviewTitle={(item) => item.title}
        getPreviewSubtitle={(item) => `${item.rank} · ${item.level} (${item.year})`}
      />

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[880px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
              <th className="py-3 px-4 w-12">No</th>
              <th className="py-3 px-4">Judul Prestasi / Lomba</th>
              <th className="py-3 px-4">Peraih / Tim</th>
              <th className="py-3 px-4">Peringkat</th>
              <th className="py-3 px-4">Tingkat &amp; Tahun</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500 text-sm">
                  Belum ada data prestasi yang sesuai.
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                const img = sanitizeMediaUrl(item.imageUrl);
                return (
                  <tr key={item.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-3 px-4 text-xs font-bold text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={img || '/src/assets/images/news_literasi_library_1797477290483.jpg'}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900">{item.title}</div>
                          <div className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-800">
                      {item.studentOrTeam}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                        {item.rank}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      <span className="font-bold">{item.level}</span>{' '}
                      <span className="font-mono-tabular text-slate-500">({item.year})</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{item.category}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit prestasi ${item.title}`}
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 text-[#0d5728] text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus prestasi ${item.title}`}
                          onClick={() =>
                            requestDelete(`Prestasi: ${item.title}`, () =>
                              setDraft((d) => ({
                                ...d,
                                prestasi: (d.prestasi || []).filter((x) => x.id !== item.id),
                              }))
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold"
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

      <EditModalShell
        open={Boolean(editing)}
        title={isNew ? 'Tambah Prestasi Baru' : 'Edit Data Prestasi'}
        onClose={() => setEditing(null)}
        onSubmit={handleSaveModal}
        submitLabel={isNew ? 'Tambah Prestasi' : 'Simpan Perubahan'}
      >
        {editing && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Judul Prestasi / Nama Lomba *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Contoh: Juara 1 KSM Matematika Terintegrasi"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tingkat</label>
                <select
                  value={editing.level}
                  onChange={(e) =>
                    setEditing({ ...editing, level: e.target.value as PrestasiItem['level'] })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="Kecamatan">Kecamatan</option>
                  <option value="Kabupaten">Kabupaten</option>
                  <option value="Provinsi">Provinsi</option>
                  <option value="Nasional">Nasional</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Peringkat</label>
                <input
                  type="text"
                  value={editing.rank}
                  onChange={(e) => setEditing({ ...editing, rank: e.target.value })}
                  placeholder="Juara 1"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tahun</label>
                <input
                  type="text"
                  value={editing.year}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono-tabular"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Peraih / Tim</label>
                <input
                  type="text"
                  value={editing.studentOrTeam}
                  onChange={(e) => setEditing({ ...editing, studentOrTeam: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                <input
                  type="text"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <AdminMediaField
              label="Foto Dokumentasi / Piala"
              value={editing.imageUrl}
              onChange={(val) => setEditing({ ...editing, imageUrl: val })}
              onRequestDelete={requestDelete}
            />
          </>
        )}
      </EditModalShell>
    </div>
  );
};

// ============================================================================
// 3. FASILITAS (Table + Edit/Delete + Excel Export/Bulk Import)
// ============================================================================
export const FasilitasEditor: React.FC<TableEditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<FasilitasItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return draft.fasilitas;
    return draft.fasilitas.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.condition.toLowerCase().includes(q) ||
        f.capacity.toLowerCase().includes(q)
    );
  }, [draft.fasilitas, query]);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `fas-${Date.now()}`,
      name: '',
      category: 'Sarana Belajar',
      capacity: '30 Siswa',
      condition: 'Sangat Baik',
      description: '',
      imageUrl: '/src/assets/images/school_building_front_1797477289104.jpg',
    });
  };

  const openEdit = (item: FasilitasItem) => {
    setIsNew(false);
    setEditing({ ...item });
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setDraft((d) => ({
      ...d,
      fasilitas: isNew
        ? [editing, ...d.fasilitas]
        : d.fasilitas.map((x) => (x.id === editing.id ? editing : x)),
    }));
    setEditing(null);
  };

  return (
    <div className="space-y-4 w-full">
      <AdminBulkToolbar<FasilitasItem>
        title="Manajemen Fasilitas Madrasah"
        subtitle="Kelola sarana kelas, laboratorium, perpustakaan, dan ibadah dalam tampilan tabel yang rapi."
        totalCount={draft.fasilitas.length}
        entity="fasilitas"
        sheetName="Fasilitas"
        filePrefix="fasilitas-madrasah"
        addLabel="Tambah Fasilitas"
        searchQuery={query}
        onSearchChange={setQuery}
        onAdd={openNew}
        getExportRows={() => fasilitasToExcelRows(draft.fasilitas)}
        parseImportedRows={(rows) => parseFasilitasImport(rows)}
        onApplyImport={(items, mode) =>
          setDraft((d) => ({
            ...d,
            fasilitas: mode === 'replace' ? items : [...items, ...d.fasilitas],
          }))
        }
        getPreviewTitle={(item) => item.name}
        getPreviewSubtitle={(item) => `${item.category} · ${item.capacity} (${item.condition})`}
      />

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
              <th className="py-3 px-4 w-12">No</th>
              <th className="py-3 px-4">Nama Fasilitas</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Kapasitas</th>
              <th className="py-3 px-4">Kondisi</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500 text-sm">
                  Belum ada data fasilitas yang sesuai.
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                const img = sanitizeMediaUrl(item.imageUrl);
                return (
                  <tr key={item.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-3 px-4 text-xs font-bold text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={img || '/src/assets/images/school_building_front_1797477289104.jpg'}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900">{item.name}</div>
                          <div className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-50 text-[#157a37] text-xs font-bold">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 font-semibold">
                      {item.capacity}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{item.condition}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit fasilitas ${item.name}`}
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 text-[#0d5728] text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus fasilitas ${item.name}`}
                          onClick={() =>
                            requestDelete(`Fasilitas: ${item.name}`, () =>
                              setDraft((d) => ({
                                ...d,
                                fasilitas: d.fasilitas.filter((x) => x.id !== item.id),
                              }))
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold"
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

      <EditModalShell
        open={Boolean(editing)}
        title={isNew ? 'Tambah Fasilitas Baru' : 'Edit Data Fasilitas'}
        onClose={() => setEditing(null)}
        onSubmit={handleSaveModal}
        submitLabel={isNew ? 'Tambah Fasilitas' : 'Simpan Perubahan'}
      >
        {editing && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Fasilitas *
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                <input
                  type="text"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kapasitas</label>
                <input
                  type="text"
                  value={editing.capacity}
                  onChange={(e) => setEditing({ ...editing, capacity: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kondisi</label>
                <input
                  type="text"
                  value={editing.condition}
                  onChange={(e) => setEditing({ ...editing, condition: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Deskripsi</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <AdminMediaField
              label="Foto Fasilitas"
              value={editing.imageUrl}
              onChange={(val) => setEditing({ ...editing, imageUrl: val })}
              onRequestDelete={requestDelete}
            />
          </>
        )}
      </EditModalShell>
    </div>
  );
};

// ============================================================================
// 4. GURU & STAFF (Table + Edit/Delete + Excel Export/Bulk Import)
// ============================================================================
export const GuruStaffEditor: React.FC<TableEditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<GuruStaffItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return draft.guruStaff;
    return draft.guruStaff.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.role.toLowerCase().includes(q) ||
        g.subject.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.nip.toLowerCase().includes(q)
    );
  }, [draft.guruStaff, query]);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `gs-${Date.now()}`,
      name: '',
      role: 'Guru Kelas',
      nip: '-',
      subject: 'Tematik',
      category: 'Guru Kelas',
      education: 'S1 PGMI',
      photoUrl: '',
    });
  };

  const openEdit = (item: GuruStaffItem) => {
    setIsNew(false);
    setEditing({ ...item });
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setDraft((d) => ({
      ...d,
      guruStaff: isNew
        ? [editing, ...d.guruStaff]
        : d.guruStaff.map((x) => (x.id === editing.id ? editing : x)),
    }));
    setEditing(null);
  };

  return (
    <div className="space-y-4 w-full">
      <AdminBulkToolbar<GuruStaffItem>
        title="Manajemen Guru & Staff"
        subtitle="Kelola data dewan guru, wali kelas, dan tenaga kependidikan dalam tabel terstruktur."
        totalCount={draft.guruStaff.length}
        entity="guruStaff"
        sheetName="GuruStaff"
        filePrefix="guru-staff-madrasah"
        addLabel="Tambah Guru / Staff"
        searchQuery={query}
        onSearchChange={setQuery}
        onAdd={openNew}
        getExportRows={() => guruStaffToExcelRows(draft.guruStaff)}
        parseImportedRows={(rows) => parseGuruStaffImport(rows)}
        onApplyImport={(items, mode) =>
          setDraft((d) => ({
            ...d,
            guruStaff: mode === 'replace' ? items : [...items, ...d.guruStaff],
          }))
        }
        getPreviewTitle={(item) => item.name}
        getPreviewSubtitle={(item) => `${item.role} · ${item.category}`}
      />

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[880px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
              <th className="py-3 px-4 w-12">No</th>
              <th className="py-3 px-4">Nama Lengkap</th>
              <th className="py-3 px-4">Jabatan &amp; NIP</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Mapel / Bidang</th>
              <th className="py-3 px-4">Pendidikan</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500 text-sm">
                  Belum ada data guru &amp; staff yang sesuai.
                </td>
              </tr>
            ) : (
              filtered.map((person, idx) => {
                const photo = sanitizeMediaUrl(person.photoUrl);
                return (
                  <tr key={person.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-3 px-4 text-xs font-bold text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {photo ? (
                          <img
                            src={photo}
                            alt={person.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-emerald-200 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-emerald-100 text-[#0d5728] font-extrabold text-xs flex items-center justify-center shrink-0">
                            {getInitials(person.name)}
                          </div>
                        )}
                        <div className="font-bold text-slate-900">{person.name}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-semibold text-slate-800">{person.role}</div>
                      <div className="text-slate-500 font-mono-tabular">NIP: {person.nip || '-'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-50 text-[#157a37] text-xs font-bold">
                        {person.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{person.subject}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{person.education}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit guru ${person.name}`}
                          onClick={() => openEdit(person)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 text-[#0d5728] text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus guru ${person.name}`}
                          onClick={() =>
                            requestDelete(`Guru / Staff: ${person.name}`, () =>
                              setDraft((d) => ({
                                ...d,
                                guruStaff: d.guruStaff.filter((x) => x.id !== person.id),
                              }))
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold"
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

      <EditModalShell
        open={Boolean(editing)}
        title={isNew ? 'Tambah Guru / Staff Baru' : 'Edit Data Guru / Staff'}
        onClose={() => setEditing(null)}
        onSubmit={handleSaveModal}
        submitLabel={isNew ? 'Tambah Data' : 'Simpan Perubahan'}
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap &amp; Gelar *
                </label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      category: e.target.value as GuruStaffItem['category'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="Pimpinan">Pimpinan</option>
                  <option value="Guru Kelas">Guru Kelas</option>
                  <option value="Guru Mapel">Guru Mapel</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jabatan</label>
                <input
                  type="text"
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mata Pelajaran / Bidang
                </label>
                <input
                  type="text"
                  value={editing.subject}
                  onChange={(e) => setEditing({ ...editing, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pendidikan</label>
                <input
                  type="text"
                  value={editing.education}
                  onChange={(e) => setEditing({ ...editing, education: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">NIP</label>
                <input
                  type="text"
                  value={editing.nip}
                  onChange={(e) => setEditing({ ...editing, nip: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono-tabular"
                />
              </div>
            </div>
            <AdminMediaField
              label="Foto Profil (opsional)"
              value={editing.photoUrl}
              onChange={(val) => setEditing({ ...editing, photoUrl: val })}
              onRequestDelete={requestDelete}
              previewClassName="w-16 h-16 object-cover rounded-full border border-emerald-200"
            />
          </>
        )}
      </EditModalShell>
    </div>
  );
};

// ============================================================================
// 5. GALERI FOTO (Table + Edit/Delete + Excel Export/Bulk Import)
// ============================================================================
export const GaleriFotoEditor: React.FC<TableEditorProps> = ({
  draft,
  setDraft,
  requestDelete,
}) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<GaleriItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return draft.galeri;
    return draft.galeri.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.date.toLowerCase().includes(q)
    );
  }, [draft.galeri, query]);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `gal-${Date.now()}`,
      title: '',
      category: 'Kegiatan Sekolah',
      date: new Date().toISOString().slice(0, 10),
      description: '',
      imageUrl: '',
    });
  };

  const openEdit = (item: GaleriItem) => {
    setIsNew(false);
    setEditing({ ...item });
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim() || !editing.imageUrl.trim()) return;
    setDraft((d) => ({
      ...d,
      galeri: isNew
        ? [editing, ...d.galeri]
        : d.galeri.map((x) => (x.id === editing.id ? editing : x)),
    }));
    setEditing(null);
  };

  return (
    <div className="space-y-4 w-full">
      <AdminBulkToolbar<GaleriItem>
        title="Manajemen Galeri Foto"
        subtitle="Kelola dokumentasi foto kegiatan dalam tampilan tabel, edit rincian, export Excel, atau import masal."
        totalCount={draft.galeri.length}
        entity="galeri"
        sheetName="GaleriFoto"
        filePrefix="galeri-foto-madrasah"
        addLabel="Tambah Foto"
        searchQuery={query}
        onSearchChange={setQuery}
        onAdd={openNew}
        getExportRows={() => galeriToExcelRows(draft.galeri)}
        parseImportedRows={(rows) => parseGaleriImport(rows)}
        onApplyImport={(items, mode) =>
          setDraft((d) => ({
            ...d,
            galeri: mode === 'replace' ? items : [...items, ...d.galeri],
          }))
        }
        getPreviewTitle={(item) => item.title}
        getPreviewSubtitle={(item) => `${item.category} · ${item.date}`}
      />

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
              <th className="py-3 px-4 w-12">No</th>
              <th className="py-3 px-4">Foto &amp; Judul Kegiatan</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Tanggal</th>
              <th className="py-3 px-4">Deskripsi</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500 text-sm">
                  Belum ada foto galeri yang sesuai.
                </td>
              </tr>
            ) : (
              filtered.map((photo, idx) => {
                const img = sanitizeMediaUrl(photo.imageUrl);
                return (
                  <tr key={photo.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-3 px-4 text-xs font-bold text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={img || '/src/assets/images/hero_madrasah_campus_1797477290412.jpg'}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="w-16 h-11 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                        />
                        <div className="font-bold text-slate-900">{photo.title}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-50 text-[#157a37] text-xs font-bold">
                        {photo.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {formatIndoDateParts(photo.date).shortFull}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">
                      <span className="line-clamp-2">{photo.description || '-'}</span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit foto ${photo.title}`}
                          onClick={() => openEdit(photo)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 text-[#0d5728] text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus foto ${photo.title}`}
                          onClick={() =>
                            requestDelete(
                              `Foto Galeri: ${photo.title}`,
                              () =>
                                setDraft((d) => ({
                                  ...d,
                                  galeri: d.galeri.filter((g) => g.id !== photo.id),
                                })),
                              'Foto kegiatan ini akan dihapus dari galeri madrasah.'
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold"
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

      <EditModalShell
        open={Boolean(editing)}
        title={isNew ? 'Tambah Foto Galeri Baru' : 'Edit Foto Galeri'}
        onClose={() => setEditing(null)}
        onSubmit={handleSaveModal}
        submitLabel={isNew ? 'Tambah ke Galeri' : 'Simpan Perubahan'}
      >
        {editing && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Judul Foto *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Contoh: Lomba Kaligrafi Siswa"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal</label>
                <input
                  type="date"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                <input
                  type="text"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
            </div>
            <AdminMediaField
              label="Link Foto atau Unggah File Foto *"
              value={editing.imageUrl}
              onChange={(val) => setEditing({ ...editing, imageUrl: val })}
              onRequestDelete={requestDelete}
            />
          </>
        )}
      </EditModalShell>
    </div>
  );
};
