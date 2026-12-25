import { reactive } from 'vue'

export const offline = reactive({
  status: 'preparing' as 'preparing' | 'ready' | 'failed' | 'unsupported',
  /** A newer version is completely installed and waits for the player. */
  updateReady: false,
  otherTabs: false,
})

let switching = false

function ask(worker: ServiceWorker, question: 'STATUS' | 'SWITCH'): Promise<unknown> {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel()
    port1.onmessage = (event) => resolve(event.data)
    worker.postMessage(question, [port2])
  })
}

/** Ready means the files are complete and this very page is served by the worker. */
async function check() {
  const { controller } = navigator.serviceWorker
  if (controller) offline.status = (await ask(controller, 'STATUS')) ? 'ready' : 'failed'
}

export async function startOffline() {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) {
    offline.status = 'unsupported'
    return
  }
  const workers = navigator.serviceWorker
  workers.addEventListener('controllerchange', () => {
    // Reload only after the player pressed the switch button.
    if (switching) location.reload()
    else void check()
  })
  try {
    const registration = await workers.register('./sw.js')
    const follow = () => {
      const worker = registration.installing
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && registration.active) offline.updateReady = true
        if (worker.state === 'redundant' && !registration.active) offline.status = 'failed'
      })
    }
    registration.addEventListener('updatefound', follow)
    follow()
    if (registration.waiting && registration.active) offline.updateReady = true
    await check()
  } catch {
    offline.status = 'failed'
  }
}

export async function switchVersion() {
  const waiting = (await navigator.serviceWorker.getRegistration())?.waiting
  if (!waiting) return
  switching = true
  offline.otherTabs = (await ask(waiting, 'SWITCH')) === 'OTHER_TABS'
  if (offline.otherTabs) switching = false
}
