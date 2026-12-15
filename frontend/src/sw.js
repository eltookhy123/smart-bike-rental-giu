import { clientsClaim } from 'workbox-core'
import {
  precacheAndRoute,
  createHandlerBoundToURL,
  matchPrecache,
  cleanupOutdatedCaches,
} from 'workbox-precaching'
import { registerRoute, NavigationRoute, setCatchHandler } from 'workbox-routing'
import { NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'

// Activate new versions straight away.
self.skipWaiting()
clientsClaim()
cleanupOutdatedCaches()

// Save the app files (HTML, JS, CSS, icons, offline.html) when the app is installed.
precacheAndRoute(self.__WB_MANIFEST)

// Page loads show the saved app, so offline reloads still work. API paths are skipped.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), {
    denylist: [/^\/api\//],
  }),
)

// Shared data (same for every user): try the network, fall back to the saved copy after 5 seconds.
registerRoute(
  ({ url, request }) =>
    request.method === 'GET' && /^\/api\/(?:stations|bikes)$/.test(url.pathname),
  new NetworkFirst({ cacheName: 'api-data', networkTimeoutSeconds: 5 }),
)

// Personal data: same strategy, but in its own cache so it can be wiped on logout. Expires after 24 hours.
registerRoute(
  ({ url, request }) =>
    request.method === 'GET' &&
    /^\/api\/(?:users\/me|rentals\/history)$/.test(url.pathname),
  new NetworkFirst({
    cacheName: 'user-data',
    networkTimeoutSeconds: 5,
    plugins: [new ExpirationPlugin({ maxAgeSeconds: 24 * 60 * 60 })],
  }),
)

// Map tiles from a.tile, b.tile and c.tile: show the saved tile, refresh in the background.
registerRoute(
  ({ url, request }) =>
    request.method === 'GET' && url.hostname.endsWith('tile.openstreetmap.org'),
  new StaleWhileRevalidate({ cacheName: 'map-tiles' }),
)

// If a page cannot load at all, show offline.html. Everything else just fails normally.
setCatchHandler(async ({ request }) => {
  if (request.destination === 'document') {
    return (await matchPrecache('/offline.html')) || Response.error()
  }
  return Response.error()
})