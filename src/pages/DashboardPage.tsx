import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  Database,
  ExternalLink,
  FileText,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Megaphone,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  BeritaAgendaEditor,
  InfoAkademikEditor,
  KepalaMadrasahEditor,
  KontenBerandaEditor,
  ProgramBelajarEditor,
  TentangKamiEditor,
  VisiMisiEditor,
} from '../components/admin/AdminContentEditors';
import {
  EkstrakurikulerEditor,
  FasilitasEditor,
  GaleriFotoEditor,
  GuruStaffEditor,
  PrestasiEditor,
} from '../components/admin/AdminTableEditors';
import {
  DaftarPpdbEditor,
  FooterLokasiEditor,
  LogoIdentitasEditor,
  PpdbSettingsEditor,
  SpreadsheetAkunEditor,
} from '../components/admin/AdminSettingsEditors';
import { ConfirmDeleteModal } from '../components/admin/ConfirmDeleteModal';
import { PAGE_ROUTES } from '../config/appConfig';
import { CmsData, PpdbRegistration } from '../types/cms';
import { resolveSiteLogo } from '../utils/cmsLogic';

type AdminTab =
  | 'ringkasan'
  | 'daftar-ppdb'
  | 'ppdb-online'
  | 'kontent-beranda'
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
  | 'galeri-foto'
  | 'logo-identitas'
  | 'footer-lokasi'
  | 'spreadsheet-akun';

const TAB_LABELS: Record<AdminTab, string> = {
  ringkasan: 'Ringkasan',
  'daftar-ppdb': 'Daftar PPDB',
  'ppdb-online': 'PPDB Online',
  'kontent-beranda': 'Kontent Beranda',
  'tentang-kami': 'Tentang Kami',
  'kepala-madrasah': 'Profil · Kepala Madrasah',
  'visi-misi': 'Profil · Visi & Misi',
  'program-belajar': 'Akademik · Program Belajar',
  ekstrakurikuler: 'Akademik · Ekstrakulikuler',
  prestasi: 'Akademik · Prestasi',
  info: 'Akademik · Info',
  'berita-agenda': 'Berita & Agenda',
  fasilitas: 'Fasilitas',
  'guru-staff': 'Guru & Staff',
  'galeri-foto': 'Galeri Foto',
  'logo-identitas': 'Logo & Identitas',
  'footer-lokasi': 'Footer & Lokasi',
  'spreadsheet-akun': 'Spreadsheet & Akun',
};

