import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { PAGE_ROUTES } from '../config/appConfig';
import { CmsData } from '../types/cms';
import { resolveSiteLogo } from '../utils/cmsLogic';

interface AuthStatusResponse {
  ok: boolean;
  authenticated: boolean;
  username: string | null;
  needsSetup: boolean;
  hasEnvAdmin: boolean;
}

export const LoginPage: React.FC<{ cms: CmsData }> = ({ cms }) => {
  const { siteConfig } = cms;
  const { logoUrl } = resolveSiteLogo(siteConfig);

  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [alreadyAuthed, setAlreadyAuthed] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status', { credentials: 'include', cache: 'no-store' })
      .then((r) => r.json())
      .then((data: AuthStatusResponse) => {
        if (!active) return;
        if (data.authenticated) {
          setAlreadyAuthed(true);
          window.location.replace(PAGE_ROUTES.dashboard);
          return;
        }
        setNeedsSetup(Boolean(data.needsSetup));
      })
      .catch(() => {
        // biarkan form tetap tampil
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string; needsSetup?: boolean };
      if (!res.ok || !json.ok) {
        if (json.needsSetup) setNeedsSetup(true);
        setError(json.error || 'Login gagal.');
        return;
      }
      window.location.href = PAGE_ROUTES.dashboard;
    } catch {
      setError('Gagal terhubung ke server autentikasi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (username.trim().length < 3) {
      setError('Username minimal 3 karakter.');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Aktivasi akun admin gagal.');
        return;
      }
      window.location.href = PAGE_ROUTES.dashboard;
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-leaf-wash flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-3xl border border-emerald-100 shadow-lg p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-3">
          <img
            src={logoUrl}
            alt={`Logo ${siteConfig.schoolName}`}
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-full object-contain bg-white border-2 border-emerald-100 p-1 mx-auto shadow-sm"
          />
          <div>
            <h1 className="text-xl font-extrabold text-[#0d5728]">
              {siteConfig.schoolName}
            </h1>
            <p className="text-xs font-semibold text-emerald-700 mt-0.5">
              {needsSetup ? 'Aktivasi Akun Pengelola Pertama' : 'Portal Admin CMS Madrasah'}
            </p>
          </div>
        </div>

        {checking || alreadyAuthed ? (
          <div className="py-6 text-center text-sm text-slate-600">
            Memeriksa status sesi admin...
          </div>
        ) : needsSetup ? (
          <form onSubmit={handleSetup} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-[#0d5728] leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#157a37]" />
              <span>
                Belum ada akun admin terdaftar. Buat username dan password pengelola pertama Anda sekarang (dienkripsi aman dengan scrypt di server).
              </span>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="setup-username" className="block text-xs font-bold text-slate-700 mb-1">
                Username Admin Baru
              </label>
              <input
                id="setup-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: admin_hikmah"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
              />
            </div>

            <div>
              <label htmlFor="setup-password" className="block text-xs font-bold text-slate-700 mb-1">
                Password Baru (minimal 6 karakter)
              </label>
              <input
                id="setup-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
              />
            </div>

            <div>
              <label htmlFor="setup-confirm" className="block text-xs font-bold text-slate-700 mb-1">
                Ulangi Password
              </label>
              <input
                id="setup-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#157a37] hover:bg-[#0d5728] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors"
            >
              <UserCheck className="w-4 h-4" />
              <span>{submitting ? 'Menyimpan...' : 'Aktifkan & Masuk Dashboard'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-username" className="block text-xs font-bold text-slate-700 mb-1">
                Username Admin
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-bold text-slate-700 mb-1">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-2 focus:outline-[#157a37]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#157a37] hover:bg-[#0d5728] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Memverifikasi...' : 'Masuk ke Dashboard CMS'}</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
              <KeyRound className="w-3.5 h-3.5 text-emerald-700" />
              <span>Dilindungi enkripsi scrypt &amp; sesi cookie terverifikasi</span>
            </div>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-center">
          <a
            href={PAGE_ROUTES.beranda}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#157a37] hover:text-[#0d5728]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda Website</span>
          </a>
        </div>
      </div>
    </div>
  );
};
