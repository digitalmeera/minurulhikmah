import React, { useState } from 'react';
import { Calendar, FileText } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData } from '../types/cms';
import { formatIndoDateParts } from '../utils/cmsLogic';

const INFO_CATEGORIES = ['Semua', 'Pengumuman', 'Kalender', 'Jadwal', 'Tata Tertib'] as const;

export const InfoPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, infoAkademik } = cms;
  const [filter, setFilter] = useState<string>('Semua');

  const filtered =
    filter === 'Semua'
      ? infoAkademik
      : infoAkademik.filter((i) => i.category === filter);

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="info" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Akademik / Info
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Informasi &amp; Pengumuman Akademik
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              Kalender pendidikan, jadwal harian, pengumuman resmi, dan tata tertib siswa {siteConfig.schoolName}.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-6">
          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {INFO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  filter === cat
                    ? 'bg-[#157a37] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-emerald-100 hover:bg-emerald-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-emerald-100 text-slate-600">
              Belum ada informasi pada kategori ini.
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                    <span className="text-[#157a37] font-bold inline-flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatIndoDateParts(item.date).longFull}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0d5728]">
                    {item.title}
                  </h2>
                  <p className="text-sm sm:text-base font-medium text-slate-700">
                    {item.summary}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed pt-1">
                    {item.details}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />
    </div>
  );
};
