import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function sohojSevaPrecachePlugin() {
  return {
    name: 'sohoj-seva-precache',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve('dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const urls = ['/'];
      const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else if (entry.name !== 'sw.js') {
            const rel = `/${path.relative(distDir, full).replace(/\\/g, '/')}`;
            urls.push(rel);
          }
        }
      };
      walk(distDir);

      const version = Date.now().toString(36);
      const swSource = fs
        .readFileSync(swPath, 'utf8')
        .replace('__SOHOJ_SEVA_CACHE_VERSION__', version)
        .replace('__SOHOJ_SEVA_PRECACHE_URLS__', JSON.stringify(urls));

      fs.writeFileSync(swPath, swSource, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sohojSevaPrecachePlugin()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-dom/client',
      'react-router-dom',
      'lucide-react',
    ],
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
