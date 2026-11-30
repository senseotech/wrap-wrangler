const cachePrefix = `wrap-wrangler:${self.registration.scope}:`
const cacheName = cachePrefix + BUILD
const files = new Set(FILES)

self.addEventListener('install', event => {
  // Keep serving the previous build if any part of the new one fails to download.
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })))
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys
      .filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('message', event => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting())
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  // Serve the SPA shell for routes and leave direct requests for other files alone.
  const file = request.mode === 'navigate' && !/\.[^/]+$/.test(url.pathname)
    ? '/index.html'
    : url.pathname
  if (!files.has(file)) return

  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(file) ?? fetch(request)
  ))
})
