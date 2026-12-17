import React, { useMemo, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData, GaleriItem } from '../types/cms';
import { filterGaleri, formatIndoDateParts, sanitizeMediaUrl } from '../utils/cmsLogic';

export const GaleriPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig, galeri } = cms;
  const [category, setCategory] = useState('Semua');
  const [selected, setSelected] = useState<GaleriItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set(galeri.map((g) => g.category).filter(Boolean));
    return ['Semua', ...Array.from(set)];
  }, [galeri]);

  const filtered = useMemo(() => filterGaleri(galeri, category), [galeri, category]);

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="galeri" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / Galeri Kegiatan
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Galeri Foto Kegiatan
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              Dokumentasi pembelajaran, keagamaan, ekstrakurikuler, dan suasana ceria siswa di madrasah.
            </p>
          </div>
        </section>

        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                  category === cat
                    ? 'bg-[#157a37] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-emerald-100 hover:bg-emerald-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-emerald-100 text-slate-600">
              Belum ada foto galeri pada kategori ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((photo) => {
                const imgUrl = sanitizeMediaUrl(photo.imageUrl);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelected(photo)}
                    className="group bg-white rounded-2xl border border-emerald-100 shadow-xs hover:shadow-md transition-all overflow-hidden text-left"
                  >
                    <div className="aspect-[4/3] bg-emerald-50 overflow-hidden">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : null}
                    </div>
                    <div className="p-4 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-bold text-[#157a37]">{photo.category}</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatIndoDateParts(photo.date).shortFull}
                        </span>
                      </div>
                      <h2 className="font-extrabold text-base text-[#0d5728]">
                        {photo.title}
                      </h2>
                      {photo.description ? (
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {photo.description}
                        </p>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="relative bg-slate-900">
              <img
                src={sanitizeMediaUrl(selected.imageUrl)}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[68vh] object-contain mx-auto"
              />
              <button
                type="button"
                aria-label="Tutup foto"
                onClick={() => setSelected(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-slate-900 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <div className="text-xs text-slate-500 font-medium">
                {selected.category} · {formatIndoDateParts(selected.date).longFull}
              </div>
              <h3 className="text-lg font-extrabold text-[#0d5728] mt-1">{selected.title}</h3>
              {selected.description ? (
                <p className="text-sm text-slate-600 mt-1">{selected.description}</p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
