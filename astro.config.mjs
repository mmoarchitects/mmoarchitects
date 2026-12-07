import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ─────────────────────────────────────────────────────────────────────────────
// Project photos live in  content/projects/<id>/  (next to content/projects.json),
// not in public/. This integration publishes them at the same URL as before —
// /assets/projects/<id>/<file> — so no page code depends on where they sit:
//   · `astro dev`   → served straight from content/projects/
//   · `astro build` → copied into dist/assets/projects/
// Videos (.mp4/.mov) and notes (.md) in a project folder are never published.
// ─────────────────────────────────────────────────────────────────────────────
const MEDIA_DIR = fileURLToPath(new URL('./content/projects/', import.meta.url));
const MEDIA_URL = '/assets/projects/';
const NOT_PUBLISHED = /\.(mp4|mov|md|dwg)$|(^|[\\/])(\.DS_Store|Thumbs\.db)$/i;
const MIME = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif',
};

function projectMedia() {
  return {
    name: 'mmo-project-media',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use((req, res, next) => {
          if (!req.url || !req.url.startsWith(MEDIA_URL)) return next();
          let rel;
          try { rel = decodeURIComponent(req.url.slice(MEDIA_URL.length).split('?')[0]); } catch { return next(); }
          // file names may be stored NFC or NFD (macOS); try both
          const file = [rel.normalize('NFC'), rel.normalize('NFD')]
            .map(r => path.join(MEDIA_DIR, r))
            .find(f => f.startsWith(MEDIA_DIR) && !NOT_PUBLISHED.test(f) && fs.existsSync(f) && fs.statSync(f).isFile());
          if (!file) return next();
          res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
          fs.createReadStream(file).pipe(res);
        });
      },
      'astro:build:done': ({ dir }) => {
        const out = path.join(fileURLToPath(dir), 'assets', 'projects');
        fs.cpSync(MEDIA_DIR, out, { recursive: true, filter: src => !NOT_PUBLISHED.test(src) });
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  // Canonical origin — used for absolute URLs in <link rel="canonical">, OG tags, sitemap.
  site: 'https://mmoarchitects.com',
  integrations: [projectMedia()],
  // Astro generates static site in 'dist' directory by default.
  // This is natively supported by Vercel out of the box.
  build: {
    // Inline every page's CSS into its <head> instead of emitting render-blocking
    // <link> files. Each page's CSS is small (~10KB) and this removes the extra
    // round-trips that let content paint briefly unstyled.
    inlineStylesheets: 'always',
  },
});
