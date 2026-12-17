import React from 'react';
import { Award, BookOpen, Quote } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData } from '../types/cms';
import { getInitials, sanitizeMediaUrl } from '../utils/cmsLogic';

export const KepalaMadrasahPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, kepalaMadrasah } = cms;
  const photo = sanitizeMediaUrl(kepalaMadrasah.photoUrl);

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="kepala-madrasah" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Profil / Kepala Madrasah
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Kepala Madrasah
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base">
              Kepemimpinan pendidikan yang melayani, inspiratif, dan berorientasi pada akhlak serta prestasi siswa.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm text-center space-y-4">
              {photo ? (
                <img
                  src={photo}
                  alt={kepalaMadrasah.name}
                  referrerPolicy="no-referrer"
                  className="w-48 h-48 mx-auto rounded-2xl object-cover border-4 border-emerald-100 shadow-sm"
                />
              ) : (
                <div className="w-48 h-48 mx-auto rounded-2xl bg-emerald-100 text-[#0d5728] flex items-center justify-center text-4xl font-extrabold">
                  {getInitials(kepalaMadrasah.name)}
                </div>
              )}

              <div>
                <h2 className="text-lg font-extrabold text-[#0d5728]">{kepalaMadrasah.name}</h2>
                <p className="text-sm font-semibold text-emerald-700 mt-0.5">{kepalaMadrasah.role}</p>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">NIP. {kepalaMadrasah.nip}</p>
              </div>

              <div className="pt-4 border-t border-emerald-100 text-left space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <BookOpen className="w-4 h-4 text-[#157a37] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs font-bold text-slate-500">Pendidikan Terakhir</div>
                    <div className="text-slate-800 font-medium">{kepalaMadrasah.education}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Award className="w-4 h-4 text-[#157a37] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs font-bold text-slate-500">Pengalaman</div>
                    <div className="text-slate-800 font-medium">{kepalaMadrasah.experience}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-9 border border-emerald-100 shadow-sm space-y-5">
              <div className="flex items-center gap-2 text-[#157a37] font-bold text-sm">
                <Quote className="w-5 h-5" />
                <span>{kepalaMadrasah.greetingTitle}</span>
              </div>

              <blockquote className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100 text-[#0d5728] font-bold italic text-base">
                “{kepalaMadrasah.motto}”
              </blockquote>

              <div className="space-y-4 text-slate-700 leading-relaxed text-[15px] sm:text-base">
                {kepalaMadrasah.greetingParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />
    </div>
  );
};
