# Vihaan's JEE Vault — Android-first, offline revision library

This is a Progressive Web App (PWA), designed to install on Android from Chrome. It is not yet a native APK and does not need Replit Premium.

## Included
- Physics, Physical Chemistry, Organic Chemistry, Inorganic Chemistry and Mathematics.
- Create, rename and delete chapters.
- Upload multiple PDF, JPG, PNG and WebP files into each chapter.
- Open PDFs in an in-app PDF.js reader with page navigation, zoom, saved last page and page bookmarks; open images in the app.
- Search chapters, mark chapters/files as favourites, track chapter status.
- Dark and light themes.
- Local IndexedDB storage using Dexie.
- ZIP export and import backup.
- Service worker caches the app shell for offline relaunch after first successful load.

## Run on a browser-based development workspace
1. Upload this ZIP to a free Node.js workspace that supports Vite (or use a computer).
2. Open the terminal and run `npm install`.
3. Run `npm run dev -- --host 0.0.0.0`.
4. Open the preview link.
5. For installation on Android, deploy the built `dist` folder to an HTTPS static host.
6. Open the HTTPS site in Chrome on Android → menu ⋮ → Install app / Add to Home screen.

## Build
- `npm install`
- `npm run build`
- Output is in `dist/`.

## Local data and backup warning
Chapter data and uploaded files are stored in this browser's IndexedDB on this device. No cloud account or server upload is configured. Clearing browser/site data, uninstalling the PWA, or switching browsers can remove local data. Export a ZIP backup regularly and store a copy outside the app.

## Honest limitations of this starter
- PDF reading currently uses Android/Chrome's built-in PDF viewer. A custom PDF.js reader with page-level bookmarks, text search and last-page resume is a future enhancement.
- The app shell is cached for offline launch after first successful load. For fully offline installation, the app must first be opened online and its assets cached.
- A native Play Store APK requires a separate Android packaging/signing process (for example Capacitor + Android build tools). This project is an installable PWA, not an APK.
- Large file backup creation can temporarily use extra memory. Test with your actual PDFs and keep external backups.


## Additional PDF support
- PDF.js renders PDF pages inside the app.
- Last-opened page is saved locally per PDF.
- Page bookmarks are stored locally.
- Page zoom controls are included.
- Very large or malformed PDFs may still fail on memory-limited phones; if that happens, try a smaller/compressed PDF and keep the original backup.


## Free-use promise / cost notes
- This source code uses no paid API keys, subscriptions, or paid backend.
- IndexedDB stores user materials locally in the installed browser/PWA.
- Development can be done with free-tier tools; free tiers and limits can change, so check current limits before deploying.
- GitHub Pages can host a static Vite build at no charge for a public repository, but it needs a GitHub Pages workflow and correct Vite base path for a project subpath. Do not assume Replit is required.
- Installing from Chrome's "Add to Home screen" is free. Publishing on Google Play is optional and may require a developer registration fee.
- Do not promise data will never be lost: export ZIP backups regularly.
