import React from 'react';
import { CheckCircle2, Users } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData } from '../types/cms';
import { sanitizeMediaUrl } from '../utils/cmsLogic';

export const FasilitasPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, fasilitas } = cms;

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="fasilitas" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Fasilitas
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Sarana &amp; Fasilitas Madrasah
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              Lingkungan belajar bersih, aman, dan dilengkapi fasilitas penunjang akademik serta pembinaan ibadah.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fasilitas.map((item) => {
              const imgUrl = sanitizeMediaUrl(item.imageUrl);
              return (
                <article
                  key={item.id}
                  className="bg-white rounded-3xl overflow-hidden border border-emerald-100 shadow-sm flex flex-col"
                >
                  <div className="aspect-[16/10] bg-emerald-50">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-[#157a37]">{item.category}</div>
                      <h2 className="text-xl font-extrabold text-[#0d5728] mt-1">{item.name}</h2>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#157a37]" />
                        {item.capacity}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#157a37]">
                        <CheckCircle2 className="w-4 h-4" />
                        Kondisi: {item.condition}
                      </span>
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
