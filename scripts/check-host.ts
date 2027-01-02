/**
 * Compares what a host really sends with a build on disk:
 *   node scripts/check-host.ts https://example.test/duchuan/ [dist]
 * It only reads. Its output is the record of the headers at that moment.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const TYPES: Record<string, RegExp> = {
  '.html': /^text\/html\b/,
  '.js': /^(text|application)\/javascript\b/,
  '.css': /^text\/css\b/,
  '.json': /^application\/json\b/,
  '.webp': /^image\/webp\b/,
  '.jpg': /^image\/jpeg\b/,
  '.png': /^image\/png\b/,
  '.mp3': /^audio\/mpeg\b/,
  '.svg': /^image\/svg\+xml\b/,
}

const directives = (policy: string) =>
  new Map(policy.split(';').map((part) => part.trim().split(/\s+/)).map(([name = '', ...values]) => [name, values.join(' ')]))

async function checkHost(address: string, dir: string, realm = false): Promise<string[]> {
  const base = new URL(address.endsWith('/') ? address : `${address}/`)
  const problems: string[] = []
  const get = (path: string) => fetch(new URL(path, base), { redirect: 'manual', cache: 'no-store' })
  if (base.protocol !== 'https:' && base.hostname !== 'localhost') problems.push('not HTTPS: browsers will refuse offline play')

  const page = readFileSync(join(dir, 'index.html'), 'utf8')
  const policy = /Content-Security-Policy" content="([^"]+)"/.exec(page)?.[1]
  if (!policy) throw new Error(`${dir}/index.html carries no policy to compare with`)
  const expected = directives(policy.replaceAll('&#39;', "'"))
  // The one rule a page cannot set for itself
  expected.set('frame-ancestors', "'none'")

  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
    .map((entry) => join(entry.parentPath, entry.name).slice(join(dir, '/').length))
    .filter(file => !realm || (!file.startsWith('duchuan/') && file !== 'TianJi-RPG.html'))
    .sort()
  for (const file of files) {
    // Players arrive at the folder, and some hosts redirect index.html to it
    const path = file.replace(/(^|\/)index\.html$/, '$1') || './'
    const response = await get(path)
    const header = (name: string) => response.headers.get(name) ?? ''
    const wrong = (what: string) => problems.push(`${path}: ${what}`)
    console.log(`${path}  ${response.status} ${[...response.headers].filter(([name]) => /^(content-type|content-security-policy|cache-control|referrer-policy|x-content-type-options)$/.test(name)).map((pair) => pair.join(': ')).join(' | ')}`)
    if (response.status !== 200) {
      wrong(`status ${response.status}`)
      continue
    }
    if (!Buffer.from(await response.arrayBuffer()).equals(readFileSync(join(dir, file)))) wrong('differs from the build')
    if (!TYPES[extname(file)]?.test(header('content-type'))) wrong(`content-type is ${header('content-type') || 'missing'}`)
    if (header('x-content-type-options') !== 'nosniff') wrong('x-content-type-options is not nosniff')
    const cache = header('cache-control')
    const hashed = file.startsWith('assets/') || (realm && file.startsWith('art/'))
    const rests = Number(/max-age=(\d+)/.exec(cache)?.[1] ?? 0) >= 31_536_000 && !/no-cache|no-store/.test(cache)
    if (hashed ? !rests : !/\bno-cache\b/.test(cache)) {
      wrong(`cache-control is ${cache || 'missing'}, expected ${hashed ? 'max-age=31536000, immutable' : 'no-cache'}`)
    }
    if (file !== 'index.html' && file !== 'sw.js') continue
    if (header('referrer-policy') !== 'no-referrer') wrong('referrer-policy is not no-referrer')
    const sent = directives(header('content-security-policy'))
    for (const name of new Set([...expected.keys(), ...sent.keys()])) {
      if (sent.get(name) !== expected.get(name)) {
        wrong(`content-security-policy has ${name} ${sent.get(name) ?? 'missing'}, expected ${expected.get(name) ?? 'none'}`)
      }
    }
  }

  // A host that answers everything with the page would hand HTML to a script tag
  const missing = await get(`assets/missing-${Date.now()}.js`)
  if (missing.status !== 404) problems.push(`missing file answered with ${missing.status}, expected 404`)
  if (realm) {
    for (const path of ['TianJi-RPG.html', 'api/vault']) {
      const response = await get(path)
      if (response.status !== 404) problems.push(`${path}: expected 404 on static site`)
      await response.body?.cancel()
    }
  }
  // Without the last slash every relative address points one level too high
  if (base.pathname !== '/') {
    const bare = await fetch(base.href.slice(0, -1), { redirect: 'manual' })
    if (realm && (![301, 302, 307, 308].includes(bare.status) || new URL(bare.headers.get('location') ?? '', bare.url).href !== base.href))
      problems.push('expected redirect to the same folder with a trailing slash')
    if (bare.status === 200) problems.push('the address without its last slash opens a page that cannot find its files')
  }
  return problems
}

const site = process.argv[2] === '--site'
const [address, dir = site ? 'realm/dist' : 'dist'] = process.argv.slice(site ? 3 : 2)
if (!address) {
  console.error('usage: node scripts/check-host.ts [--site] <address> [build folder]')
  process.exit(2)
}
const problems = await checkHost(address, dir, site)
if (site) {
  const classic = new URL('duchuan/', address.endsWith('/') ? address : address + '/')
  problems.push(...(await checkHost(classic.href, join(dir, 'duchuan'))).map(problem => 'duchuan/' + problem))
}
for (const problem of problems) console.error(problem)
console.log(`${problems.length} problems`)
if (problems.length) process.exitCode = 1
