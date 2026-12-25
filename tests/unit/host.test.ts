import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { connect } from 'node:net'
import { describe, expect, test } from 'vitest'
import { serve } from '../e2e/server.ts'

// A build that never changes, so these cases need no build step
const BUILD = 'tests/fixtures/release-0.5.0-rc.1'
type Options = NonNullable<Parameters<typeof serve>[1]>

/** Runs the real command against a real server; the server lives in this process, so the command must not block it. */
async function inspect(options: Options, dir = BUILD) {
  const site = await serve(dir, options)
  const child = spawn('node', ['scripts/check-host.ts', site.url, BUILD])
  let text = ''
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (part) => (text += String(part)))
  const exit = await new Promise((resolve) => child.on('close', resolve))
  await site.stop()
  return { exit, text }
}

describe('[T20-D3] A host is judged by what it really sends', () => {
  test.each(['/', '/play/duchuan/'])('a proper host passes at %s, and its headers are kept as a record', async (base) => {
    const { exit, text } = await inspect({ base, proper: true })
    expect(text).toContain('0 problems')
    expect(exit).toBe(0)
    expect(text).toMatch(/^sw\.js {2}200 .*no-cache/m)
    expect(text).toMatch(/^assets\/index-.*\.js {2}200 .*immutable/m)
  })

  test.each<[string, Options['spoil'] & object, RegExp]>([
    [
      'answers a missing script with the page',
      (_, answer) => {
        if (answer.status !== 404) return
        answer.status = 200
        answer.headers['content-type'] = 'text/html'
      },
      /missing file .*200/,
    ],
    ['lets sw.js go stale', (file, { headers }) => void (file === '/sw.js' && (headers['cache-control'] = 'max-age=86400')), /^sw\.js: cache-control/m],
    ['lets the page go stale', (file, { headers }) => void (file === '/index.html' && (headers['cache-control'] = 'max-age=600')), /^\.\/: cache-control/m],
    ['never lets hashed files rest', (file, { headers }) => void (file.endsWith('.css') && (headers['cache-control'] = 'no-cache')), /\.css: cache-control/],
    ['writes its own code into the page', (file, answer) => void (file === '/index.html' && (answer.body = Buffer.concat([answer.body, Buffer.from('<script src="/insight.js"></script>')]))), /^\.\/: differs/m],
    ['sends scripts as plain text', (file, { headers }) => void (file.endsWith('.js') && (headers['content-type'] = 'text/plain')), /\.js: content-type/],
    ['allows framing', (_, { headers }) => void (headers['content-security-policy'] = headers['content-security-policy']?.replace(/; frame-ancestors.*/, '') ?? ''), /content-security-policy .*frame-ancestors/],
    ['loosens the policy', (_, { headers }) => void (headers['content-security-policy'] = headers['content-security-policy']?.replace("script-src 'self'", "script-src 'self' https:") ?? ''), /content-security-policy .*script-src/],
    ['allows sniffing', (_, { headers }) => void delete headers['x-content-type-options'], /x-content-type-options/],
    ['leaks the address', (_, { headers }) => void delete headers['referrer-policy'], /referrer-policy/],
    ['redirects the worker', (file, answer) => void (file === '/sw.js' && ((answer.status = 302), (answer.headers.location = './index.html'))), /^sw\.js: status 302/m],
  ])('a host that %s is refused', async (_name, spoil, reason) => {
    const { exit, text } = await inspect({ proper: true, spoil })
    expect(text).toMatch(reason)
    expect(exit).toBe(1)
  })

  test('another version on the host is noticed', async () => {
    const { exit, text } = await inspect({ proper: true }, 'tests/fixtures/release-0.4.0')
    expect(text).toMatch(/^sw\.js: differs/m)
    expect(exit).toBe(1)
  })
})

// Browsers open connections ahead of need. One that was never used kept a finished case waiting until it timed out.
test('[T18-D6] The test host stops at once, even while a connection nobody used is open', async () => {
  const site = await serve(BUILD)
  const unused = connect(Number(new URL(site.url).port), '127.0.0.1')
  await once(unused, 'connect')
  // Connections are accepted in order, so after this answer the server certainly holds the unused one
  await (await fetch(site.url)).text()
  const limit = new Promise((resolve) => setTimeout(resolve, 2000, 'still waiting'))
  expect(await Promise.race([site.stop().then(() => 'stopped'), limit])).toBe('stopped')
  unused.destroy()
})
