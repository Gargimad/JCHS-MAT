# TutorConnect dashboard refresh

## Included
- Replaced the dashboard photo background with a warm, solid neutral background.
- Restyled dashboard cards with softer pastel colors, rounded corners, and lighter borders.
- Hid the instructional step panels from the dashboard home view to reduce clutter.
- Dashboard request previews now show only pending requests. Accepted and declined requests remain available in the full Requests tab.
- Added optional app-icon badge updates through the Badging API, using the count of pending tutoring requests.

## App icon badge behavior
The badge updates when the dashboard's live request checker runs. It requires browser/OS support and usually an installed PWA. It is not guaranteed on every browser/device. This implementation does not send a background push message while the app is fully closed.

## Background push notifications
True push notifications while TutorConnect is closed still require a secure, authenticated account-to-subscription design, a server-side Web Push sender, VAPID keys in Vercel environment variables, and a push subscription table with appropriate access controls. Do not expose the VAPID private key in client-side JavaScript. The existing Student ID/browser profile ID flow should be strengthened before associating subscriptions with student accounts.
