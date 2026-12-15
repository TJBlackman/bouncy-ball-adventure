const key = 'bouncy-adventure-VERSION'
const files = ASSETS
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(key)
      await cache.addAll(files.map((url) => new Request(url, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const old of await caches.keys()) {
        if (old.startsWith('bouncy-adventure-') && old !== key) await caches.delete(old)
      }
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(key)
      return (
        (await cache.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true, ignoreVary: true })) ||
        fetch(req)
      )
    })(),
  )
})
