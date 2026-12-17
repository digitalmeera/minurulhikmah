import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Lightbulb,
  Megaphone,
  Sprout,
  Trophy,
  X,
} from 'lucide-react';
import { RichTextBold } from '../components/RichTextBold';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { PAGE_ROUTES } from '../config/appConfig';
import { BeritaItem, CmsData, GaleriItem, PillarItem } from '../types/cms';
import { formatIndoDateParts, getFeaturedPrograms, sanitizeMediaUrl } from '../utils/cmsLogic';

interface HomePageProps {
  cms: CmsData;
}

function renderPillarIcon(pillar: PillarItem) {
  const iconClass = 'w-10 h-10 sm:w-11 sm:h-11';
  const colorClass = pillar.accent === 'gold' ? 'text-[#eab308]' : 'text-[#15803d]';
  switch (pillar.icon) {
    case 'mosque':
      return <Landmark className={`${iconClass} ${colorClass}`} strokeWidth={1.9} />;
    case 'book':
      return <BookOpen className={`${iconClass} ${colorClass}`} strokeWidth={1.9} />;
    case 'trophy':
      return <Trophy className={`${iconClass} ${colorClass}`} strokeWidth={1.9} />;
    case 'lightbulb':
    default:
      return <Lightbulb className={`${iconClass} ${colorClass}`} strokeWidth={1.9} />;
  }
}

