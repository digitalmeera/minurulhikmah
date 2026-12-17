import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  FileCheck2,
  GraduationCap,
  Send,
  X,
} from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { CmsData, PpdbRegistration } from '../types/cms';
import {
  PpdbFormInput,
  sanitizeExternalHref,
  sanitizeMediaUrl,
  validatePpdbSubmission,
} from '../utils/cmsLogic';

interface PpdbFormState extends PpdbFormInput {
  notes: string;
}

const INITIAL_FORM: PpdbFormState = {
  fullName: '',
  nickname: '',
  gender: 'Laki-laki',
  birthPlace: '',
  birthDate: '',
  nik: '',
  parentName: '',
  parentPhone: '',
  address: '',
  previousSchool: '',
  notes: '',
};

export const PpdbPage: React.FC<{ cms: CmsData; onRegistered?: () => void }> = ({
  cms,
  onRegistered,
}) => {
  const { siteConfig, ppdbConfig } = cms;
  const [form, setForm] = useState<PpdbFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedEntry, setSubmittedEntry] = useState<PpdbRegistration | null>(null);
  const [brochureModalOpen, setBrochureModalOpen] = useState(false);

  const safeBrochureImg = sanitizeMediaUrl(ppdbConfig.brochureImageUrl);
  const safeBrochureDownload =
    sanitizeMediaUrl(ppdbConfig.brochureDownloadUrl) ||
    (ppdbConfig.brochureDownloadUrl
      ? sanitizeExternalHref(ppdbConfig.brochureDownloadUrl, '')
      : '') ||
    safeBrochureImg;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const check = validatePpdbSubmission(form);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/ppdb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as {
        ok: boolean;
        entry?: PpdbRegistration;
        error?: string;
        errors?: Record<string, string>;
      };
      if (!res.ok || !json.ok || !json.entry) {
        if (json.errors) setErrors(json.errors);
        setServerError(json.error || 'Pendaftaran gagal dikirim.');
        return;
      }
      setSubmittedEntry(json.entry);
      setForm(INITIAL_FORM);
      onRegistered?.();
    } catch {
      setServerError('Terjadi kendala jaringan saat mengirim formulir.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-leaf-wash text-slate-900">
      <SiteHeader activePage="ppdb" siteConfig={siteConfig} />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-[#0d5728] to-[#157a37] text-white py-12 sm:py-16">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold text-yellow-300 mb-2">
              Beranda / PPDB Online · {ppdbConfig.yearLabel}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {ppdbConfig.heroTitle}
            </h1>
            <p className="text-emerald-100 mt-2 text-sm sm:text-base max-w-2xl">
              {ppdbConfig.heroSubtitle}
            </p>
          </div>
        </section>

        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Info Syarat, Alur & Brosur PPDB dari CMS */}
            <aside className="lg:col-span-4 space-y-5">
              {ppdbConfig.showBrochure && (safeBrochureImg || safeBrochureDownload) && (
                <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-[#0d5728]">
                      {ppdbConfig.brochureTitle || 'Brosur PPDB Online'}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-yellow-100 text-[#0d5728] text-[11px] font-bold">
                      Resmi
                    </span>
                  </div>
                  {ppdbConfig.brochureDescription && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {ppdbConfig.brochureDescription}
                    </p>
                  )}
                  {safeBrochureImg && (
                    <div className="relative group rounded-2xl overflow-hidden border border-emerald-100 bg-slate-50">
                      <img
                        src={safeBrochureImg}
                        alt={ppdbConfig.brochureTitle || 'Brosur PPDB'}
                        referrerPolicy="no-referrer"
                        className="w-full h-52 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setBrochureModalOpen(true)}
                        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/85 text-white text-xs font-bold backdrop-blur-xs transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Perbesar Brosur</span>
                      </button>
                    </div>
                  )}
                  {safeBrochureDownload && (
                    <a
                      href={safeBrochureDownload}
                      download={
                        safeBrochureDownload.startsWith('http') &&
                        safeBrochureDownload === ppdbConfig.brochureDownloadUrl
                          ? undefined
                          : 'brosur-ppdb-mi-nurul-hikmah.jpg'
                      }
                      target={
                        safeBrochureDownload.startsWith('http') ? '_blank' : undefined
                      }
                      rel={
                        safeBrochureDownload.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#157a37] hover:bg-[#0d5728] text-white text-sm font-bold shadow-xs transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Brosur PPDB</span>
                    </a>
                  )}
                </div>
              )}
              <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-[#0d5728] font-extrabold text-lg">
                  <FileCheck2 className="w-5 h-5 text-[#157a37]" />
                  <h2>{ppdbConfig.requirementsTitle}</h2>
                </div>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  {ppdbConfig.requirements.map((reqText, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#157a37] shrink-0 mt-0.5" />
                      <span>{reqText}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-[#0d5728] font-extrabold text-lg">
                  <ClipboardCheck className="w-5 h-5 text-[#157a37]" />
                  <h2>{ppdbConfig.stepsTitle}</h2>
                </div>
                <ol className="space-y-3 text-sm text-slate-700">
                  {ppdbConfig.steps.map((stepText, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#facc15] text-[#113d22] font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <span>{stepText}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>

            {/* Formulir PPDB Dinamis */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-emerald-100 shadow-sm">
              {!ppdbConfig.isOpen ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                    <AlertCircle className="w-7 h-7" />
                  </div>
                  <h2 className="text-xl font-extrabold text-[#0d5728]">
                    Pendaftaran PPDB Sedang Ditutup
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    {ppdbConfig.closedMessage}
                  </p>
                </div>
              ) : submittedEntry ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#157a37] flex items-center justify-center mx-auto">
                    <GraduationCap className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#0d5728]">
                    {ppdbConfig.successTitle}
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {ppdbConfig.successMessage} (Calon siswa: <strong>{submittedEntry.fullName}</strong>)
                  </p>
                  <div className="inline-block px-5 py-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <div className="text-xs text-slate-500 font-semibold">Nomor Pendaftaran</div>
                    <div className="text-xl font-extrabold text-[#0d5728] font-mono-tabular mt-0.5">
                      {submittedEntry.id}
                    </div>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setSubmittedEntry(null)}
                      className="px-5 py-2.5 rounded-full bg-[#157a37] hover:bg-[#0d5728] text-white text-sm font-bold"
                    >
                      Daftarkan Siswa Lain
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0d5728]">
                      {ppdbConfig.formTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      {ppdbConfig.formSubtitle}
                    </p>
                  </div>

                  {serverError ? (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                      {serverError}
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ppdb-fullName" className="block text-xs font-bold text-slate-700 mb-1">
                        Nama Lengkap Calon Siswa *
                      </label>
                      <input
                        id="ppdb-fullName"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Contoh: Ahmad Zaki Pratama"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
                      />
                      {errors.fullName && (
                        <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                      )}
                    </div>

                    {ppdbConfig.showNickname && (
                      <div>
                        <label htmlFor="ppdb-nickname" className="block text-xs font-bold text-slate-700 mb-1">
                          Nama Panggilan
                        </label>
                        <input
                          id="ppdb-nickname"
                          type="text"
                          value={form.nickname}
                          onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                          placeholder="Contoh: Zaki"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="ppdb-gender" className="block text-xs font-bold text-slate-700 mb-1">
                        Jenis Kelamin *
                      </label>
                      <select
                        id="ppdb-gender"
                        value={form.gender}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            gender: e.target.value === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-2 focus:outline-[#157a37]"
                      >
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="ppdb-nik" className="block text-xs font-bold text-slate-700 mb-1">
                        NIK Calon Siswa (16 Digit) *
                      </label>
                      <input
                        id="ppdb-nik"
                        type="text"
                        inputMode="numeric"
                        maxLength={16}
                        value={form.nik}
                        onChange={(e) => setForm({ ...form, nik: e.target.value })}
                        placeholder="332801xxxxxxxxxx"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular focus:outline-2 focus:outline-[#157a37]"
                      />
                      {errors.nik && <p className="text-xs text-red-600 mt-1">{errors.nik}</p>}
                    </div>

                    <div>
                      <label htmlFor="ppdb-birthPlace" className="block text-xs font-bold text-slate-700 mb-1">
                        Tempat Lahir *
                      </label>
                      <input
                        id="ppdb-birthPlace"
                        type="text"
                        value={form.birthPlace}
                        onChange={(e) => setForm({ ...form, birthPlace: e.target.value })}
                        placeholder="Contoh: Tegal"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
                      />
                      {errors.birthPlace && (
                        <p className="text-xs text-red-600 mt-1">{errors.birthPlace}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="ppdb-birthDate" className="block text-xs font-bold text-slate-700 mb-1">
                        Tanggal Lahir *
                      </label>
                      <input
                        id="ppdb-birthDate"
                        type="date"
                        value={form.birthDate}
                        onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
                      />
                      {errors.birthDate && (
                        <p className="text-xs text-red-600 mt-1">{errors.birthDate}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="ppdb-parentName" className="block text-xs font-bold text-slate-700 mb-1">
                        Nama Orang Tua / Wali *
                      </label>
                      <input
                        id="ppdb-parentName"
                        type="text"
                        value={form.parentName}
                        onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                        placeholder="Nama ayah/ibu/wali"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
                      />
                      {errors.parentName && (
                        <p className="text-xs text-red-600 mt-1">{errors.parentName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="ppdb-parentPhone" className="block text-xs font-bold text-slate-700 mb-1">
                        Nomor WhatsApp Orang Tua *
                      </label>
                      <input
                        id="ppdb-parentPhone"
                        type="tel"
                        value={form.parentPhone}
                        onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
                        placeholder="081234567890"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular focus:outline-2 focus:outline-[#157a37]"
                      />
                      {errors.parentPhone && (
                        <p className="text-xs text-red-600 mt-1">{errors.parentPhone}</p>
                      )}
                    </div>
                  </div>

                  {ppdbConfig.showPreviousSchool && (
                    <div>
                      <label htmlFor="ppdb-previousSchool" className="block text-xs font-bold text-slate-700 mb-1">
                        Asal TK / RA / PAUD
                      </label>
                      <input
                        id="ppdb-previousSchool"
                        type="text"
                        value={form.previousSchool}
                        onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                        placeholder="Contoh: RA Al-Hidayah Dukuhbenda"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="ppdb-address" className="block text-xs font-bold text-slate-700 mb-1">
                      Alamat Lengkap *
                    </label>
                    <textarea
                      id="ppdb-address"
                      rows={3}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Dukuh, RT/RW, Desa, Kecamatan..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
                    />
                    {errors.address && (
                      <p className="text-xs text-red-600 mt-1">{errors.address}</p>
                    )}
                  </div>

                  {ppdbConfig.showNotesField && (
                    <div>
                      <label htmlFor="ppdb-notes" className="block text-xs font-bold text-slate-700 mb-1">
                        {ppdbConfig.notesLabel}
                      </label>
                      <input
                        id="ppdb-notes"
                        type="text"
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="Informasi kesehatan, ukuran seragam, atau pesan khusus"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
                      />
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#157a37] hover:bg-[#0d5728] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Mengirim Pendaftaran...' : ppdbConfig.submitButtonText}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter siteConfig={siteConfig} />

      {brochureModalOpen && safeBrochureImg && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Brosur PPDB"
          onClick={() => setBrochureModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-emerald-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
              <div className="font-extrabold text-[#0d5728] text-sm sm:text-base truncate">
                {ppdbConfig.brochureTitle || 'Brosur PPDB Online'}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {safeBrochureDownload && (
                  <a
                    href={safeBrochureDownload}
                    download="brosur-ppdb-mi-nurul-hikmah.jpg"
                    target={safeBrochureDownload.startsWith('http') ? '_blank' : undefined}
                    rel={
                      safeBrochureDownload.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#157a37] hover:bg-[#0d5728] text-white text-xs font-bold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                )}
                <button
                  type="button"
                  aria-label="Tutup pratinjau brosur"
                  onClick={() => setBrochureModalOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-slate-900 flex items-center justify-center max-h-[80vh] overflow-auto p-3">
              <img
                src={safeBrochureImg}
                alt={ppdbConfig.brochureTitle || 'Brosur PPDB'}
                referrerPolicy="no-referrer"
                className="max-h-[74vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
