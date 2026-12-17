import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CMS_DATA } from '../data/defaultCmsData';
import { CmsData } from '../types/cms';
import { resolveSiteLogo } from '../utils/cmsLogic';

export function applyFaviconToDocument(faviconUrl: string): void {
  if (typeof document === 'undefined' || !faviconUrl) return;
  const links = document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');
  if (links.length === 0) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = faviconUrl;
    document.head.appendChild(link);
  } else {
    links.forEach((el) => {
      el.href = faviconUrl;
    });
  }
}

export function useCmsData() {
  const [cms, setCms] = useState<CmsData>(DEFAULT_CMS_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [mode, setMode] = useState<string>('preview');
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/cms', { cache: 'no-store' });
      const json = (await res.json()) as {
        ok: boolean;
        data?: CmsData;
        mode?: string;
        warning?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || 'Gagal memuat data madrasah.');
      }
      setCms(json.data);
      setMode(json.mode || 'preview');
      setWarning(json.warning || null);
      const { faviconUrl } = resolveSiteLogo(json.data.siteConfig);
      applyFaviconToDocument(faviconUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const saveCmsData = useCallback(async (nextData: CmsData): Promise<{ ok: boolean; error?: string; data?: CmsData }> => {
    try {
      const res = await fetch('/api/admin/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({ data: nextData }),
      });
      const json = (await res.json()) as { ok: boolean; data?: CmsData; error?: string };
      if (!res.ok || !json.ok) {
        return { ok: false, error: json.error || 'Gagal menyimpan perubahan.' };
      }
      if (json.data) {
        setCms(json.data);
        const { faviconUrl } = resolveSiteLogo(json.data.siteConfig);
        applyFaviconToDocument(faviconUrl);
      }
      return { ok: true, data: json.data };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Kesalahan jaringan saat menyimpan.',
      };
    }
  }, []);

  return {
    cms,
    setCms,
    loading,
    mode,
    warning,
    error,
    refresh,
    saveCmsData,
  };
}
