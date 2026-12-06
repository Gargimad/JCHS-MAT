# JCHS Math Tutoring PWA update

This update adds an installable Progressive Web App layer while preserving the existing Express/EJS, Supabase, and Vercel application.

## What changed

- Added `public/manifest.webmanifest` with app identity, colors, standalone display mode, and icon declarations.
- Added branded PNG app icons in `public/icons/`, derived from the project's existing `public/images/logo.png`.
- Added `public/service-worker.js` and `public/offline.html`.
- Added `public/js/pwa.js` for service-worker registration and install prompts.
- Added `public/css/pwa.css` for the install prompt.
- Added PWA metadata to the active HTML/EJS pages.
- Loaded the existing mobile dashboard navigation script from `views/dashboard.ejs` and made its drawer behavior more robust.
- Added small mobile safe-area and standalone-mode styling.

## Offline and privacy behavior

The service worker caches only static assets (CSS, JavaScript, images, the manifest, and the offline page). It does **not** cache API requests, dashboard HTML, login/session responses, chat messages, or student records. Navigation requests go to the server; if the device is offline, the user sees the offline page.

Login, chat, tutoring requests, scheduling, and session verification still require an internet connection. This update does not add background sync or push notifications.

## Deploy and test

1. Replace the current project files with this updated project, or copy the changed/new files into your existing repository.
2. Install dependencies as usual with `npm install`.
3. Run locally with `npm start`. Service workers require localhost or HTTPS.
4. Open the app in Chrome/Edge and inspect DevTools > Application > Manifest and Service Workers.
5. Deploy to Vercel over HTTPS.
6. On Android/desktop Chrome or Edge, use the browser's Install option. On iPhone/iPad, open the site in Safari, tap Share, then Add to Home Screen.

After deploying a new service-worker version, a browser may briefly retain the previous cached static assets. Reload the site once or close and reopen the installed app if the update does not appear immediately.


See `LIVE-UPDATES-SETUP.md` for foreground live request updates and the security requirements for true background Web Push.
