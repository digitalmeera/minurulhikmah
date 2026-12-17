import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, MapPin, Search, X } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { BeritaItem, CmsData } from '../types/cms';
import { filterBerita, formatIndoDateParts, sanitizeMediaUrl } from '../utils/cmsLogic';

export const BeritaAgendaPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, berita } = cms;
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'all' | 'berita' | 'agenda'>('all');
  const [category, setCategory] = useState('Semua');
  const [selected, setSelected] = useState<BeritaItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set(berita.map((b) => b.category).filter(Boolean));
    return ['Semua', ...Array.from(set)];
  }, [berita]);

  const filtered = useMemo(
    () => filterBerita(berita, query, category, mode),
    [berita, query, category, mode]
  );

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="berita-agenda" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Berita &amp; Agenda
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Berita &amp; Agenda Kegiatan
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              Kabar terkini, dokumentasi prestasi siswa, dan agenda kalender kegiatan {siteConfig.schoolName}.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-6">
          {/* Controls Bar */}
          <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMode('all')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                  mode === 'all' ? 'bg-[#157a37] text-white' : 'bg-emerald-50 text-slate-700 hover:bg-emerald-100'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setMode('berita')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                  mode === 'berita' ? 'bg-[#157a37] text-white' : 'bg-emerald-50 text-slate-700 hover:bg-emerald-100'
                }`}
              >
                Berita &amp; Artikel
              </button>
              <button
                type="button"
                onClick={() => setMode('agenda')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                  mode === 'agenda' ? 'bg-[#157a37] text-white' : 'bg-emerald-50 text-slate-700 hover:bg-emerald-100'
                }`}
              >
                Agenda Madrasah
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                aria-label="Filter kategori berita"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-700 font-medium"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    Kategori: {cat}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  aria-label="Cari berita atau agenda"
                  placeholder="Cari berita..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm w-full sm:w-64 focus:outline-2 focus:outline-[#157a37]"
                />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-emerald-100 text-slate-600">
              Tidak ditemukan berita atau agenda yang sesuai dengan pencarian Anda.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => {
                const dateParts = formatIndoDateParts(item.date);
                const imgUrl = sanitizeMediaUrl(item.imageUrl);
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-emerald-50">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                      <div className="absolute top-3 left-3 bg-white/95 rounded-xl px-2.5 py-1.5 shadow-md text-center">
                        <div className="flex items-center justify-center gap-1 text-[#157a37]">
                          <Calendar className="w-3.5 h-3.5" />
                          <span className="text-sm font-extrabold tabular-nums">{dateParts.day}</span>
                        </div>
                        <div className="text-[11px] font-bold text-slate-700 tabular-nums">
                          {dateParts.month} {dateParts.year}
                        </div>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold text-slate-500 mb-1">
                          <span className="text-[#157a37] font-bold">
                            {item.isAgenda ? 'Agenda' : 'Berita'}
                          </span>
                          <span className="mx-1.5">·</span>
                          <span>{item.category}</span>
                        </div>
                        <h2 className="text-lg font-extrabold text-[#113d22] leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                          {item.excerpt}
                        </p>

                        {item.isAgenda && (item.eventTime || item.eventLocation) ? (
                          <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                            {item.eventTime ? (
                              <div className="flex items-center gap-1.5 tabular-nums">
                                <Clock className="w-3.5 h-3.5 text-[#157a37]" />
                                <span>{item.eventTime}</span>
                              </div>
                            ) : null}
                            {item.eventLocation ? (
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#157a37]" />
                                <span>{item.eventLocation}</span>
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#157a37] hover:text-[#0d5728]"
                      >
                        <span>Baca Selengkapnya</span>
                        <ArrowRight className="w-4 h-4 text-yellow-600" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl">
            <div className="relative aspect-[16/9] bg-emerald-50">
              {sanitizeMediaUrl(selected.imageUrl) ? (
                <img
                  src={sanitizeMediaUrl(selected.imageUrl)}
                  alt={selected.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : null}
              <button
                type="button"
                aria-label="Tutup artikel"
                onClick={() => setSelected(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-slate-800 flex items-center justify-center shadow-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="text-xs text-slate-500 font-medium">
                <span className="text-[#157a37] font-bold">{selected.category}</span>
                <span className="mx-1.5">·</span>
                <span className="tabular-nums">{formatIndoDateParts(selected.date).longFull}</span>
                <span className="mx-1.5">·</span>
                <span>{selected.author}</span>
              </div>
              <h2 className="text-2xl font-extrabold text-[#0d5728]">{selected.title}</h2>
              <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {selected.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
