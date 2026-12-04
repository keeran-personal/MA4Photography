# MA4 Photography — Vercel static website

## Deploy (no environment variables)
1. Extract the ZIP and push its contents to your GitHub repository. The repository root must contain `package.json`, `vercel.json`, `src/` and `public/`. Replace the old project files, including removing the old `server/`, `data/` and `uploads/` folders.
2. Import the repository into Vercel, or redeploy your existing project with this commit. Framework: Vite. Root directory: repository root (`./`). Build and install commands and output directory are provided by `vercel.json`.
3. Leave Environment Variables empty and click Deploy. If an existing project has an old Node/Express framework setting or custom Root Directory, change it to Vite and the correct folder.
4. Visit `https://ma4photography.vercel.app/` and `https://ma4photography.vercel.app/admin` (assuming this domain is assigned to your Vercel project).

## Admin panel
Default passkey: `ma4admin` (same as the original source). Open the dashboard and use Change passkey if desired. The passkey is a local UI lock, not secure authentication; anyone who controls their own browser can bypass or reset it. Never store confidential files or personal information in this panel.

The five galleries are initially empty. Images up to 20 MB and videos up to 300 MB per file (limits use 1024 × 1024 bytes per MB) can be added or deleted in the category pages. Media is stored as binary files in IndexedDB; the changed passkey remains in localStorage and login uses sessionStorage. Existing gallery records in localStorage are migrated automatically on first use. Changes persist after refresh and are visible to tabs of the same browser profile and origin. Visitors on different devices, browsers, browser profiles or domains do not see these changes. Clearing site data removes the local gallery and changed passkey. Actual storage capacity depends on browser quota, available disk space and browser settings; files can be rejected if storage is full. To publish gallery changes to all visitors, add files to the source and redeploy, or use a shared backend/storage solution.

Admin video thumbnails show a paused frame from each uploaded clip (including previously saved videos), both in the dashboard and in the video category. The original video is not modified. Preview availability depends on the browser supporting the video codec.

## Local development
Requires Node.js 20.19+ (22.12+ recommended).

```sh
npm ci
npm run dev
```

Open `http://localhost:5173` or `http://localhost:5173/admin`. To check a production build: `npm run build`, then `npm run preview`.

## Notes
- No backend, server database, API endpoint, environment variable or external storage service is required. The WhatsApp booking link still uses WhatsApp and Google Fonts may use the network.
- Original fixed service images, logo, background video, packages, styles and cookie consent are retained.
- Static SEO pages, robots.txt and sitemap.xml are generated during the build. If you change the domain, edit `siteOrigin` in `scripts/seo.js`.
- Local storage logic test: `node --test tests/local-storage.test.js`.

## Custom animated 404 page
The standalone `public/404.html` uses the original black-and-gold brand palette, a rotating camera lens and viewfinder animation. It works without JavaScript and respects reduced-motion settings. Vite copies it to `dist/404.html`; Vercel serves it with HTTP 404 for unmatched website routes. Local Vite development and preview use the same page for missing HTML routes. Test by opening `/page-not-found-test` after deployment. Home, services and admin URLs are unchanged.
