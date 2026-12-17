import React from 'react';
import { PageId } from './config/appConfig';
import { useCmsData } from './hooks/useCmsData';
import { BeritaAgendaPage } from './pages/BeritaAgendaPage';
import { DashboardPage } from './pages/DashboardPage';
import { EkstrakurikulerPage } from './pages/EkstrakurikulerPage';
import { FasilitasPage } from './pages/FasilitasPage';
import { GaleriPage } from './pages/GaleriPage';
import { GuruStaffPage } from './pages/GuruStaffPage';
import { HomePage } from './pages/HomePage';
import { InfoPage } from './pages/InfoPage';
import { KepalaMadrasahPage } from './pages/KepalaMadrasahPage';
import { LoginPage } from './pages/LoginPage';
import { PrestasiPage } from './pages/PrestasiPage';
import { ProgramBelajarPage } from './pages/ProgramBelajarPage';
import { PpdbPage } from './pages/PpdbPage';
import { TentangKamiPage } from './pages/TentangKamiPage';
import { VisiMisiPage } from './pages/VisiMisiPage';

function resolvePageId(): PageId {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.page as PageId | undefined;
    if (attr) return attr;
  }
  if (typeof window !== 'undefined') {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('tentang-kami')) return 'tentang-kami';
    if (p.includes('kepala-madrasah')) return 'kepala-madrasah';
    if (p.includes('visi-misi')) return 'visi-misi';
    if (p.includes('program-belajar')) return 'program-belajar';
    if (p.includes('ekstrakurikuler')) return 'ekstrakurikuler';
    if (p.includes('prestasi')) return 'prestasi';
    if (p.includes('info')) return 'info';
    if (p.includes('berita-agenda')) return 'berita-agenda';
    if (p.includes('fasilitas')) return 'fasilitas';
    if (p.includes('guru-staff')) return 'guru-staff';
    if (p.includes('galeri')) return 'galeri';
    if (p.includes('ppdb')) return 'ppdb';
    if (p.includes('login')) return 'login';
    if (p.includes('dashboard')) return 'dashboard';
  }
  return 'beranda';
}

export default function App() {
  const { cms, saveCmsData, refresh, mode } = useCmsData();
  const pageId = resolvePageId();

  switch (pageId) {
    case 'tentang-kami':
      return <TentangKamiPage cms={cms} />;
    case 'kepala-madrasah':
      return <KepalaMadrasahPage cms={cms} />;
    case 'visi-misi':
      return <VisiMisiPage cms={cms} />;
    case 'program-belajar':
      return <ProgramBelajarPage cms={cms} />;
    case 'ekstrakurikuler':
      return <EkstrakurikulerPage cms={cms} />;
    case 'prestasi':
      return <PrestasiPage cms={cms} />;
    case 'info':
      return <InfoPage cms={cms} />;
    case 'berita-agenda':
      return <BeritaAgendaPage cms={cms} />;
    case 'fasilitas':
      return <FasilitasPage cms={cms} />;
    case 'guru-staff':
      return <GuruStaffPage cms={cms} />;
    case 'galeri':
      return <GaleriPage cms={cms} />;
    case 'ppdb':
      return <PpdbPage cms={cms} onRegistered={() => void refresh()} />;
    case 'login':
      return <LoginPage cms={cms} />;
    case 'dashboard':
      return (
        <DashboardPage
          cms={cms}
          saveCmsData={saveCmsData}
          refreshCms={refresh}
          mode={mode}
        />
      );
    case 'beranda':
    default:
      return <HomePage cms={cms} />;
  }
}
