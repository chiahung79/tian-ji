// The build replaces both placeholders; see offlineShell() in vite.config.ts.
const VERSION = '0.5.0-rc.1-a1fd40896c96'
/** Path relative to this script -> subresource integrity hash. */
const FILES = {
  "./": "sha256-TQ69ntDk7lb2UBxhoJXlJRmuKmEsvVnfcPQA8k7fuBc=",
  "assets/icon-GbH6DxvT.svg": "sha256-65h0y1FStInSTL9HzrAgNioJtCJNvVP/yEWylrOM29g=",
  "assets/index-BaUt97uj.css": "sha256-qQjBlMoMY33eyESDhH1SHsEYZe+bl/fjKQZUV/yrX0E=",
  "assets/index-CPtuniHs.js": "sha256-xudtXhy3R5RIszy6W77QtfpWyY49xbmC/+xp6sjASkM="
}

const PREFIX = 'duchuan-shell-'
const CACHE = PREFIX + VERSION

/** All or nothing: one missing or altered file rejects the install and the old version stays. */
async function prepare() {
  const cache = await caches.open(CACHE)
  try {
    const requests = Object.entries(FILES).map(([path, integrity]) => new Request(path, { integrity, cache: 'reload' }))
    await cache.addAll(requests)
  } catch (error) {
    await caches.delete(CACHE)
    throw error
  }
}

const cached = (key) => caches.match(key, { cacheName: CACHE, ignoreVary: true })

async function isComplete() {
  const hits = await Promise.all(Object.keys(FILES).map(cached))
  if (hits.every(Boolean)) return true
  // The browser may have evicted files; repair them while the network still has this version.
  return prepare().then(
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
