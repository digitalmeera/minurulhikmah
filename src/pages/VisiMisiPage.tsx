import React from 'react';
import { CheckCircle2, Compass, Target } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData } from '../types/cms';

export const VisiMisiPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, visiMisi } = cms;

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="visi-misi" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Profil / Visi &amp; Misi
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Visi, Misi &amp; Tujuan Madrasah
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base">
              Arah cita-cita pendidikan {siteConfig.schoolName} dalam mencetak generasi berkarakter Islami.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 space-y-8">
          {/* Visi Card */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-emerald-100 shadow-sm text-center">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#157a37] text-white text-sm font-bold mb-4">
              <Compass className="w-4 h-4 text-yellow-300" />
              <span>Visi Madrasah</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0d5728] max-w-3xl mx-auto leading-snug text-balance">
              “{visiMisi.visi}”
            </h2>
          </div>

          {/* Nilai RCTI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visiMisi.rctiValues.map((val) => (
              <div
                key={val.code}
                className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-xs"
              >
                <div className="w-10 h-10 rounded-xl bg-[#facc15] text-[#113d22] font-extrabold text-lg flex items-center justify-center mb-3">
                  {val.code}
                </div>
                <h3 className="font-extrabold text-lg text-[#0d5728]">{val.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>

          {/* Misi & Tujuan */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-7 border border-emerald-100 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0d5728] mb-5">
                <Target className="w-5 h-5 text-[#157a37]" />
                <span>Misi Madrasah</span>
              </h2>
              <ol className="space-y-3.5">
                {visiMisi.misi.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-[#0d5728] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {i + 1}
                    </span>
                    <span className="text-sm sm:text-base text-slate-700 leading-relaxed">
                      {item}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-emerald-100 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0d5728] mb-5">
                <CheckCircle2 className="w-5 h-5 text-[#157a37]" />
                <span>Tujuan Pendidikan</span>
              </h2>
              <ul className="space-y-3.5">
                {visiMisi.tujuan.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#157a37] shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base text-slate-700 leading-relaxed">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />
    </div>
  );
};
