import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import type { AddressInfo } from 'node:net'
import { extname, join } from 'node:path'
import { gzipSync } from 'node:zlib'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
}

/** What a proper host sends, typed in from page 21 of the v1.1 spec and not read from the product. */
export const PROPER_HOST: Record<string, string> = {
  'content-security-policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
}

type Answer = { status: number; headers: Record<string, string>; body: Buffer }
type Host = {
  /** The path the game lives under, with both slashes. */
  base?: string
  /** Sends the headers above, long caching for hashed files, and compressed bodies. */
  proper?: boolean
  /** Dual-entry static rehearsal with a build-specific CSP for the main game. */
  realmPolicy?: string
  /** Lets a test spoil an answer the way a misconfigured host would. */
  spoil?: ((file: string, answer: Answer) => void) | null
}

/** Static host whose deployed directory, missing files and availability can change mid-test. */
export async function serve(dir: string, { base = '/', proper = false, spoil = null, realmPolicy }: Host = {}) {
  const site = {
    dir,
    down: false,
    missing: null as RegExp | null,
    /** Answered with one byte too many, as a proxy that rewrites files would. */
    altered: null as RegExp | null,
    /** Gone for every request, the worker script included. */
    gone: null as RegExp | null,
    /** What worker installs asked for, with the answer they got. */
    installs: [] as string[],
    /** Awaited before answering a matching path. Both faults hit only worker installs, never the page itself. */
    hold: null as { path: RegExp; until: Promise<void> } | null,
    url: '',
    stop: () =>
      new Promise((resolve) => {
        server.close(resolve)
        // Closing alone waits for connections that a browser opened ahead of need and never used.
        server.closeAllConnections()
      }),
  }
  const server = createServer(async (request, response) => {
    if (site.down) return void request.socket.destroy()
    const path = new URL(request.url ?? '/', 'http://localhost').pathname
    if (realmPolicy && (path + '/' === base || path === base + 'duchuan'))
      return void response.writeHead(308, { location: path + '/' }).end()
    if (!path.startsWith(base)) return void response.writeHead(404).end()
    const relative = path.slice(base.length - 1)
    const file = relative === '/' || (realmPolicy && relative.endsWith('/')) ? relative + 'index.html' : relative
    const installing = request.headers['sec-fetch-dest'] === 'empty'
    if (installing && site.hold?.path.test(file)) await site.hold.until
    try {
      if (site.gone?.test(file) || (installing && site.missing?.test(file))) throw new Error('missing')
      let body = await readFile(join(site.dir, file))
      if (installing && site.altered?.test(file)) body = Buffer.concat([body, Buffer.from('\n')])
      if (installing) site.installs.push(`200 ${file}`)
      const answer: Answer = {
        status: 200,
        headers: { 'content-type': TYPES[extname(file)] ?? 'text/plain', 'cache-control': 'no-cache' },
        body,
      }
      if (proper) {
        Object.assign(answer.headers, PROPER_HOST)
        if (realmPolicy && !file.startsWith('/duchuan/')) answer.headers['content-security-policy'] = realmPolicy
        if (file.startsWith('/assets/') || (realmPolicy && /^\/(art|duchuan\/assets)\//.test(file))) answer.headers['cache-control'] = 'public, max-age=31536000, immutable'
      }
      spoil?.(file, answer)
      if (proper) {
        answer.headers['content-encoding'] = 'gzip'
        answer.body = gzipSync(answer.body)
      }
      response.writeHead(answer.status, answer.headers).end(answer.body)
    } catch {
      if (installing) site.installs.push(`404 ${file}`)
      const answer: Answer = { status: 404, headers: proper ? { ...PROPER_HOST } : {}, body: Buffer.from('') }
      spoil?.(file, answer)
      response.writeHead(answer.status, answer.headers).end(answer.body)
    }
  })
  // Named outright: "localhost" may stand for ::1 here and for 127.0.0.1 in whoever calls, as it does in the Linux image
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  site.url = `http://localhost:${(server.address() as AddressInfo).port}${base}`
  return site
}
