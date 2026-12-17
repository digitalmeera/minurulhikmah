import React, { useState } from 'react';
import {
  ArrowRight,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  X,
  Youtube,
  Facebook,
  Instagram,
} from 'lucide-react';
import { PAGE_ROUTES } from '../config/appConfig';
import { SiteConfig } from '../types/cms';
import { resolveSiteLogo, sanitizeExternalHref } from '../utils/cmsLogic';

interface SiteFooterProps {
  siteConfig: SiteConfig;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ siteConfig }) => {
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const { logoUrl } = resolveSiteLogo(siteConfig);

  const nameWords = siteConfig.schoolName.trim().split(' ');
  const lastWord = nameWords.length > 2 ? nameWords[nameWords.length - 1] : '';
  const mainTitle = lastWord ? nameWords.slice(0, -1).join(' ') : siteConfig.schoolName;

  const safeMapLink = sanitizeExternalHref(siteConfig.footerMapLink, 'https://maps.google.com');
  const safeMapEmbed = sanitizeExternalHref(siteConfig.footerMapEmbedUrl, '');

  return (
    <footer className="relative mt-16 text-white">
      {/* Curved Gold & Green Wave Transition matching reference image */}
      <div className="w-full overflow-hidden leading-none bg-transparent">
        <svg
          viewBox="0 0 1440 86"
          className="w-full h-12 sm:h-16 md:h-20 block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,48 C280,10 620,86 1020,38 C1220,14 1350,24 1440,36 L1440,86 L0,86 Z"
            fill="#eab308"
          />
          <path
            d="M0,58 C300,24 640,94 1050,48 C1240,26 1360,36 1440,46 L1440,86 L0,86 Z"
            fill="#0d5b28"
          />
        </svg>
      </div>

      {/* Main Green Footer */}
      <div className="bg-[#0d5b28] pt-6 pb-8">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-start pb-8 border-b border-white/15">
            {/* Column 1: Logo & Motto */}
            <div className="lg:col-span-4 flex items-center gap-3.5">
              <img
                src={logoUrl}
                alt={`Logo ${siteConfig.schoolName}`}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-contain bg-white p-1 shrink-0 shadow-sm"
              />
              <div>
                <h2 className="text-lg font-extrabold leading-tight text-white">
                  {mainTitle}
                  {lastWord ? <span className="block">{lastWord}</span> : null}
                </h2>
                <p className="text-xs italic text-yellow-300 mt-1 font-medium">
                  {siteConfig.tagline}
                </p>
              </div>
            </div>

            {/* Column 2: Alamat */}
            <div className="lg:col-span-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-white mb-2.5">
                <MapPin className="w-4 h-4 text-yellow-400 shrink-0" />
                <span>Alamat</span>
              </h3>
              <p className="text-xs sm:text-[13px] text-emerald-100 leading-relaxed whitespace-pre-line">
                {siteConfig.footerAddress}
              </p>
            </div>

            {/* Column 3: Kontak */}
            <div className="lg:col-span-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-white mb-2.5">
                <Phone className="w-4 h-4 text-yellow-400 shrink-0" />
                <span>Kontak</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-[13px] text-emerald-100">
                <li className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                  <span className="tabular-nums">{siteConfig.footerPhone}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                  <span className="break-all">{siteConfig.footerEmail}</span>
                </li>
              </ul>
            </div>

            {/* Column 4: Ikuti Kami */}
            <div className="lg:col-span-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-white mb-2.5">
                <Share2 className="w-4 h-4 text-yellow-400 shrink-0" />
                <span>Ikuti Kami</span>
              </h3>
              <div className="flex items-center gap-2.5">
                <a
                  href={sanitizeExternalHref(siteConfig.socialYoutube, '#')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube Madrasah"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-yellow-400 hover:text-[#0d5b28] flex items-center justify-center transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
                <a
                  href={sanitizeExternalHref(siteConfig.socialFacebook, '#')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Madrasah"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-yellow-400 hover:text-[#0d5b28] flex items-center justify-center transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={sanitizeExternalHref(siteConfig.socialInstagram, '#')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Madrasah"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-yellow-400 hover:text-[#0d5b28] flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={sanitizeExternalHref(siteConfig.socialWhatsapp, '#')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Madrasah"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-yellow-400 hover:text-[#0d5b28] flex items-center justify-center transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Column 5: Mini Map Card matching reference */}
            <div className="lg:col-span-2">
              <div className="bg-[#f3f5f3] rounded-xl p-3 text-center text-slate-800 shadow-md relative overflow-hidden border border-white/40">
                {/* Stylized road grid background */}
                <div
                  className="absolute inset-0 opacity-35 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                  }}
                />
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shadow-sm mb-1.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-900 leading-tight mb-2">
                    {siteConfig.footerMapLabel}
                  </p>
                  <button
                    type="button"
                    onClick={() => setMapModalOpen(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#157a37] hover:bg-[#115e2d] text-white text-[11px] font-bold transition-colors whitespace-nowrap"
                  >
                    <span>Lihat Peta</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright + Discreet Hidden Admin Trigger */}
          <div className="pt-5 flex items-center justify-between gap-4 text-xs text-emerald-100/90">
            <p>{siteConfig.copyrightText}</p>

            {/* Tombol Admin Tersembunyi di Footer: menyatu samar di sudut kanan bawah */}
            <a
              href={PAGE_ROUTES.login}
              aria-label="Portal Pengelola Madrasah"
              title="Portal Pengelola"
              data-testid="hidden-admin-link"
              className="inline-flex items-center justify-center w-7 h-7 rounded-md text-emerald-200/20 hover:text-emerald-100/80 hover:bg-white/10 focus-visible:text-white focus-visible:opacity-100 transition-opacity"
            >
              <Lock className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Modal Peta Lokasi Interaktif */}
      {mapModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Peta Lokasi Madrasah"
        >
          <div className="bg-white text-slate-900 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-emerald-100">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#157a37]" />
                <h3 className="font-bold text-base text-slate-900">
                  Lokasi {siteConfig.schoolName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup peta"
                onClick={() => setMapModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-600 whitespace-pre-line">
                {siteConfig.footerAddress}
              </p>
              {safeMapEmbed ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 h-72 bg-slate-100">
                  <iframe
                    title={`Peta ${siteConfig.schoolName}`}
                    src={safeMapEmbed}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                </div>
              ) : null}
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setMapModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Tutup
                </button>
                <a
                  href={safeMapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#157a37] hover:bg-[#115e2d] text-white text-sm font-bold"
                >
                  <span>Buka Google Maps</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
