/* eslint-disable no-restricted-globals */
/**
 * Krikbuzz Live Service Worker — "Metro / Tunnel Mode".
 *
 * Strategy:
 *  - App shell: network-first with cached index.html fallback (keeps dev fresh).
 *  - Static same-origin assets: cache-first, then network.
 *  - GET /api/matches* responses: network-first with a bounded Cache Storage
 *    fallback so the latest scorecard and ball replay survive a tunnel.
 *  - Never cache mutations, auth, or Ask endpoints.
 *  - Web Push: render wicket notifications and focus the match centre on tap.
 */
const SHELL_CACHE = 'krikbuzz-shell-v1';
const API_CACHE = 'krikbuzz-api-v1';
const SHELL_ASSETS = ['/index.html', '/manifest.webmanifest', '/icons/icon.svg'];
const MAX_API_ENTRIES = 24;

const CACHEABLE_API = /\/api\/matches\/[^/]+(\/(balls|commentary|leaderboard|chat))?(\?|$)/;
const NEVER_CACHE = /\/api\/(auth|push|matches\/[^/]+\/ask)/;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(asset))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== SHELL_CACHE && key !== API_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function trimApiCache(cache) {
  const keys = await cache.keys();
  // Cache keys are insertion-ordered in most browsers; deleting the oldest
  // keeps the cache bounded during long commutes.
  for (const key of keys.slice(0, Math.max(0, keys.length - MAX_API_ENTRIES))) {
    await cache.delete(key);
  }
}

async function networkFirstApi(request) {
  const cache = await caches.open(API_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
      await trimApiCache(cache);
    }
    return response;
  } catch (error) {
    // Offline: the most recent scorecard / ball replay is still readable.
    const cached = await cache.match(request, { ignoreSearch: false });
    if (cached) return cached;
    // Fall back to the broadest cached snapshot for this match when the exact
    // `since` query was never cached online.
    const url = new URL(request.url);
    const all = await cache.keys();
    const match = all.find(
      (entry) => new URL(entry.url).pathname === url.pathname && new URL(entry.url).searchParams.get('since') === '0',
    );
    if (match) return cache.match(match);
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Socket.IO / native WebSocket upgrades must bypass the SW entirely.
  if (url.pathname.includes('/socket.io') || url.pathname === '/ws') return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => (await caches.match('/index.html')) || (await caches.match('/')) || Response.error()),
    );
    return;
  }

  if (NEVER_CACHE.test(url.pathname)) return;

  if (CACHEABLE_API.test(url.pathname)) {
    event.respondWith(networkFirstApi(request));
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      }),
    );
  }
});

self.addEventListener('push', (event) => {
  if (!event.data) return;
  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { title: 'Krikbuzz Live', body: event.data.text() };
  }
  const title = payload.title || 'Wicket!';
  const options = {
    body: payload.body || 'A wicket just fell in the demo match.',
    icon: payload.icon || '/icons/icon.svg',
    badge: '/icons/icon.svg',
    // Browser-level coalescing: a second push with the same tag replaces the first.
    tag: payload.tag || `krikbuzz-${payload.matchId || 'demo'}-${payload.seq || 'wicket'}`,
    renotify: false,
    data: payload.data || { url: `/match/${payload.matchId || 'demo'}` },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const raw = event.notification.data?.url || '/';
  // Only relative app paths are opened so a notification can never navigate
  // a PWA window to the API origin.
  const target = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((client) => client.url.includes(self.location.origin));
      if (existing) return existing.navigate(target).then(() => existing.focus());
      return self.clients.openWindow(target);
    }),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
