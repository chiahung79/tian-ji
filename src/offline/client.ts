import { reactive } from 'vue'

export const offline = reactive({
  /** 'failed': the copy is known to be incomplete. 'unknown': nobody could tell. */
  status: 'preparing' as 'preparing' | 'ready' | 'failed' | 'unknown',
  /** A newer version is completely installed and waits for the player. */
  updateReady: false,
  /** Why the last request to switch changed nothing. */
  blocked: null as 'OTHER_TABS' | 'NO_ANSWER' | null,
})

/** How long a worker may stay silent before the player is told; it can still answer later. */
const PATIENCE = 4000
/** How often a copy that is not ready is looked at again, which also repairs its gaps. */
const RECHECK = 10_000

let switching = false
let silence: ReturnType<typeof setTimeout> | undefined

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
  if (!controller) return
  // One clock for all checks, so an unanswered earlier one cannot take back a later answer.
  clearTimeout(silence)
  silence = setTimeout(() => (offline.status = 'unknown'), PATIENCE)
  const complete = await ask(controller, 'STATUS')
  clearTimeout(silence)
  offline.status = complete ? 'ready' : 'failed'
}

export async function startOffline() {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) {
    offline.status = 'unknown'
    return
  }
  const workers = navigator.serviceWorker
  workers.addEventListener('controllerchange', () => {
    // Reload only after the player pressed the switch button.
    if (switching) return location.reload()
    offline.updateReady = false
    void check()
  })
  // The browser's "online" event comes early, late or never, so it cannot be what the repair waits for.
  setInterval(() => {
    if (navigator.onLine && offline.status !== 'ready') void check()
  }, RECHECK)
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
    // An install can be over before anyone listens to it.
    if (registration.waiting && registration.active) offline.updateReady = true
    if (!registration.installing && !registration.waiting && !registration.active) offline.status = 'failed'
  } catch {
    if (!workers.controller) offline.status = 'unknown'
  }
  await check()
}

export async function switchVersion() {
  const waiting = (await navigator.serviceWorker.getRegistration())?.waiting
  if (!waiting) return
  switching = true
  offline.blocked = null
  const noAnswer = new Promise((resolve) => setTimeout(resolve, PATIENCE, 'NO_ANSWER'))
  const answer = await Promise.race([ask(waiting, 'SWITCH'), noAnswer])
  if (answer !== 'OTHER_TABS' && answer !== 'NO_ANSWER') return
  switching = false
  offline.blocked = answer
}
