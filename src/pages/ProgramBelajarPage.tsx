import React from 'react';
import { Award, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData } from '../types/cms';
import { sanitizeMediaUrl } from '../utils/cmsLogic';

export const ProgramBelajarPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, programBelajar } = cms;

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="program-belajar" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Akademik / Program Belajar
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Program Belajar &amp; Kurikulum
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              Integrasi Kurikulum Merdeka, Pendidikan Agama Islam Kemenag RI, Tahfidz Al-Qur’an, serta literasi digital ramah anak.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {programBelajar.map((prog) => {
              const imgUrl = sanitizeMediaUrl(prog.imageUrl);
              return (
                <article
                  key={prog.id}
                  className="bg-white rounded-3xl overflow-hidden border border-emerald-100 shadow-sm flex flex-col"
                >
                  {imgUrl ? (
                    <div className="relative aspect-[16/9] bg-emerald-50">
                      <img
                        src={imgUrl}
                        alt={prog.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {prog.isFeatured && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#facc15] text-[#113d22] text-xs font-extrabold shadow-xs">
                          <Award className="w-3.5 h-3.5" />
                          <span>Program Unggulan</span>
                        </span>
                      )}
                    </div>
                  ) : null}

                  <div className="p-7 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-semibold">
                        <span className="text-[#157a37] font-bold inline-flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4" />
                          {prog.category}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {prog.schedule}
                        </span>
                      </div>

                      <h2 className="text-xl font-extrabold text-[#0d5728]">{prog.title}</h2>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {prog.description}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-4 border-t border-emerald-100">
                      {prog.highlights.map((hl, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-[#157a37] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />
    </div>
  );
};
