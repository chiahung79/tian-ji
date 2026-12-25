import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, type Locator, type Page } from '@playwright/test'

export const slot = (page: Page, name: '第一卷' | '第二卷') => page.getByRole('region', { name, exact: true })
export const caseHeading = (page: Page) => page.getByRole('heading', { level: 2, name: /^第 0\d 案/ })
export const score = (page: Page) => page.getByRole('list', { name: '河勢' })
export const marks = (page: Page) => page.getByRole('list', { name: '河圖痕跡' })
export const chronicle = (page: Page) => page.getByRole('list', { name: '六案年表' })
export const map = (page: Page) => page.getByRole('region', { name: '河圖', exact: true })

export const seals = (page: Page) => map(page).getByRole('button', { name: /^0\d[AB]/ })

export async function start(page: Page, name: '第一卷' | '第二卷' = '第一卷') {
  await page.goto('./')
  await slot(page, name).getByRole('button', { name: '開始新卷' }).click()
}

export const option = (page: Page, choice: string) =>
  page.getByRole('button', { name: choice === 'A' ? /^甲/ : /^乙/ })

/** Confirms each choice in order and waits until the case, or after the sixth the chronicle, really moves on. */
export async function decide(page: Page, path: string) {
  const heading = caseHeading(page)
  for (const choice of path) {
    // Opening a slot is asynchronous: read the case number only once its case is on screen.
    await expect(heading).toBeVisible()
    const turn = Number(/第 0(\d) 案/.exec((await heading.textContent()) ?? '')?.[1])
    await option(page, choice).click()
    await page.getByRole('dialog').getByRole('button', { name: '確認落筆' }).click()
    if (turn < 6) await expect(heading).toContainText(`第 0${turn + 1} 案`)
    else await expect(chronicle(page).getByRole('listitem')).toHaveCount(6)
  }
}

/** The tally is folded away until the player asks for it. */
export const openScore = (page: Page) => page.getByText('查看河勢', { exact: true }).click()

/** Reads the raw record straight from IndexedDB, bypassing the game. */
export const record = (page: Page, key: 's1' | 's2') =>
  page.evaluate(
    (key) =>
      new Promise<unknown>((resolve, reject) => {
        const request = indexedDB.open('tianji-duchuan')
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const get = request.result.transaction('slots').objectStore('slots').get(key)
          get.onsuccess = () => {
            request.result.close()
            resolve(get.result ?? null)
          }
        }
      }),
    key,
  )

export async function plant(page: Page, key: 's1' | 's2', value: unknown) {
  await page.evaluate(
    ([key, value]) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('tianji-duchuan')
        request.onsuccess = () => {
          const tx = request.result.transaction('slots', 'readwrite')
          tx.objectStore('slots').put(value, key as string)
          tx.oncomplete = () => {
            request.result.close()
            resolve()
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
    [key, value] as const,
  )
}

export const upload = (page: Page, name: '第一卷' | '第二卷', content: string | Buffer) =>
  slot(page, name)
    .getByLabel(/匯入備份/)
    .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(content) })

export const backup = (path: string, extra: object = {}) =>
  JSON.stringify({
    schema: 1,
    chapter: 'duchuan-v1',
    moves: [...path].map((choice, i) => ({ turn: i + 1, choice })),
    ...extra,
  })

/** What is really on record, read past the game: the revision and the decisions of one slot. */
export async function expectStored(page: Page, key: 's1' | 's2', revision: number, path: string) {
  await expect
    .poll(async () => {
      const stored = (await record(page, key)) as { revision: number; moves: { choice: string }[] } | null
      // A damaged record that is about to be replaced is not an answer yet
      if (!Array.isArray(stored?.moves)) return stored
      return { revision: stored.revision, path: stored.moves.map((move) => move.choice).join('') }
    })
    .toEqual({ revision, path })
}

/** Both raw records as one string, to show that nothing at all has changed. */
export const bothRaw = async (page: Page) => JSON.stringify([await record(page, 's1'), await record(page, 's2')])

