import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { servicePaths } from './scripts/seo.js';

// Vite's SPA fallback otherwise displays the home page at unknown URLs.
// Vercel instead serves the static dist/404.html automatically.
function localNotFound() {
  const known = new Set(['/', '/admin', ...servicePaths]);
  function install(server, output) {
    const root = server.config.root;
    const base = resolve(root, output);
    server.middlewares.use((req, res, next) => {
      if (!['GET', 'HEAD'].includes(req.method) || !req.headers.accept?.includes('text/html')) return next();
      let pathname;
      try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
      catch { return next(); }
      const route = pathname.replace(/\/+$/, '') || '/';
      if (known.has(route) || known.has(route.replace(/\/index\.html$/, '') || '/')) return next();
      const file = resolve(base, '.' + pathname);
      if (file.startsWith(base + sep) && existsSync(file) && statSync(file).isFile()) return next();
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(req.method === 'HEAD' ? undefined : readFileSync(resolve(base, '404.html')));
    });
  }
  return {
    name: 'ma4-local-not-found',
    configureServer(server) { install(server, 'public'); },
    configurePreviewServer(server) { install(server, server.config.build.outDir); },
  };
}
export default defineConfig({ plugins: [react(), localNotFound()], server: { port: 5173 } });
