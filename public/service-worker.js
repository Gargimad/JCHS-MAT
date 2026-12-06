const CACHE_NAME = "jchs-tutoring-static-v4";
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
    "/js/dashboard-live.js",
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

    // Navigations always go to the server. If offline, show a neutral offline
    // page rather than a cached page that might contain stale account data.
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request).catch(() => caches.match(OFFLINE_URL))
        );
        return;
    }

    // Cache-first only for same-origin static assets.
    const isStaticAsset = /\.(?:css|js|png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname)
        || url.pathname === "/manifest.webmanifest";

    if (!isStaticAsset) return;

    event.respondWith(
        caches.match(request).then(cached => {
            const networkUpdate = fetch(request).then(response => {
                if (response && response.ok && response.type === "basic") {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
                }
                return response;
            }).catch(error => {
                if (cached) return cached;
                throw error;
            });

            return cached || networkUpdate;
        })
    );
});


// Open the relevant dashboard when a user taps an in-app browser notification.
self.addEventListener("notificationclick", event => {
    event.notification.close();
    const targetUrl = event.notification.data && event.notification.data.url
        ? event.notification.data.url
        : "/";
    event.waitUntil(
        clients.matchAll({ type: "window", includeUncontrolled: true }).then(windowClients => {
            for (const client of windowClients) {
                if ("focus" in client) {
                    client.navigate(targetUrl);
                    return client.focus();
                }
            }
            return clients.openWindow(targetUrl);
        })
    );
});
