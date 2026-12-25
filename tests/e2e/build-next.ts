import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** Builds the next version once for the whole run: parallel update tests must not start competing builds. */
export default function buildNext() {
  const dir = mkdtempSync(join(tmpdir(), 'duchuan-next-'))
  execFileSync('npx', ['vite', 'build', '--outDir', dir, '--logLevel', 'error'], {
    env: { ...process.env, TIANJI_VERSION: '9.9.9-b' },
  })
  process.env.TIANJI_NEXT_BUILD = dir
  return () => rmSync(dir, { recursive: true, force: true })
}
