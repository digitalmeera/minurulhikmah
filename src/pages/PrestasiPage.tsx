import React, { useMemo, useState } from 'react';
import { Award, Medal, Search, Trophy } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData } from '../types/cms';
import { filterPrestasi, sanitizeMediaUrl } from '../utils/cmsLogic';

const LEVELS = ['Semua', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional'] as const;

export const PrestasiPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, prestasi } = cms;
  const [level, setLevel] = useState('Semua');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => filterPrestasi(prestasi, level, query),
    [prestasi, level, query]
  );

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="prestasi" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Akademik / Prestasi
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Prestasi &amp; Penghargaan Madrasah
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              Jejak capaian gemilang peserta didik {siteConfig.schoolName} di berbagai ajang kompetisi akademik, keagamaan, seni, dan kepramukaan.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-6">
          {/* Filter & Pencarian */}
          <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {LEVELS.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    level === lv
                      ? 'bg-[#157a37] text-white shadow-xs'
                      : 'bg-emerald-50 text-slate-700 hover:bg-emerald-100'
                  }`}
                >
                  {lv === 'Semua' ? 'Semua Tingkat' : lv}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Cari prestasi atau nama siswa"
                placeholder="Cari prestasi atau nama siswa..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm w-full md:w-64 focus:outline-2 focus:outline-[#157a37]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-emerald-100 text-slate-600">
              Belum ada data prestasi yang sesuai dengan filter pencarian Anda.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((item) => {
                const imgUrl = sanitizeMediaUrl(item.imageUrl);
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-3xl overflow-hidden border border-emerald-100 shadow-sm flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-emerald-50">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#157a37]">
                          <Trophy className="w-12 h-12" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#facc15] text-[#113d22] text-xs font-extrabold shadow-sm">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>{item.rank}</span>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-semibold">
                          <span className="text-[#157a37] font-bold inline-flex items-center gap-1">
                            <Medal className="w-3.5 h-3.5" />
                            Tingkat {item.level}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.year}</span>
                        </div>
                        <h2 className="text-xl font-extrabold text-[#0d5728] mt-1.5 leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-sm font-bold text-emerald-700 mt-1 inline-flex items-center gap-1.5">
                          <Award className="w-4 h-4 shrink-0" />
                          <span>{item.studentOrTeam}</span>
                        </p>
                        <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />
    </div>
  );
};
