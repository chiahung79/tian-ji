import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import type { AddressInfo } from 'node:net'
import { extname, join } from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
}

/** Static host whose deployed directory, missing files and availability can change mid-test. */
export async function serve(dir: string) {
  const site = {
    dir,
    down: false,
    missing: null as RegExp | null,
    /** Awaited before answering a matching path. Both faults hit only worker installs, never the page itself. */
    hold: null as { path: RegExp; until: Promise<void> } | null,
    url: '',
    stop: () => new Promise((resolve) => server.close(resolve)),
  }
  const server = createServer(async (request, response) => {
    if (site.down) return void request.socket.destroy()
    const path = new URL(request.url ?? '/', 'http://localhost').pathname
    const file = path === '/' ? '/index.html' : path
    const installing = request.headers['sec-fetch-dest'] === 'empty'
    if (installing && site.hold?.path.test(file)) await site.hold.until
    try {
      if (installing && site.missing?.test(file)) throw new Error('missing')
      const body = await readFile(join(site.dir, file))
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'text/plain', 'cache-control': 'no-cache' })
      response.end(body)
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve))
  site.url = `http://localhost:${(server.address() as AddressInfo).port}/`
  return site
}
