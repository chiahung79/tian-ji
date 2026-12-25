/**
 * Five cold starts of the build in dist on one fixed, simulated phone: node scripts/measure.ts
 * These are laboratory numbers for comparing builds. They say nothing about real players or real devices.
 */
import { chromium, devices } from '@playwright/test'
import { serve } from '../tests/e2e/server.ts'

const RUNS = 5
const BUDGET = { start: 2500, confirm: 300 }
const NETWORK = { offline: false, latency: 150, downloadThroughput: 1_600_000 / 8, uploadThroughput: 750_000 / 8 }
const CPU_SLOWDOWN = 4

type Probe = { start?: number; pressed?: number; next?: number }

async function coldStart(url: string) {
  // A new browser each time, so neither files nor compiled code are left from the run before
  const browser = await chromium.launch()
  const context = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 360, height: 800 }, locale: 'zh-TW' })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', NETWORK)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN })
  await page.addInitScript(() => {
    const probe: Probe = {}
    Object.assign(window, { probe })
    const look = () => {
      // A frame that finds the change stands before its paint, so the frame after it is what gets recorded
      const button = [...document.querySelectorAll('button')].find((one) => one.textContent?.trim() === '開始新卷')
      if (!probe.start && button && !button.disabled) requestAnimationFrame((now) => (probe.start ??= now))
      if (probe.pressed && !probe.next && /第 02 案/.test(document.querySelector('h2')?.textContent ?? '')) {
        requestAnimationFrame((now) => (probe.next ??= now))
      }
      requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
    addEventListener(
      'click',
      (event) => {
        if ((event.target as Element).textContent?.trim() === '確認落筆') probe.pressed = event.timeStamp
      },
      true,
    )
  })
  await page.goto(url)
  await page.getByRole('button', { name: '開始新卷' }).first().click()
  await page.getByRole('button', { name: /^甲/ }).click()
  await page.getByRole('button', { name: '確認落筆' }).click()
  await page.getByRole('heading', { name: /第 02 案/ }).waitFor()
  await page.waitForFunction(() => (window as unknown as { probe: Probe }).probe.next)
  const measured = await page.evaluate(() => {
    const { start = NaN, pressed = NaN, next = NaN } = (window as unknown as { probe: Probe }).probe
    const loaded = (end: string) =>
      Math.round(performance.getEntriesByType('resource').find(({ name }) => name.endsWith(end))?.duration ?? NaN)
    return { start: Math.round(start), confirm: Math.round(next - pressed), script: loaded('.js'), styles: loaded('.css') }
  })
  await browser.close()
  return measured
}

const site = await serve('dist', { proper: true })
const runs: Awaited<ReturnType<typeof coldStart>>[] = []
for (let i = 0; i < RUNS; i++) runs.push(await coldStart(site.url))
await site.stop()

const summary = (key: keyof typeof BUDGET) => {
  const sorted = runs.map((run) => run[key]).sort((a, b) => a - b)
  return { median: sorted[Math.floor(RUNS / 2)] ?? NaN, slowest: sorted.at(-1), budget: BUDGET[key] }
}
const result = { start: summary('start'), confirm: summary('confirm') }
console.log(JSON.stringify({ network: NETWORK, cpuSlowdown: CPU_SLOWDOWN, milliseconds: runs, ...result }, null, 2))
// NaN must fail too, hence "not within" instead of "over"
if (!Object.values(result).every(({ median, budget }) => median <= budget)) process.exitCode = 1
