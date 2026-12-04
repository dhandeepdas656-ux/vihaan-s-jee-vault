# Vihaan's JEE Vault

An Android-first, installable Progressive Web App (PWA) for organising JEE study material and practising topic-wise questions. The project is hosted from GitHub Pages and can be installed from Chrome on Android. It is a PWA, not a native APK.

## What is included

- Five subject libraries: Physics, Physical Chemistry, Organic Chemistry, Inorganic Chemistry and Mathematics.
- Create, rename and delete chapters; upload PDF, JPG, PNG and WebP study files.
- Search and favourite chapters/files; track chapter status and progress.
- In-app PDF.js reader with page navigation, zoom, saved last-read page and page bookmarks.
- Local IndexedDB storage using Dexie.
- ZIP export/import for personal backups.
- Dark and light themes.
- Offline app-shell caching after the app has been opened successfully online.
- Physics topic-wise practice bank with 528 original practice questions across 52 mapped subtopics; each mapped subtopic has at least 10 questions.
- Four-option MCQs, worked solutions, exam tips, difficulty labels, answer feedback and locally saved practice progress.
- 2024–2026 Physics chapter-frequency guide with links to the underlying analysis sources.


## Daily Wisdom

- A dedicated vertical, one-card-at-a-time lesson feed with touch swipe plus Previous/Next controls.
- 10 short lessons per calendar day, across future planning, psychology, money literacy, communication, careers, technology, science/general knowledge, decision-making, digital safety and learning habits.
- 30-day preloaded rotation: 30 daily themes combined with 10 learning lenses (300 daily lesson cards total). The rotation advances automatically from the device date; no daily command or network connection is required.
- Save lessons and mark them learned; this progress is stored locally in the browser.

- Includes a dedicated **Discover Neuroscience** lesson each day, rotating through 30 introductory brain-and-nervous-system facts (neurons, memory, attention, sleep, neuroplasticity and more). These are educational introductions, not medical or diagnostic advice.
- The preloaded lesson set repeats after 30 days. It does not fetch or generate new live content each day.

## Run locally

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev
```

Vite prints the local development URL. To expose it in a browser-based workspace, use:

```bash
npm run dev -- --host 0.0.0.0
```

## Build and verify

```bash
npm run build
npm run test:short-notes
npm run test:physics-bank
```

The Physics-bank test checks that:
- At least 520 question records are inside the actual rendered question array.
- Question IDs are unique.
- Every mapped chapter/topic pair has at least 10 questions.
- Every question has four options, a valid answer index, a prompt, a worked solution and a learning tip.
- Trend metadata is kept separate from practice questions.

GitHub Actions runs the production build, tests and Cloudflare Worker type-check on pushes and pull requests to the configured branches.

## Install on Android

1. Open the deployed HTTPS site in Chrome on Android.
2. Open Chrome's menu.
3. Choose **Install app** or **Add to Home screen** (the wording can vary by Chrome version).
4. Launch JEE Vault from the home screen.

The site is served from the repository's GitHub Pages project path, so the configured Vite base path must remain aligned with the repository name.

## Important data and backup notes

- Your chapters, uploaded files, bookmarks and practice progress are stored locally in the browser on that device.
- The app does not currently sync your library to a cloud account or upload your study PDFs to a server.
- Clearing site data, uninstalling the PWA or switching browsers/devices can remove locally stored material.
- Export a ZIP backup regularly and keep a copy outside the app.
- Large ZIP backups can temporarily use extra memory. Very large or malformed PDFs may be difficult for memory-limited phones to render.

## Honest limitations

- The project is an installable PWA, not a signed Android APK or Play Store release.
- The question bank currently contains the Physics practice set; it does not yet provide an equivalent 10-per-subtopic question bank for Chemistry and Mathematics.
- Practice questions are original study questions, not official PYQs or guaranteed predictions. Use official shift-wise papers for final exam practice.
- Historical frequency is a revision guide, not a forecast. Chapter labels can differ between source analyses and the app's combined chapter groups.
- Offline launch depends on having opened the app online first so the app shell and visited assets can be cached.

- **Anime Wisdom** is included inside Daily Wisdom: a vertical reel of 30 original anime-inspired quote cards, with daily scene variation and locally saved favourites. Quotes are original, not copied anime dialogue.
