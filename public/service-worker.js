const CACHE_NAME = "jchs-tutoring-static-v2";
const OFFLINE_URL = "/offline.html";

const APP_SHELL = [
    OFFLINE_URL,
    "/manifest.webmanifest",
    "/css/dashboard.css",
    "/css/auth.css",
    "/css/landing.css",
    "/css/pwa.css",
    "/css/admin.css",
    "/css/tutor-match.css",
    "/style.css",
    "/js/tutor-match.js",
    "/js/dashboard.js",
    "/js/dashboard-mobile.js",
    "/js/dashboard-matches.js",
    "/js/dashboard-chat.js",
    "/js/dashboard-requests.js",
    "/js/dashboard-scheduling.js",
    "/js/dashboard-sessions.js",
    "/js/dashboard-tutors.js",
    "/js/dashboard-utils.js",
    "/js/login.js",
    "/images/logo.png",
    "/images/mathHero.jpg",
    "/icons/icon-192.png",
    "/icons/icon-512.png",
    "/icons/icon-maskable-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key.startsWith("jchs-tutoring-") && key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET") return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    // Never cache API calls, dashboard HTML, login/session responses, or other
    // potentially private/dynamic content.
    if (
        url.pathname.startsWith("/api/") ||
        url.pathname.startsWith("/dashboard") ||
        url.pathname.startsWith("/logout") ||
        url.pathname.startsWith("/verify-session") ||
        url.pathname.startsWith("/admin")
    ) {
        return;
    }

    // Always ask the server for the newest page. Show a neutral offline page
    // only when the network is unavailable.
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request).catch(() => caches.match(OFFLINE_URL))
        );
        return;
    }

    const isScriptOrStyle = /\\.(?:css|js)$/i.test(url.pathname);
    const isOtherStaticAsset = /\\.(?:png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname)
        || url.pathname === "/manifest.webmanifest";

    if (!isScriptOrStyle && !isOtherStaticAsset) return;

    // Scripts and styles use network-first so deployed fixes (including
    // dashboard navigation fixes) are picked up on the next page load.
    if (isScriptOrStyle) {
        event.respondWith(
            fetch(request).then(response => {
                if (response && response.ok && response.type === "basic") {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
                }
                return response;
            }).catch(() => caches.match(request))
        );
        return;
    }

    // Images, icons, and fonts use cache-first for quick repeat visits.
    event.respondWith(
        caches.match(request).then(cached => cached || fetch(request).then(response => {
            if (response && response.ok && response.type === "basic") {
                const copy = response.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
            }
            return response;
        }))
    );
});