export const HomePage: React.FC<HomePageProps> = ({ cms }) => {
  const { siteConfig, pillars, programBelajar, berita, galeri } = cms;
  const featuredPrograms = getFeaturedPrograms(programBelajar);
  const [galleryOffset, setGalleryOffset] = useState(0);
  const [activeArticle, setActiveArticle] = useState<BeritaItem | null>(null);
  const [activePhoto, setActivePhoto] = useState<GaleriItem | null>(null);

  const latestNews = berita.filter((b) => !b.isAgenda).slice(0, 3);
  const heroBg = sanitizeMediaUrl(siteConfig.heroImage);
  const aboutImg = sanitizeMediaUrl(siteConfig.aboutImage);

  // Tampilkan 5 item slide pada desktop, berputar mulus
  const visibleCount = Math.min(5, Math.max(1, galeri.length));
  const visibleGallery: GaleriItem[] = [];
  for (let i = 0; i < visibleCount; i++) {
    if (galeri.length > 0) {
      visibleGallery.push(galeri[(galleryOffset + i) % galeri.length]);
    }
  }

  const handlePrevGallery = () => {
    if (galeri.length === 0) return;
    setGalleryOffset((prev) => (prev - 1 + galeri.length) % galeri.length);
  };

  const handleNextGallery = () => {
    if (galeri.length === 0) return;
    setGalleryOffset((prev) => (prev + 1) % galeri.length);
  };

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="beranda" siteConfig={siteConfig} />

      <main className="flex-1">
        {/* ================================================================
            HERO SECTION (Matching reference visual composition)
           ================================================================ */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#e7f7ec] via-[#f0faf3] to-[#dcfce7]">
          {/* Background Campus Photo */}
          {heroBg ? (
            <img
              src={heroBg}
              alt={siteConfig.schoolName}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-right md:object-center"
            />
          ) : null}

          {/* Mobile full-area readability scrim + Desktop horizontal left-to-right scrim */}
          <div className="absolute inset-0 bg-[#f6fdf8]/75 md:bg-transparent pointer-events-none" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(246, 253, 248, 0.96) 0%, rgba(246, 253, 248, 0.88) 38%, rgba(246, 253, 248, 0.35) 62%, rgba(246, 253, 248, 0.05) 100%)',
            }}
          />

          <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 pt-10 pb-20 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28">
            <div className="max-w-xl space-y-4">
              <p className="font-script text-3xl sm:text-4xl font-bold text-[#157a37] leading-none">
                {siteConfig.heroGreeting}
              </p>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-[#0d5728] leading-[1.08] tracking-tight text-balance">
                {siteConfig.heroHeadline}
              </h1>

              <div>
                <span className="inline-block px-4 py-1.5 rounded-full bg-[#facc15] text-[#113d22] text-xs sm:text-sm font-extrabold shadow-xs">
                  {siteConfig.heroBadge}
                </span>
              </div>

              <p className="text-base sm:text-xl italic font-medium text-[#144327] leading-snug pt-1">
                {siteConfig.heroQuote}
              </p>

              <div className="pt-2">
                <a
                  href={PAGE_ROUTES['tentang-kami']}
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#157a37] hover:bg-[#0e5728] text-white font-bold text-sm shadow-md transition-colors"
                >
                  <span>{siteConfig.heroCtaText}</span>
                  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Subtle curved bottom wave */}
          <div className="relative z-10 w-full overflow-hidden leading-none pointer-events-none">
            <svg
              viewBox="0 0 1440 48"
              className="w-full h-8 sm:h-11 block"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0,18 C360,48 1080,0 1440,28 L1440,48 L0,48 Z"
                fill="#f7fbf7"
              />
            </svg>
          </div>
        </section>

        {/* ================================================================
            4 PILLAR HIGHLIGHTS CARD (Religius, Cerdas, Terampil, Inovatif)
           ================================================================ */}
        <section className="relative z-20 max-w-[1320px] mx-auto px-4 sm:px-6 -mt-12 sm:-mt-16">
          <div className="bg-white rounded-3xl shadow-[0_14px_34px_rgba(15,90,43,0.1)] border border-emerald-100/80 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-emerald-100 overflow-hidden">
            {pillars.slice(0, 4).map((pillar) => (
              <div
                key={pillar.id}
                className="flex flex-col items-center justify-center text-center px-4 py-6 sm:py-7 hover:bg-emerald-50/40 transition-colors"
              >
                <div className="mb-2.5">{renderPillarIcon(pillar)}</div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#143522]">
                  {pillar.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                  {pillar.subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================
            SECTION: TENTANG KAMI
           ================================================================ */}
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden bg-white p-2 shadow-lg border border-emerald-100">
                {aboutImg ? (
                  <img
                    src={aboutImg}
                    alt={`Gedung ${siteConfig.schoolName}`}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover rounded-2xl"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                    {siteConfig.schoolName}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div>
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#157a37] text-white text-sm font-bold shadow-xs">
                  <Sprout className="w-4 h-4 text-yellow-300" />
                  <span>{siteConfig.aboutBadge}</span>
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0d5728] tracking-tight">
                {siteConfig.aboutTitle}
              </h2>

              <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed max-w-[65ch]">
                <RichTextBold text={siteConfig.aboutDescription} />
              </p>

              <div className="pt-2">
                <a
                  href={PAGE_ROUTES['tentang-kami']}
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#157a37] hover:bg-[#0e5728] text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <span>Selengkapnya</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION: PROGRAM UNGGULAN (Below Tentang Kami)
           ================================================================ */}
        {featuredPrograms.length > 0 && (
          <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pb-14">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#157a37] text-white text-sm sm:text-base font-bold shadow-xs">
                <Award className="w-4 h-4 text-yellow-300" />
                <span>Program Unggulan</span>
              </span>

              <a
                href={PAGE_ROUTES['program-belajar']}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#157a37] hover:text-[#0d5728] transition-colors"
              >
                <span>Program Lainnya</span>
                <ArrowRight className="w-4 h-4 text-yellow-600" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredPrograms.map((prog) => {
                const progImg = sanitizeMediaUrl(prog.imageUrl);
                return (
                  <article
                    key={prog.id}
                    className="bg-white rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-emerald-50 overflow-hidden">
                      {progImg ? (
                        <img
                          src={progImg}
                          alt={prog.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#157a37] font-bold text-sm">
                          {prog.category}
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-[#157a37]">
                          {prog.category}
                        </div>
                        <h3 className="text-base sm:text-[17px] font-extrabold text-[#113d22] leading-snug mt-1">
                          {prog.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed mt-2 line-clamp-3">
                          {prog.description}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-emerald-50 flex items-center justify-between text-xs text-slate-500">
                        <span className="truncate">{prog.schedule}</span>
                        <a
                          href={PAGE_ROUTES['program-belajar']}
                          className="inline-flex items-center gap-1 font-bold text-[#157a37] hover:text-[#0d5728] shrink-0"
                        >
                          <span>Detail</span>
                          <ArrowRight className="w-3.5 h-3.5 text-yellow-600" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================
            SECTION: BERITA TERBARU
           ================================================================ */}
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pb-14">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#157a37] text-white text-sm sm:text-base font-bold shadow-xs">
              <Megaphone className="w-4 h-4 text-yellow-300" />
              <span>Berita Terbaru</span>
            </span>

            <a
              href={PAGE_ROUTES['berita-agenda']}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#157a37] hover:text-[#0d5728] transition-colors"
            >
              <span>Lihat Semua Berita</span>
              <ArrowRight className="w-4 h-4 text-yellow-600" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestNews.map((item) => {
              const dateParts = formatIndoDateParts(item.date);
              const imgUrl = sanitizeMediaUrl(item.imageUrl);
              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-emerald-50 overflow-hidden">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-emerald-700 text-sm font-bold">
                        {item.category}
                      </div>
                    )}

                    {/* Floating Date Card matching reference */}
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur rounded-xl px-2.5 py-1.5 shadow-md border border-emerald-100 text-center min-w-[66px]">
                      <div className="flex items-center justify-center gap-1 text-[#157a37]">
                        <Calendar className="w-3.5 h-3.5" />
                        <span className="text-base font-extrabold tabular-nums leading-none">
                          {dateParts.day}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-slate-700 mt-0.5 tabular-nums">
                        {dateParts.month} {dateParts.year}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="text-base sm:text-[17px] font-extrabold text-[#113d22] leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mt-2 line-clamp-3">
                        {item.excerpt}
                      </p>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => setActiveArticle(item)}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#157a37] hover:text-[#0d5728] transition-colors"
                      >
                        <span>Baca Selengkapnya</span>
                        <ArrowRight className="w-4 h-4 text-yellow-600" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            SECTION: GALERI KEGIATAN (Slider)
           ================================================================ */}
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#157a37] text-white text-sm sm:text-base font-bold shadow-xs">
              <Camera className="w-4 h-4 text-yellow-300" />
              <span>Galeri Kegiatan</span>
            </span>

            <a
              href={PAGE_ROUTES.galeri}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#157a37] hover:text-[#0d5728] transition-colors"
            >
              <span>Lihat Semua Galeri</span>
              <ArrowRight className="w-4 h-4 text-yellow-600" />
            </a>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={handlePrevGallery}
              aria-label="Foto galeri sebelumnya"
              className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-[#157a37] hover:bg-[#0d5728] text-white shadow-md absolute -left-4 top-1/2 -translate-y-1/2 z-10 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {visibleGallery.map((photo) => {
                const imgUrl = sanitizeMediaUrl(photo.imageUrl);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhoto(photo)}
                    aria-label={`Lihat foto ${photo.title}`}
                    className="group relative rounded-2xl overflow-hidden bg-white p-1.5 border border-emerald-100 shadow-sm hover:shadow-md transition-all text-left"
                  >
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-emerald-50">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNextGallery}
              aria-label="Foto galeri berikutnya"
              className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-[#157a37] hover:bg-[#0d5728] text-white shadow-md absolute -right-4 top-1/2 -translate-y-1/2 z-10 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile slider arrows */}
          <div className="flex sm:hidden items-center justify-center gap-3 mt-4">
            <button
              type="button"
              onClick={handlePrevGallery}
              aria-label="Foto galeri sebelumnya"
              className="w-10 h-10 rounded-full bg-[#157a37] text-white flex items-center justify-center shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNextGallery}
              aria-label="Foto galeri berikutnya"
              className="w-10 h-10 rounded-full bg-[#157a37] text-white flex items-center justify-center shadow-sm"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />

      {/* Modal Baca Berita */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-emerald-100">
            <div className="relative aspect-[16/9] bg-emerald-50">
              {sanitizeMediaUrl(activeArticle.imageUrl) ? (
                <img
                  src={sanitizeMediaUrl(activeArticle.imageUrl)}
                  alt={activeArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : null}
              <button
                type="button"
                aria-label="Tutup berita"
                onClick={() => setActiveArticle(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-800 hover:bg-white flex items-center justify-center shadow-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                <span className="text-[#157a37] font-bold">{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatIndoDateParts(activeArticle.date).longFull}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.author}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0d5728]">
                {activeArticle.title}
              </h3>
              <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line pt-1">
                {activeArticle.content}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lightbox Galeri */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="relative bg-slate-900">
              <img
                src={sanitizeMediaUrl(activePhoto.imageUrl)}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[68vh] object-contain mx-auto"
              />
              <button
                type="button"
                aria-label="Tutup pratinjau foto"
                onClick={() => setActivePhoto(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <div className="text-xs text-slate-500 font-medium mb-1">
                {activePhoto.category} · {formatIndoDateParts(activePhoto.date).longFull}
              </div>
              <h3 className="text-lg font-extrabold text-[#0d5728]">{activePhoto.title}</h3>
              {activePhoto.description ? (
                <p className="text-sm text-slate-600 mt-1">{activePhoto.description}</p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
