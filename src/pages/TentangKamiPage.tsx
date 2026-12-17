import React from 'react';
import { Award, Building2, CheckCircle2, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { RichTextBold } from '../components/RichTextBold';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { PAGE_ROUTES } from '../config/appConfig';
import { CmsData } from '../types/cms';
import { sanitizeMediaUrl } from '../utils/cmsLogic';

export const TentangKamiPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, pillars } = cms;
  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="tentang-kami" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Tentang Kami
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
              Tentang {siteConfig.schoolName}
            </h1>
            <p className="text-emerald-100 mt-3 max-w-2xl text-sm sm:text-base leading-relaxed">
              {siteConfig.tagline} — Membangun generasi Qur’ani yang cerdas, mandiri, ramah anak, dan berprestasi.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <div className="bg-white p-2 rounded-3xl shadow-md border border-emerald-100">
                <img
                  src={sanitizeMediaUrl(siteConfig.aboutImage)}
                  alt={siteConfig.schoolName}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover rounded-2xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-medium">NPSN Madrasah</div>
                  <div className="text-lg font-extrabold text-[#0d5728] tabular-nums mt-0.5">
                    {siteConfig.npsn}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-medium">Akreditasi</div>
                  <div className="text-lg font-extrabold text-[#0d5728] mt-0.5">
                    {siteConfig.accreditation}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-medium">Tahun Berdiri</div>
                  <div className="text-lg font-extrabold text-[#0d5728] tabular-nums mt-0.5">
                    {siteConfig.foundedYear}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-medium">Peserta Didik</div>
                  <div className="text-lg font-extrabold text-[#0d5728] tabular-nums mt-0.5">
                    {siteConfig.studentCount}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-emerald-100 shadow-sm space-y-5">
              <h2 className="text-2xl font-extrabold text-[#0d5728]">
                Profil &amp; Sejarah Singkat
              </h2>
              <p className="text-slate-700 leading-relaxed text-base">
                <RichTextBold text={siteConfig.aboutDescription} />
              </p>
              <p className="text-slate-700 leading-relaxed text-base whitespace-pre-line">
                {siteConfig.aboutFullHistory}
              </p>

              <div className="pt-4 border-t border-emerald-100">
                <h3 className="text-lg font-bold text-[#0d5728] mb-3">
                  Keunggulan Pendidikan Kami
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pillars.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#157a37] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-sm text-[#113d22]">{p.title}</div>
                        <div className="text-xs text-slate-600">{p.subtitle}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <a
                  href={PAGE_ROUTES['visi-misi']}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#157a37] hover:bg-[#0d5728] text-white text-sm font-bold transition-colors"
                >
                  <Award className="w-4 h-4" />
                  <span>Lihat Visi &amp; Misi</span>
                </a>
                <a
                  href={PAGE_ROUTES.ppdb}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#facc15] hover:bg-[#eab308] text-[#113d22] text-sm font-extrabold transition-colors"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Daftar PPDB Online</span>
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
            <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-xs">
              <ShieldCheck className="w-8 h-8 text-[#157a37] mb-3" />
              <h3 className="font-extrabold text-base text-[#0d5728]">Madrasah Ramah Anak</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Lingkungan belajar aman, anti-perundungan, dan mendampingi tumbuh kembang siswa dengan penuh kasih sayang.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-xs">
              <Users className="w-8 h-8 text-[#157a37] mb-3" />
              <h3 className="font-extrabold text-base text-[#0d5728]">Sinergi Guru &amp; Wali Murid</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Komunikasi berkala melalui buku penghubung, laporan tahfidz, dan forum parenting madrasah.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-xs">
              <Building2 className="w-8 h-8 text-[#157a37] mb-3" />
              <h3 className="font-extrabold text-base text-[#0d5728]">Fasilitas Terus Berkembang</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Ruang kelas nyaman, laboratorium komputer, perpustakaan aktif, dan lapangan hijau terawat.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />
    </div>
  );
};
