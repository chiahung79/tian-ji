// The build replaces both placeholders; see offlineShell() in vite.config.ts.
const VERSION = '__VERSION__'
/** Path relative to this script -> subresource integrity hash. */
const FILES = __FILES__

const PREFIX = 'duchuan-shell-'
const CACHE = PREFIX + VERSION

async function store(paths) {
  const cache = await caches.open(CACHE)
  await cache.addAll(paths.map((path) => new Request(path, { integrity: FILES[path], cache: 'reload' })))
}

/** All or nothing: one missing or altered file rejects the install and the old version stays. */
async function prepare() {
  try {
    await store(Object.keys(FILES))
  } catch (error) {
    await caches.delete(CACHE)
    throw error
  }
}

const cached = (key) => caches.match(key, { cacheName: CACHE, ignoreVary: true })

async function isComplete() {
  const paths = Object.keys(FILES)
  const hits = await Promise.all(paths.map(cached))
  const lost = paths.filter((_, i) => !hits[i])
  if (!lost.length) return true
  // The browser may have evicted files. Fetch only those: a failed repair must not cost the files that are left.
  return store(lost).then(
    () => true,
    () => false,
  )
}

/** Other tabs may still run the old version, so the switch waits until this is the only one. */
async function switchOver() {
  const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  if (tabs.filter((tab) => tab.url.startsWith(self.registration.scope)).length > 1) return 'OTHER_TABS'
  void self.skipWaiting()
  return 'OK'
}

self.addEventListener('install', (event) => event.waitUntil(prepare()))

self.addEventListener('activate', (event) => {
  const tidy = async () => {
    const stale = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE)
    await Promise.all(stale.map((name) => caches.delete(name)))
    await self.clients.claim()
  }
  event.waitUntil(tidy())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  const path = new URL(request.url).pathname.slice(new URL(self.registration.scope).pathname.length)
  const key = path === '' || path === 'index.html' ? './' : path
  if (key in FILES) event.respondWith(cached(key).then((hit) => hit ?? fetch(request)))
})

// Keep this protocol stable: during an update or a rollback, page and worker come from different versions.
self.addEventListener('message', (event) => {
  const answer = { STATUS: isComplete, SWITCH: switchOver }[event.data]
  if (answer) event.waitUntil(answer().then((reply) => event.ports[0]?.postMessage(reply)))
})
