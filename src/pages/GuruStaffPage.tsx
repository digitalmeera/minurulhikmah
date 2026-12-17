import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData } from '../types/cms';
import { getInitials, sanitizeMediaUrl } from '../utils/cmsLogic';

const CATEGORIES = ['Semua', 'Pimpinan', 'Guru Kelas', 'Guru Mapel', 'Staff'] as const;

export const GuruStaffPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, guruStaff } = cms;
  const [filter, setFilter] = useState<string>('Semua');

  const filtered =
    filter === 'Semua'
      ? guruStaff
      : guruStaff.filter((g) => g.category === filter);

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="guru-staff" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Guru &amp; Staff
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Dewan Guru &amp; Tenaga Kependidikan
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              Tenaga pendidik berpengalaman, berdedikasi, dan berkomitmen membimbing siswa dengan hati.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                  filter === cat
                    ? 'bg-[#157a37] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-emerald-100 hover:bg-emerald-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((person) => {
              const photo = sanitizeMediaUrl(person.photoUrl);
              return (
                <article
                  key={person.id}
                  className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-xs flex items-start gap-4"
                >
                  {photo ? (
                    <img
                      src={photo}
                      alt={person.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-emerald-100"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#157a37] to-[#0d5728] text-white flex items-center justify-center font-extrabold text-lg shrink-0">
                      {getInitials(person.name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[#157a37]">{person.category}</div>
                    <h2 className="text-base font-extrabold text-[#0d5728] mt-0.5 leading-snug">
                      {person.name}
                    </h2>
                    <p className="text-sm font-semibold text-slate-700 mt-0.5">{person.role}</p>
                    <p className="text-xs text-slate-500 mt-2">{person.subject}</p>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-[#157a37]" />
                        {person.education}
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