interface DashboardPageProps {
  cms: CmsData;
  saveCmsData: (nextData: CmsData) => Promise<{ ok: boolean; error?: string; data?: CmsData }>;
  refreshCms: () => Promise<void>;
  mode: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  cms,
  saveCmsData,
  refreshCms,
  mode,
}) => {
  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState<string>('');
  const [activeTab, setActiveTab] = useState<AdminTab>('ringkasan');
  const [draft, setDraft] = useState<CmsData>(cms);
  const [profilOpen, setProfilOpen] = useState(true);
  const [akademikOpen, setAkademikOpen] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    itemName: string;
    description?: string;
    onConfirm: () => void;
  } | null>(null);

  const requestDelete = (
    itemName: string,
    onConfirm: () => void,
    description?: string
  ) => {
    setDeleteTarget({ itemName, onConfirm, description });
  };

  useEffect(() => {
    setDraft(cms);
  }, [cms]);

  useEffect(() => {
    fetch('/api/auth/status', { credentials: 'include', cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (!data.authenticated) {
          window.location.replace(PAGE_ROUTES.login);
          return;
        }
        setAdminUser(data.username || 'Admin');
        setAuthChecked(true);
      })
      .catch(() => {
        window.location.replace(PAGE_ROUTES.login);
      });
  }, []);

  const handleSave = async (customData?: CmsData) => {
    setSaving(true);
    setToast(null);
    const result = await saveCmsData(customData ?? draft);
    setSaving(false);
    if (result.ok) {
      setToast({
        type: 'ok',
        text: 'Seluruh perubahan konten berhasil disimpan dan disinkronkan!',
      });
    } else {
      setToast({
        type: 'err',
        text: result.error || 'Gagal menyimpan perubahan.',
      });
    }
  };

  const handleUpdatePpdbStatus = async (id: string, status: PpdbRegistration['status']) => {
    const res = await fetch(`/api/admin/ppdb/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setDraft((d) => ({
        ...d,
        ppdbRegistrations: d.ppdbRegistrations.map((p) =>
          p.id === id ? { ...p, status } : p
        ),
      }));
      setToast({ type: 'ok', text: `Status PPDB ${id} diperbarui menjadi ${status}.` });
    }
  };

  const handleDeletePpdb = async (id: string) => {
    const res = await fetch(`/api/admin/ppdb/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'include',
    });
    if (res.ok) {
      setDraft((d) => ({
        ...d,
        ppdbRegistrations: d.ppdbRegistrations.filter((p) => p.id !== id),
      }));
      setToast({ type: 'ok', text: `Data pendaftar ${id} berhasil dihapus.` });
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'include',
    });
    window.location.href = PAGE_ROUTES.login;
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">
        Memeriksa sesi pengelola madrasah...
      </div>
    );
  }

  const { logoUrl } = resolveSiteLogo(draft.siteConfig);

  const navBtn = (tab: AdminTab, label: string, icon: React.ReactNode, nested = false) => (
    <button
      key={tab}
      type="button"
      onClick={() => {
        setActiveTab(tab);
        setSidebarOpen(false);
      }}
      className={`w-full flex items-center gap-2.5 ${
        nested ? 'pl-9 pr-3 py-2 text-[13px]' : 'px-3.5 py-2.5 text-sm'
      } rounded-xl font-semibold text-left transition-colors ${
        activeTab === tab
          ? 'bg-[#facc15] text-[#113d22] font-bold shadow-xs'
          : 'text-emerald-100 hover:bg-white/10 hover:text-white'
      }`}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar Navigasi CMS */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[264px] bg-[#0d5728] text-white flex flex-col transition-transform lg:static lg:translate-x-0 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-white/15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={logoUrl}
              alt="Logo Dashboard"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-contain bg-white p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold truncate">Admin CMS</div>
              <div className="text-[11px] text-emerald-200 truncate">
                {draft.siteConfig.schoolName}
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Menu Admin CMS" className="flex-1 overflow-y-auto p-3 space-y-1">
          {navBtn('ringkasan', 'Ringkasan', <LayoutDashboard className="w-4 h-4 shrink-0" />)}
          {navBtn('daftar-ppdb', 'Daftar PPDB', <GraduationCap className="w-4 h-4 shrink-0" />)}
          {navBtn('ppdb-online', 'PPDB Online', <SlidersHorizontal className="w-4 h-4 shrink-0" />)}
          {navBtn('kontent-beranda', 'Kontent Beranda', <Home className="w-4 h-4 shrink-0" />)}
          {navBtn('tentang-kami', 'Tentang Kami', <Info className="w-4 h-4 shrink-0" />)}

          {/* Group: Profil */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setProfilOpen((o) => !o)}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider text-emerald-200 hover:bg-white/10"
            >
              <span>Profil</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${profilOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {profilOpen && (
              <div className="mt-1 space-y-1">
                {navBtn(
                  'kepala-madrasah',
                  'Kepala Madrasah',
                  <UserCheck className="w-4 h-4 shrink-0" />,
                  true
                )}
                {navBtn('visi-misi', 'Visi & Misi', <Award className="w-4 h-4 shrink-0" />, true)}
              </div>
            )}
          </div>

          {/* Group: Akademik */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setAkademikOpen((o) => !o)}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider text-emerald-200 hover:bg-white/10"
            >
              <span>Akademik</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${akademikOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {akademikOpen && (
              <div className="mt-1 space-y-1">
                {navBtn(
                  'program-belajar',
                  'Program Belajar',
                  <BookOpen className="w-4 h-4 shrink-0" />,
                  true
                )}
                {navBtn(
                  'ekstrakurikuler',
                  'Ekstrakulikuler',
                  <Sparkles className="w-4 h-4 shrink-0" />,
                  true
                )}
                {navBtn('prestasi', 'Prestasi', <Trophy className="w-4 h-4 shrink-0" />, true)}
                {navBtn('info', 'Info', <FileText className="w-4 h-4 shrink-0" />, true)}
              </div>
            )}
          </div>

          {navBtn('berita-agenda', 'Berita & Agenda', <Megaphone className="w-4 h-4 shrink-0" />)}
          {navBtn('fasilitas', 'Fasilitas', <Building2 className="w-4 h-4 shrink-0" />)}
          {navBtn('guru-staff', 'Guru & Staff', <Users className="w-4 h-4 shrink-0" />)}
          {navBtn('galeri-foto', 'Galeri Foto', <Camera className="w-4 h-4 shrink-0" />)}
          {navBtn('logo-identitas', 'Logo & Identitas', <ImageIcon className="w-4 h-4 shrink-0" />)}
          {navBtn('footer-lokasi', 'Footer & Lokasi', <MapPin className="w-4 h-4 shrink-0" />)}
          {navBtn('spreadsheet-akun', 'Spreadsheet & Akun', <Database className="w-4 h-4 shrink-0" />)}
        </nav>

        <div className="p-3 border-t border-white/15">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-red-600/80 text-xs font-bold text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar ({adminUser})</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area: FLUID WIDTH / FULL WIDTH */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Dashboard */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka menu sidebar"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-slate-500 font-medium truncate">
                Dashboard CMS / {TAB_LABELS[activeTab]}
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#0d5728] truncate">
                {TAB_LABELS[activeTab]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={PAGE_ROUTES.beranda}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Lihat Website</span>
            </a>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#157a37] hover:bg-[#0d5728] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </div>
        </header>

        {/* Main Content Container: Fluid Width / Full Width mendekati kanan & kiri layar */}
        <main
          data-testid="admin-main-container"
          className="flex-1 w-full max-w-none px-4 sm:px-6 lg:px-8 py-6 space-y-5"
        >
          {toast && (
            <div
              role="status"
              className={`p-3.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 ${
                toast.type === 'ok'
                  ? 'bg-emerald-50 text-[#0d5728] border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{toast.text}</span>
              </div>
              <button type="button" onClick={() => setToast(null)} aria-label="Tutup notifikasi">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeTab === 'ringkasan' && (
            <div className="space-y-6 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-bold text-slate-500">Pendaftar PPDB Online</div>
                  <div className="text-3xl font-extrabold text-[#0d5728] tabular-nums mt-1">
                    {draft.ppdbRegistrations.length}
                  </div>
                  <div className="text-xs text-emerald-700 mt-1">
                    {draft.ppdbRegistrations.filter((p) => p.status === 'Menunggu').length} menunggu verifikasi
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-bold text-slate-500">Berita &amp; Agenda</div>
                  <div className="text-3xl font-extrabold text-[#0d5728] tabular-nums mt-1">
                    {draft.berita.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Artikel &amp; agenda aktif</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-bold text-slate-500">Galeri Kegiatan</div>
                  <div className="text-3xl font-extrabold text-[#0d5728] tabular-nums mt-1">
                    {draft.galeri.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Dokumentasi foto tersimpan</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-bold text-slate-500">Sumber Data</div>
                  <div className="text-xl font-extrabold text-[#0d5728] mt-1">
                    {mode === 'spreadsheet' ? 'Live Spreadsheet' : 'Preview Lokal'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Backend: <span className="font-mono-tabular">code.gs</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-base font-extrabold text-[#0d5728] mb-3">
                  Akses Cepat Pengelolaan Konten
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {(
                    [
                      ['daftar-ppdb', 'Daftar PPDB'],
                      ['ppdb-online', 'PPDB Online'],
                      ['kontent-beranda', 'Kontent Beranda'],
                      ['program-belajar', 'Program Belajar'],
                      ['prestasi', 'Prestasi'],
                      ['galeri-foto', 'Galeri Foto'],
                    ] as [AdminTab, string][]
                  ).map(([t, label]) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setActiveTab(t)}
                      className="p-3.5 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-100 text-xs font-bold text-[#0d5728] text-left transition-colors"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'daftar-ppdb' && (
            <DaftarPpdbEditor
              registrations={draft.ppdbRegistrations}
              schoolName={draft.siteConfig.schoolName}
              onUpdateStatus={handleUpdatePpdbStatus}
              onDelete={handleDeletePpdb}
              onBulkImport={async (items, modeType) => {
                const nextList =
                  modeType === 'replace'
                    ? items
                    : [
                        ...draft.ppdbRegistrations,
                        ...items.filter(
                          (incoming) =>
                            !draft.ppdbRegistrations.some((existing) => existing.id === incoming.id)
                        ),
                      ];
                const nextDraft: CmsData = {
                  ...draft,
                  ppdbRegistrations: nextList,
                };
                setDraft(nextDraft);
                await handleSave(nextDraft);
              }}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'ppdb-online' && (
            <PpdbSettingsEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'kontent-beranda' && (
            <KontenBerandaEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'tentang-kami' && (
            <TentangKamiEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'kepala-madrasah' && (
            <KepalaMadrasahEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'visi-misi' && (
            <VisiMisiEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'program-belajar' && (
            <ProgramBelajarEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'ekstrakurikuler' && (
            <EkstrakurikulerEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'prestasi' && (
            <PrestasiEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'info' && (
            <InfoAkademikEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'berita-agenda' && (
            <BeritaAgendaEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'fasilitas' && (
            <FasilitasEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'guru-staff' && (
            <GuruStaffEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'galeri-foto' && (
            <GaleriFotoEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
            />
          )}

          {activeTab === 'logo-identitas' && (
            <LogoIdentitasEditor
              draft={draft}
              setDraft={setDraft}
              requestDelete={requestDelete}
              onSaveImmediately={(next) => handleSave(next)}
            />
          )}

          {activeTab === 'footer-lokasi' && (
            <FooterLokasiEditor draft={draft} setDraft={setDraft} />
          )}

          {activeTab === 'spreadsheet-akun' && (
            <SpreadsheetAkunEditor onDataReload={() => void refreshCms()} />
          )}
        </main>
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.itemName || ''}
        description={deleteTarget?.description}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTarget.onConfirm();
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
