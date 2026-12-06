# TutorConnect PWA improvements

## Included in this update

1. **Hamburger navigation fix**
   - `dashboard.js` no longer registers a second click handler for the mobile drawer.
   - `dashboard-mobile.js` is the single owner of opening/closing the drawer.
   - This prevents the two handlers from toggling the menu open and closed during the same click.

2. **QR verification close controls**
   - The verification QR page now has a visible top-right X and a Close button below the QR.
   - Both close the tab that was opened by the app.

3. **Fresher deployed assets**
   - The service-worker cache version is bumped.
   - JavaScript and CSS now use network-first caching, so deployed fixes are picked up on the next page load while cached files remain an offline fallback.
   - Private pages and `/api/` responses remain excluded from caching.

## Live updates and notifications: what is not enabled yet

This ZIP does **not** claim to have cross-user realtime notifications or background push notifications enabled. The existing app uses a server-side Supabase service-role client. The included database migrations create `conversations` and `messages`, but do not create a user notification table or client-safe Realtime access policies.

A safe production implementation should be completed in two layers:

### In-app live updates

- Add a `notifications` table with a recipient `user_id`, event type, safe display text, related record ID, `read_at`, and `created_at`.
- Add indexes on `(user_id, created_at)` and `(user_id, read_at)`.
- Enable RLS and add policies that allow each signed-in user to read/update only their own notifications. Do not expose the service-role key to browser code.
- Enable the relevant tables in Supabase Realtime.
- Use the public/anon key only with correctly scoped RLS policies, or relay authorized events through the application server.
- Create notifications server-side when requests are submitted/accepted/declined, messages arrive, sessions are proposed/changed, or verification changes.
- Subscribe to the current user's notification rows and refresh the relevant dashboard panel. Chat can subscribe only to the active conversation after participant authorization.

### Push notifications when the app is closed

- Add a server-side Web Push sender and VAPID public/private keys as Vercel environment variables.
- Store push subscriptions per user/device in a table protected by server-side authorization.
- Ask students for notification permission only after explaining what notifications they will receive.
- Send push notifications from server-side action handlers; never put the VAPID private key or Supabase service-role key in frontend JavaScript.

Push support varies by browser and platform. In-app live updates work while the app is open; push is the separate capability for alerts while it is closed.

## Deploying this update

1. Replace the files in your project with this ZIP's project contents, or commit the changed files into your integration branch.
2. Deploy to a Vercel preview first.
3. Test the hamburger at a phone-sized viewport, test opening and closing the QR page, and verify normal session flows.
4. If an installed PWA still shows an old version, fully close and reopen it once; the updated service worker will take over and refresh static assets.
