import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const ROOT_DIR = import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url));

const HTML_PAGES = [
  'index.html',
  'tentang-kami.html',
  'kepala-madrasah.html',
  'visi-misi.html',
  'program-belajar.html',
  'ekstrakurikuler.html',
  'prestasi.html',
  'info.html',
  'berita-agenda.html',
  'fasilitas.html',
  'guru-staff.html',
  'galeri.html',
  'ppdb.html',
  'login.html',
  'dashboard.html',
];

export default defineConfig(() => {
  const input: Record<string, string> = {};
  for (const page of HTML_PAGES) {
    const key = page.replace(/\.html$/, '');
    input[key] = path.resolve(ROOT_DIR, page);
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(ROOT_DIR, 'dist');
          const srcAssets = path.resolve(ROOT_DIR, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input,
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(ROOT_DIR, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
