import React from 'react';
import { Calendar, UserCheck } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData } from '../types/cms';
import { sanitizeMediaUrl } from '../utils/cmsLogic';

export const EkstrakurikulerPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, ekstrakurikuler } = cms;

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="ekstrakurikuler" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Akademik / Ekstrakulikuler
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Kegiatan Ekstrakulikuler
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              Wadah pengembangan bakat, minat, kepemimpinan, seni Islami, dan keterampilan siswa di luar jam kelas.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ekstrakurikuler.map((ekstra) => {
              const imgUrl = sanitizeMediaUrl(ekstra.imageUrl);
              return (
                <article
                  key={ekstra.id}
                  className="bg-white rounded-3xl overflow-hidden border border-emerald-100 shadow-sm flex flex-col sm:flex-row"
                >
                  <div className="sm:w-48 aspect-[4/3] sm:aspect-auto bg-emerald-50 shrink-0">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={ekstra.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#157a37] mb-1">
                        {ekstra.category}
                      </div>
                      <h2 className="text-lg font-extrabold text-[#0d5728]">{ekstra.name}</h2>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {ekstra.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-emerald-100 space-y-1 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#157a37]" />
                        <span>Pembina: {ekstra.coach}</span>
                      </div>
                      <div className="flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#157a37]" />
                        <span>Jadwal: {ekstra.schedule}</span>
                      </div>
                    </div>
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
