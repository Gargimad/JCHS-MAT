/*
 * TutorConnect live dashboard updates.
 * This version polls the existing server endpoints while the dashboard is open.
 * It does not expose Supabase credentials in the browser.
 */
(() => {
    const POLL_INTERVAL_MS = 10000;
    let timer = null;
    let busy = false;
    let initialized = false;
    let knownItems = new Map();
    let registrationPromise = null;

    function getNotificationRegistration() {
        if (!('serviceWorker' in navigator)) return Promise.resolve(null);
        if (!registrationPromise) {
            registrationPromise = navigator.serviceWorker.ready.catch(() => null);
        }
        return registrationPromise;
    }

    function showToast(message) {
        let toast = document.getElementById('live-update-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'live-update-toast';
            toast.className = 'live-update-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('visible');
        window.clearTimeout(showToast.timer);
        showToast.timer = window.setTimeout(() => toast.classList.remove('visible'), 4500);
    }

    async function notifyUser(title, body, tag) {
        showToast(`${title}: ${body}`);
        if (!('Notification' in window) || Notification.permission !== 'granted') return;
        const registration = await getNotificationRegistration();
        try {
            if (registration && registration.showNotification) {
                await registration.showNotification(title, {
                    body,
                    icon: '/icons/icon-192.png',
                    badge: '/icons/icon-192.png',
                    tag,
                    data: { url: '/dashboard?id=' + encodeURIComponent(CURRENT_USER_ID) }
                });
            } else if (document.hidden) {
                new Notification(title, { body, tag, icon: '/icons/icon-192.png' });
            }
        } catch (error) {
            console.warn('Could not display browser notification:', error);
        }
    }

    function addNotificationControl() {
        const header = document.querySelector('.dashboard-header');
        if (!header || document.getElementById('enable-live-alerts')) return;
        const button = document.createElement('button');
        button.id = 'enable-live-alerts';
        button.type = 'button';
        button.className = 'live-alerts-button';
        button.textContent = 'Enable phone alerts';
        button.setAttribute('aria-label', 'Enable TutorConnect notifications');
        button.addEventListener('click', async () => {
            if (!('Notification' in window)) {
                showToast('This browser does not support notifications.');
                return;
            }
            if (!window.isSecureContext) {
                showToast('Notifications require a secure HTTPS connection.');
                return;
            }
            try {
                const permission = await Notification.requestPermission();
                if (permission === 'granted') {
                    button.textContent = 'Alerts enabled';
                    button.disabled = true;
                    await notifyUser('TutorConnect alerts enabled', 'You will see alerts while the dashboard is open.', 'tutorconnect-enabled');
                } else {
                    showToast('Notifications were not enabled. You can change this in browser settings.');
                }
            } catch (error) {
                console.error('Notification permission error:', error);
                showToast('Unable to enable notifications in this browser.');
            }
        });
        header.appendChild(button);
        if ('Notification' in window && Notification.permission === 'granted') {
            button.textContent = 'Alerts enabled';
            button.disabled = true;
        }
    }

    async function fetchRequests() {
        const role = CURRENT_USER_ROLE;
        const response = await fetch(
            `/api/tutoring-requests?userId=${encodeURIComponent(CURRENT_USER_ID)}&role=${encodeURIComponent(role)}`,
            { headers: { 'Accept': 'application/json' }, cache: 'no-store' }
        );
        const items = await response.json();
        if (!response.ok) throw new Error(items.error || 'Unable to check for updates.');
        return Array.isArray(items) ? items : [];
    }

    function detectChanges(items) {
        const next = new Map();
        const fresh = [];
        const changed = [];
        for (const item of items) {
            const id = String(item.id);
            const state = String(item.status || '');
            next.set(id, state);
            if (initialized && !knownItems.has(id)) fresh.push(item);
            else if (initialized && knownItems.has(id) && knownItems.get(id) !== state) {
                changed.push({ item, previous: knownItems.get(id) });
            }
        }
        knownItems = next;
        const wasInitialized = initialized;
        initialized = true;
        return wasInitialized ? { fresh, changed } : { fresh: [], changed: [] };
    }

    async function refreshVisibleSections() {
        if (CURRENT_USER_ROLE === 'tutor' && typeof loadTutorRequests === 'function') {
            await loadTutorRequests();
        } else if (CURRENT_USER_ROLE === 'tutee' && typeof loadTuteeRequests === 'function') {
            await loadTuteeRequests();
        }
        const requestsTab = document.getElementById('requestsPage');
        if (requestsTab && requestsTab.offsetParent !== null && typeof loadRequestsPage === 'function') {
            await loadRequestsPage();
        }
    }

    async function updateAppIconBadge(items) {
        if (!("setAppBadge" in navigator) || !("clearAppBadge" in navigator)) return;
        const pendingCount = (items || []).filter(item =>
            String(item.status || "pending").toLowerCase() === "pending"
        ).length;
        try {
            if (pendingCount > 0) {
                await navigator.setAppBadge(pendingCount);
            } else {
                await navigator.clearAppBadge();
            }
        } catch (error) {
            // Badge support is optional and varies by browser/installation mode.
            console.debug("App icon badge is unavailable:", error);
        }
    }

    async function checkForUpdates() {
        if (busy || !navigator.onLine) return;
        busy = true;
        try {
            const items = await fetchRequests();
            await updateAppIconBadge(items);
            const changes = detectChanges(items);
            if (changes.fresh.length || changes.changed.length) {
                await refreshVisibleSections();
            }
            if (CURRENT_USER_ROLE === 'tutor') {
                for (const request of changes.fresh) {
                    if (request.status === 'pending') {
                        await notifyUser(
                            'New tutoring request',
                            'A student sent you a tutoring request.',
                            `request-${request.id}`
                        );
                    }
                }
            } else {
                for (const change of changes.changed) {
                    await notifyUser(
                        'Tutoring request updated',
                        `Your request status is now ${change.item.status}.`,
                        `request-status-${change.item.id}`
                    );
                }
            }
        } catch (error) {
            // Network failures are expected on mobile connections; retry next cycle.
            console.debug('Live update check deferred:', error.message);
        } finally {
            busy = false;
        }
    }

    function start() {
        if (!CURRENT_USER_ID || !CURRENT_USER_ROLE) return;
        addNotificationControl();
        checkForUpdates(); // Establish baseline; do not alert for old requests.
        timer = window.setInterval(checkForUpdates, POLL_INTERVAL_MS);
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) checkForUpdates();
        });
        window.addEventListener('online', checkForUpdates);
        window.addEventListener('beforeunload', () => {
            if (timer) window.clearInterval(timer);
        });
    }

    document.addEventListener('DOMContentLoaded', start, { once: true });
})();
