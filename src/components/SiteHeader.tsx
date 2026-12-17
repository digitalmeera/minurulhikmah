import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, GraduationCap, Home, Menu, X } from 'lucide-react';
import { PAGE_ROUTES, PageId } from '../config/appConfig';
import { SiteConfig } from '../types/cms';
import { resolveSiteLogo } from '../utils/cmsLogic';

interface SiteHeaderProps {
  activePage: PageId;
  siteConfig: SiteConfig;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ activePage, siteConfig }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<'profil' | 'akademik' | null>(null);
  const [openDropdown, setOpenDropdown] = useState<'profil' | 'akademik' | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);

  const { logoUrl } = resolveSiteLogo(siteConfig);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isProfilActive =
    activePage === 'kepala-madrasah' || activePage === 'visi-misi';
  const isAkademikActive =
    activePage === 'program-belajar' ||
    activePage === 'ekstrakurikuler' ||
    activePage === 'prestasi' ||
    activePage === 'info';

  useEffect(() => {
    if (isProfilActive) setMobileSubmenu('profil');
    else if (isAkademikActive) setMobileSubmenu('akademik');
  }, [isProfilActive, isAkademikActive]);

  const nameWords = siteConfig.schoolName.trim().split(' ');
  const lastWord = nameWords.length > 2 ? nameWords[nameWords.length - 1] : '';
  const mainTitle = lastWord ? nameWords.slice(0, -1).join(' ') : siteConfig.schoolName;

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-emerald-100 shadow-xs"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-[78px] flex items-center justify-between gap-4">
        {/* Brand Logo + Nama Madrasah */}
        <a
          href={PAGE_ROUTES.beranda}
          className="flex items-center gap-3 shrink-0 group focus-visible:outline-2 focus-visible:outline-emerald-700 rounded-lg"
        >
          <img
            src={logoUrl}
            alt={`Logo ${siteConfig.schoolName}`}
            referrerPolicy="no-referrer"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-contain bg-white border border-emerald-100 p-0.5 shadow-xs transition-transform group-hover:scale-105"
          />
          <div className="leading-tight">
            <div className="text-[13.5px] sm:text-[17px] font-extrabold text-[#115e2d] tracking-tight whitespace-nowrap">
              {mainTitle}
              {lastWord ? (
                <span className="block text-[13px] sm:text-[16px] font-extrabold text-[#115e2d]">
                  {lastWord}
                </span>
              ) : null}
            </div>
            <div className="text-[11px] italic font-semibold text-emerald-700 whitespace-nowrap hidden sm:block">
              {siteConfig.tagline}
            </div>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Navigasi Utama" className="hidden xl:flex items-center gap-1.5">
          <a
            href={PAGE_ROUTES.beranda}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13.5px] font-bold whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'beranda'
                ? 'bg-[#157a37] text-white shadow-xs'
                : 'text-slate-700 hover:text-[#157a37] hover:bg-emerald-50'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Beranda</span>
          </a>

          <a
            href={PAGE_ROUTES['tentang-kami']}
            className={`px-3 py-2 rounded-full text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'tentang-kami'
                ? 'bg-[#157a37] text-white'
                : 'text-slate-700 hover:text-[#157a37] hover:bg-emerald-50'
            }`}
          >
            Tentang Kami
          </a>

          {/* Dropdown Profil */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'profil'}
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'profil' ? null : 'profil'))
              }
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isProfilActive
                  ? 'bg-[#157a37] text-white'
                  : 'text-slate-700 hover:text-[#157a37] hover:bg-emerald-50'
              }`}
            >
              <span>Profil</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'profil' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openDropdown === 'profil' && (
              <div className="absolute left-0 mt-2 w-52 bg-white rounded-xl border border-emerald-100 shadow-lg py-1.5 z-50">
                <a
                  href={PAGE_ROUTES['kepala-madrasah']}
                  className={`block px-4 py-2.5 text-sm font-semibold transition-colors ${
                    activePage === 'kepala-madrasah'
                      ? 'bg-emerald-50 text-[#157a37]'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-[#157a37]'
                  }`}
                >
                  Kepala Madrasah
                </a>
                <a
                  href={PAGE_ROUTES['visi-misi']}
                  className={`block px-4 py-2.5 text-sm font-semibold transition-colors ${
                    activePage === 'visi-misi'
                      ? 'bg-emerald-50 text-[#157a37]'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-[#157a37]'
                  }`}
                >
                  Visi &amp; Misi
                </a>
              </div>
            )}
          </div>

          {/* Dropdown Akademik */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'akademik'}
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'akademik' ? null : 'akademik'))
              }
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isAkademikActive
                  ? 'bg-[#157a37] text-white'
                  : 'text-slate-700 hover:text-[#157a37] hover:bg-emerald-50'
              }`}
            >
              <span>Akademik</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'akademik' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openDropdown === 'akademik' && (
              <div className="absolute left-0 mt-2 w-52 bg-white rounded-xl border border-emerald-100 shadow-lg py-1.5 z-50">
                <a
                  href={PAGE_ROUTES['program-belajar']}
                  className={`block px-4 py-2.5 text-sm font-semibold transition-colors ${
                    activePage === 'program-belajar'
                      ? 'bg-emerald-50 text-[#157a37]'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-[#157a37]'
                  }`}
                >
                  Program Belajar
                </a>
                <a
                  href={PAGE_ROUTES.ekstrakurikuler}
                  className={`block px-4 py-2.5 text-sm font-semibold transition-colors ${
                    activePage === 'ekstrakurikuler'
                      ? 'bg-emerald-50 text-[#157a37]'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-[#157a37]'
                  }`}
                >
                  Ekstrakulikuler
                </a>
                <a
                  href={PAGE_ROUTES.prestasi}
                  className={`block px-4 py-2.5 text-sm font-semibold transition-colors ${
                    activePage === 'prestasi'
                      ? 'bg-emerald-50 text-[#157a37]'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-[#157a37]'
                  }`}
                >
                  Prestasi
                </a>
                <a
                  href={PAGE_ROUTES.info}
                  className={`block px-4 py-2.5 text-sm font-semibold transition-colors ${
                    activePage === 'info'
                      ? 'bg-emerald-50 text-[#157a37]'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-[#157a37]'
                  }`}
                >
                  Info
                </a>
              </div>
            )}
          </div>

          <a
            href={PAGE_ROUTES['berita-agenda']}
            className={`px-3 py-2 rounded-full text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'berita-agenda'
                ? 'bg-[#157a37] text-white'
                : 'text-slate-700 hover:text-[#157a37] hover:bg-emerald-50'
            }`}
          >
            Berita &amp; Agenda
          </a>

          <a
            href={PAGE_ROUTES.fasilitas}
            className={`px-3 py-2 rounded-full text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'fasilitas'
                ? 'bg-[#157a37] text-white'
                : 'text-slate-700 hover:text-[#157a37] hover:bg-emerald-50'
            }`}
          >
            Fasilitas
          </a>

          <a
            href={PAGE_ROUTES['guru-staff']}
            className={`px-3 py-2 rounded-full text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'guru-staff'
                ? 'bg-[#157a37] text-white'
                : 'text-slate-700 hover:text-[#157a37] hover:bg-emerald-50'
            }`}
          >
            Guru &amp; Staff
          </a>

          <a
            href={PAGE_ROUTES.galeri}
            className={`px-3 py-2 rounded-full text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'galeri'
                ? 'bg-[#157a37] text-white'
                : 'text-slate-700 hover:text-[#157a37] hover:bg-emerald-50'
            }`}
          >
            Galeri
          </a>
        </nav>

        {/* Right Primary CTA + Mobile Menu Button */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={PAGE_ROUTES.ppdb}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#facc15] hover:bg-[#eab308] text-[#113d22] font-extrabold text-xs sm:text-sm shadow-sm transition-colors whitespace-nowrap shrink-0"
          >
            <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>PPDB Online</span>
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-emerald-200 text-[#115e2d] hover:bg-emerald-50 transition-colors"
          >
            <span className="relative w-5 h-5 flex items-center justify-center">
              <Menu
                className={`w-5 h-5 absolute transition-all duration-200 ${
                  mobileOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'
                }`}
              />
              <X
                className={`w-5 h-5 absolute transition-all duration-200 ${
                  mobileOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer with Smooth Grid & Accordion Dropdown Transitions */}
      <div
        aria-hidden={!mobileOpen}
        className={`xl:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`bg-white border-t border-emerald-100 px-4 py-4 space-y-1 shadow-lg max-h-[78vh] overflow-y-auto transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              mobileOpen ? 'translate-y-0' : '-translate-y-2'
            }`}
          >
            <a
              href={PAGE_ROUTES.beranda}
              tabIndex={mobileOpen ? 0 : -1}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg font-bold text-sm transition-colors ${
                activePage === 'beranda'
                  ? 'text-[#115e2d] bg-emerald-50'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              <Home className="w-4 h-4" />
              Beranda
            </a>
            <a
              href={PAGE_ROUTES['tentang-kami']}
              tabIndex={mobileOpen ? 0 : -1}
              className={`block px-3.5 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                activePage === 'tentang-kami'
                  ? 'text-[#115e2d] bg-emerald-50 font-bold'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              Tentang Kami
            </a>

            {/* Mobile Accordion: Profil */}
            <div>
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                aria-expanded={mobileSubmenu === 'profil'}
                onClick={() =>
                  setMobileSubmenu((prev) => (prev === 'profil' ? null : 'profil'))
                }
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isProfilActive
                    ? 'text-[#115e2d] bg-emerald-50/70'
                    : 'text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <span>Profil</span>
                <ChevronDown
                  className={`w-4 h-4 text-emerald-700 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    mobileSubmenu === 'profil' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  mobileSubmenu === 'profil'
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden pl-4 space-y-0.5 pt-0.5">
                  <a
                    href={PAGE_ROUTES['kepala-madrasah']}
                    tabIndex={mobileOpen && mobileSubmenu === 'profil' ? 0 : -1}
                    className={`block px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activePage === 'kepala-madrasah'
                        ? 'text-[#157a37] bg-emerald-50 font-bold'
                        : 'text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    Kepala Madrasah
                  </a>
                  <a
                    href={PAGE_ROUTES['visi-misi']}
                    tabIndex={mobileOpen && mobileSubmenu === 'profil' ? 0 : -1}
                    className={`block px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activePage === 'visi-misi'
                        ? 'text-[#157a37] bg-emerald-50 font-bold'
                        : 'text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    Visi &amp; Misi
                  </a>
                </div>
              </div>
            </div>

            {/* Mobile Accordion: Akademik */}
            <div>
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                aria-expanded={mobileSubmenu === 'akademik'}
                onClick={() =>
                  setMobileSubmenu((prev) => (prev === 'akademik' ? null : 'akademik'))
                }
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isAkademikActive
                    ? 'text-[#115e2d] bg-emerald-50/70'
                    : 'text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <span>Akademik</span>
                <ChevronDown
                  className={`w-4 h-4 text-emerald-700 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    mobileSubmenu === 'akademik' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  mobileSubmenu === 'akademik'
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden pl-4 space-y-0.5 pt-0.5">
                  <a
                    href={PAGE_ROUTES['program-belajar']}
                    tabIndex={mobileOpen && mobileSubmenu === 'akademik' ? 0 : -1}
                    className={`block px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activePage === 'program-belajar'
                        ? 'text-[#157a37] bg-emerald-50 font-bold'
                        : 'text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    Program Belajar
                  </a>
                  <a
                    href={PAGE_ROUTES.ekstrakurikuler}
                    tabIndex={mobileOpen && mobileSubmenu === 'akademik' ? 0 : -1}
                    className={`block px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activePage === 'ekstrakurikuler'
                        ? 'text-[#157a37] bg-emerald-50 font-bold'
                        : 'text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    Ekstrakulikuler
                  </a>
                  <a
                    href={PAGE_ROUTES.prestasi}
                    tabIndex={mobileOpen && mobileSubmenu === 'akademik' ? 0 : -1}
                    className={`block px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activePage === 'prestasi'
                        ? 'text-[#157a37] bg-emerald-50 font-bold'
                        : 'text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    Prestasi
                  </a>
                  <a
                    href={PAGE_ROUTES.info}
                    tabIndex={mobileOpen && mobileSubmenu === 'akademik' ? 0 : -1}
                    className={`block px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activePage === 'info'
                        ? 'text-[#157a37] bg-emerald-50 font-bold'
                        : 'text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    Info
                  </a>
                </div>
              </div>
            </div>

            <a
              href={PAGE_ROUTES['berita-agenda']}
              tabIndex={mobileOpen ? 0 : -1}
              className={`block px-3.5 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                activePage === 'berita-agenda'
                  ? 'text-[#115e2d] bg-emerald-50 font-bold'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              Berita &amp; Agenda
            </a>
            <a
              href={PAGE_ROUTES.fasilitas}
              tabIndex={mobileOpen ? 0 : -1}
              className={`block px-3.5 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                activePage === 'fasilitas'
                  ? 'text-[#115e2d] bg-emerald-50 font-bold'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              Fasilitas
            </a>
            <a
              href={PAGE_ROUTES['guru-staff']}
              tabIndex={mobileOpen ? 0 : -1}
              className={`block px-3.5 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                activePage === 'guru-staff'
                  ? 'text-[#115e2d] bg-emerald-50 font-bold'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              Guru &amp; Staff
            </a>
            <a
              href={PAGE_ROUTES.galeri}
              tabIndex={mobileOpen ? 0 : -1}
              className={`block px-3.5 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                activePage === 'galeri'
                  ? 'text-[#115e2d] bg-emerald-50 font-bold'
                  : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              Galeri
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};