/** Lets a test hold every write open, or abort it, from inside the real transaction. */
export async function gateWrites(page: Page) {
  await page.addInitScript(() => {
    const transaction = IDBDatabase.prototype.transaction
    IDBDatabase.prototype.transaction = function (...args) {
      const tx = transaction.apply(this, args)
      if (args[1] !== 'readwrite') return tx
      const state = window as unknown as { hold?: boolean; failure?: boolean }
      const spin = () => {
        if (state.hold) tx.objectStore('slots').get('s1').onsuccess = spin
        else if (state.failure) tx.abort()
      }
      spin()
      return tx
    }
  })
  return (state: { hold?: boolean; failure?: boolean }) =>
    page.evaluate((state) => void Object.assign(window, state), state)
}

/** The build identity written into a deployed worker; its URL is the same for every version. */
export const versionIn = (dir: string) =>
  /const VERSION = '([^']+)'/.exec(readFileSync(join(dir, 'sw.js'), 'utf8'))?.[1] ?? 'unknown'

/** Which versions this page's registration holds, and which of them are stored completely enough to exist. */
export const workers = (page: Page) =>
  page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration()
    return {
      active: registration?.active?.state ?? null,
      waiting: registration?.waiting?.state ?? null,
      stored: (await caches.keys()).map((name) => name.replace('duchuan-shell-', '')).sort(),
    }
  })

/**
 * Asks for an update and reports what became of one particular build. Listening starts before asking, because an
 * engine may finish the install before update() resolves, when `installing` is empty again.
 *
 * Which build waits is never guessed from the worker's URL, which all builds share, nor from its cache, which exists
 * as soon as an install begins. A browser installs the published script unless its newest worker is that script byte
 * for byte, so the published VERSION names the worker that was just installed, or the one already waiting when
 * nothing had to be installed.
 */
export function updateTo(page: Page, version: string, limit = 15_000) {
  return page.evaluate(
    async ({ version, limit }) => {
      const registration = await navigator.serviceWorker.getRegistration()
      if (!registration) throw new Error('no registration')
      const script = await (await fetch('./sw.js', { cache: 'no-store' })).text()
      const wanted = /const VERSION = '([^']+)'/.exec(script)?.[1] === version
      const before = registration.waiting
      const listening = new AbortController()
      const { signal } = listening
      const log: string[] = []
      let found = false
      let timer = 0
      type Outcome = 'waiting' | 'failed' | 'other build waiting' | 'nothing' | 'timeout'
      const outcome = await new Promise<Outcome>((resolve) => {
        const installed = () => resolve(wanted ? 'waiting' : 'other build waiting')
        const follow = (worker: ServiceWorker) => {
          log.push(`found ${worker.state}`)
          worker.addEventListener(
            'statechange',
            () => {
              log.push(worker.state)
              if (worker.state === 'installed') installed()
              if (worker.state === 'redundant') resolve('failed')
            },
            { signal },
          )
        }
        registration.addEventListener(
          'updatefound',
          () => {
            found = true
            if (registration.installing) follow(registration.installing)
            // Installed or failed before this event was delivered
            else if (registration.waiting && registration.waiting !== before) installed()
            else resolve('failed')
          },
          { signal },
        )
        timer = window.setTimeout(() => resolve('timeout'), limit)
        registration.update().then(
          () => {
            log.push('update() resolved')
            if (found || registration.installing) return
            if (registration.waiting) installed()
            else resolve('nothing')
          },
          (error: unknown) => {
            log.push(`update() refused: ${String(error)}`)
            resolve('failed')
          },
        )
      })
      window.clearTimeout(timer)
      listening.abort()
      return { outcome, log }
    },
    { version, limit },
  )
}

/**
 * Switches as a player does after closing the other tab. An engine reports a tab as closed before its worker has
 * forgotten it, longer on a busy machine, and the game then rightly asks again for other tabs to be closed. Only
 * that request is a reason to press again: silence, or any other answer, is a failure. Returns the presses needed.
 */
export async function switchAlone(page: Page, arrived: Locator) {
  let presses = 0
  await expect(async () => {
    if (await page.getByText('請先關閉其他').isVisible()) {
      await page.getByRole('button', { name: '切換到新版' }).click()
      presses++
    }
    await expect(arrived).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 10_000 })
  return presses
}

/** Text at twice its size, as a player's own font setting would make it. */
export const doubleText = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement
    root.style.fontSize = `${2 * parseFloat(getComputedStyle(root).fontSize)}px`
  })

/** Safari on macOS reaches buttons with Option+Tab unless the player has turned on full keyboard navigation. */
export const tabKey = (browserName: string) =>
  browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
