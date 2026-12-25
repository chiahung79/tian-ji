import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import vue from '@vitejs/plugin-vue'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }

// The override lets update tests build a second version from the same source.
const version = process.env.TIANJI_VERSION ?? pkg.version

const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'"

/** Pins the page to its own origin and writes a service worker that knows every built file by hash. */
function offlineShell(): Plugin {
  return {
    name: 'duchuan-offline-shell',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
    writeBundle: {
      order: 'post',
      handler({ dir = 'dist' }) {
        const sha = (algorithm: string, path: string) => createHash(algorithm).update(readFileSync(path))
        const assets = readdirSync(join(dir, 'assets')).sort()
        const files = Object.fromEntries(
          // "./" rather than index.html: some hosts redirect the latter, and redirects cannot serve a navigation.
          [['./', 'index.html'], ...assets.map((name) => [`assets/${name}`, `assets/${name}`])].map(
            ([url = '', path = '']) => [url, `sha256-${sha('sha256', join(dir, path)).digest('base64')}`],
          ),
        )
        const source = readFileSync('src/offline/sw.js', 'utf8')
        const digest = createHash('sha256').update(source).update(JSON.stringify(files)).digest('hex').slice(0, 12)
        writeFileSync(
          join(dir, 'sw.js'),
          source.replace('__VERSION__', `${version}-${digest}`).replace('__FILES__', JSON.stringify(files, null, 2)),
        )
      },
    },
  }
}

export default defineConfig({
  // Relative URLs keep the build deployable under any same-origin path.
  base: './',
  // A missing file must answer 404 instead of falling back to index.html.
  appType: 'mpa',
  define: { __APP_VERSION__: JSON.stringify(version) },
  build: { license: { fileName: 'licenses.json' } },
  plugins: [vue(), offlineShell()],
  test: { include: ['tests/unit/**/*.test.ts'] },
})
