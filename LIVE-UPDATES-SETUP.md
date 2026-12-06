# TutorConnect live updates and notification setup

## Included in this update

- The dashboard checks the existing tutoring-request API every 10 seconds while the dashboard is open.
- New requests appear without manually refreshing the page.
- Request status changes are detected and the relevant request list is refreshed.
- Students can choose **Enable phone alerts**. If browser notifications are supported and permission is granted, new request/status alerts can be displayed while the dashboard is running.
- Returning to the app or restoring network connectivity triggers an immediate check.

## Important limitation: this is not background Web Push yet

This release does **not** send push notifications while the app/browser is fully closed. The browser Notification API used here requires the page to be running so it can check for new events. A service worker alone cannot wake itself up to poll the database.

True background push requires all of the following:

1. A trusted sign-in/session mechanism that proves which student owns a push subscription. The current app's dashboard APIs identify users using a profile ID supplied by the browser; that is not sufficient proof of identity for securely registering a subscription.
2. A `push_subscriptions` table with row-level security or server-only access tied to the authenticated profile.
3. VAPID public/private keys (private key stored only in Vercel environment variables).
4. A server-side Web Push sender (for example, the `web-push` package) that sends only to the intended recipient after a verified event.
5. A `push` event handler in the service worker.
6. A user-initiated permission/subscription flow. On iPhone/iPad, the PWA must be added to the Home Screen and opened as an installed web app (iOS/iPadOS 16.4+).

Do not deploy a background push implementation that trusts a client-supplied `profileId`; a student could otherwise register a device for another student's account. Add authentication/authorization before enabling that feature.

## Deploy

1. Upload this project to a preview deployment first.
2. Test a new tutoring request with two test accounts on separate devices.
3. On the tutor device, open the dashboard and tap **Enable phone alerts**.
4. Leave the dashboard open, send a request from the tutee account, and allow up to 10 seconds for the request/alert to appear.
5. Test on iPhone using the installed Home Screen app and Safari notification permission, or on Android using a supported browser.

No new environment variables or database migration are required for the included foreground live-update feature.
