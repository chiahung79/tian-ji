import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, test } from 'vitest'

const SCRIPT = resolve('scripts/audit-assets.ts')
const OWN = ['index.html', 'sw.js', 'assets/index-Ab1.js', 'assets/index-Cd2.css', 'assets/icon-Ef3.svg']
const ITEMS = ['index.html', 'sw.js', 'assets/index-*.js', 'assets/index-*.css', 'assets/icon-*.svg']
const NOTICE = { name: 'vue', version: '3.5.48', identifier: 'MIT', text: 'Copyright (c) someone. Permission is hereby granted.' }
const THIRD_PARTY = [
  'licenses.json,file,generated notices,MIT,ships the notices,approved',
  'npm:vue,package,npm vue 3.5.48,MIT,redistribution allowed with notice,approved',
]

const content = (file: string) => (file === 'sw.js' ? "const VERSION = '0.5.0-rc.2-0123456789ab'\n" : `made for ${file}\n`)
const sha256 = (text: string) => createHash('sha256').update(text).digest('hex')

type Grant = Record<'version' | 'sha256' | 'scope' | 'evidence' | 'approved_by' | 'approved_on', string>
type Delivery = {
  status?: string
  license?: string
  /** Changes one field of every authorization; null leaves the index empty. */
  grant?: Partial<Grant> | null
  /** A row for the same file that was written before the authorization above. */
  earlier?: Partial<Grant>
  extra?: string
  packages?: object[]
}

/** Lays out a delivery on disk and runs the real command on it, so exit code and wording are part of the check. */
function check(args: string[], { status = 'approved', license = 'proprietary', grant = {}, earlier, extra, packages = [NOTICE] }: Delivery) {
  const dir = mkdtempSync(join(tmpdir(), 'duchuan-audit-'))
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  for (const file of [...OWN, ...(extra ? [extra] : [])]) put(`dist/${file}`, content(file))
  put('dist/licenses.json', JSON.stringify(packages))
  const register = ITEMS.map((item) => `${item},file,made here,${license},project owned,${status}`)
  put('docs/assets.csv', ['item,kind,source,license,rights,status', ...register, ...THIRD_PARTY].join('\n'))
  const grants = OWN.flatMap((file, i) => {
    const good = {
      version: '0.5.0-rc.2',
      sha256: sha256(content(file)),
      scope: 'public-web-free',
      evidence: 'R-2026-001',
      approved_by: 'owner',
      approved_on: '2026-12-25',
    }
    return [...(earlier ? [earlier] : []), grant].map((change) => [ITEMS[i], ...Object.values({ ...good, ...change })].join(','))
  })
  put(
    'docs/rights/index.csv',
    ['item,version,sha256,scope,evidence,approved_by,approved_on', ...(grant ? grants : [])].join('\n') + '\n',
  )
  const run = spawnSync('node', [SCRIPT, ...args], { cwd: dir, encoding: 'utf8' })
  return { exit: run.status, text: run.stdout + run.stderr }
}
const playtest = (delivery: Delivery) => check([], delivery)
const release = (delivery: Delivery) => check(['--release'], delivery)

describe('[T23-D1] Closed testing and public release are two different answers', () => {
  test('files cleared for the closed test pass there and are refused one by one for release', () => {
    const today = { status: 'playtest-only', license: '未決定', grant: null }
    expect(playtest(today)).toMatchObject({ exit: 0, text: expect.stringContaining('0 problems') })
    const { exit, text } = release(today)
    expect(exit).toBe(1)
    for (const file of OWN) {
      const reasons = text.split('\n').filter((line) => line.startsWith(`${file}: `)).join('\n')
      expect(reasons).toContain('playtest-only')
      expect(reasons).toContain('未決定')
      expect(reasons).toContain('no authorization')
    }
  })

  test('writing "approved" into the register clears nothing by itself', () => {
    const renamed = { status: 'approved', grant: null }
    const closed = playtest(renamed)
    expect(closed.exit).toBe(0)
    for (const file of OWN) expect(closed.text).toContain(`needs a person to check: ${file}`)
    const open = release(renamed)
    expect(open.exit).toBe(1)
    for (const file of OWN) expect(open.text).toContain(`${file}: no authorization`)
  })

  test('a sound source with a matching authorization passes both', () => {
    const closed = playtest({})
    expect(closed).toMatchObject({ exit: 0, text: expect.stringContaining('0 problems') })
    expect(closed.text).not.toContain('needs a person')
    expect(release({})).toMatchObject({ exit: 0, text: expect.stringContaining('0 problems') })
  })

  test('the latest authorization for a version counts, whichever way it went', () => {
    expect(release({ earlier: { sha256: sha256('first try') } }).exit).toBe(0)
    expect(release({ earlier: {}, grant: { scope: 'withdrawn' } })).toMatchObject({ exit: 1, text: expect.stringContaining('withdrawn') })
  })

  test.each<[string, Delivery, RegExp]>([
    ['covers only the closed test', { grant: { scope: 'closed-playtest' } }, /closed-playtest/],
    ['was given for another version', { grant: { version: '0.5.0-rc.1' } }, /0\.5\.0-rc\.1.*0\.5\.0-rc\.2/],
    ['was given for a file that has changed since', { grant: { sha256: sha256('older') } }, /differs/],
    ['has no evidence', { grant: { evidence: '' } }, /evidence/],
    ['has a placeholder as evidence', { grant: { evidence: 'TBD' } }, /evidence/],
    ['names nobody', { grant: { approved_by: '' } }, /approved_by/],
    ['names a non-leap February 29', { grant: { approved_on: '2026-02-29' } }, /approved_on/],
    ['has a nonexistent day', { grant: { approved_on: '2026-04-31' } }, /approved_on/],
    ['has no real date', { grant: { approved_on: 'soon' } }, /approved_on/],
    ['has a stray comma', { grant: { approved_on: '2026-12-25,x' } }, /approved_on/],
    ['meets an undecided license', { license: '未決定' }, /未決定/],
  ])('release is refused for all five files when the authorization %s', (_name, delivery, reason) => {
    const { exit, text } = release(delivery)
    expect(exit).toBe(1)
    for (const file of OWN) {
      expect(text.split('\n').filter((line) => line.startsWith(`${file}: `)).join('\n')).toMatch(reason)
    }
  })

  test.each<[string, Delivery, RegExp]>([
    ['an unknown file', { extra: 'assets/contract.pdf' }, /assets\/contract\.pdf: not in the register/],
    ['an upgraded package', { packages: [{ ...NOTICE, version: '3.6.0' }] }, /3\.6\.0 was not reviewed/],
    ['a package whose notice was lost', { packages: [{ ...NOTICE, text: '' }] }, /vue: .*notice/],
  ])('%s stops both', (_name, delivery, reason) => {
    for (const { exit, text } of [playtest(delivery), release(delivery)]) {
      expect(exit).toBe(1)
      expect(text).toMatch(reason)
    }
  })

  test('a mistyped mode is an error, never a quiet closed-test check', () => {
    expect(check(['--relase'], {})).toMatchObject({ exit: 2, text: expect.stringContaining('--relase') })
  })
})

test('[T23-D2] CI is read-only and only the dedicated workflow may publish the test site', () => {
  const dir = '.github/workflows'
  const files = existsSync(dir) ? readdirSync(dir) : []
  expect(files).toContain('ci.yml')
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> }
  for (const file of files) {
    const text = readFileSync(join(dir, file), 'utf8')
    expect(text).toMatch(/^permissions:\n {2}contents: read$/m)
    expect(text).not.toMatch(/:\s*write\b|write-all|environment:|pull_request_target/i)
    if (file === 'playtest.yml') {
      expect(text).toContain('branches: [main]')
      expect(text).not.toMatch(/pull_request|schedule:/)
      expect(text).toContain("github.ref == 'refs/heads/main' && github.repository == 'chiahung79/tian-ji'")
      const upload = text.indexOf('pages deploy')
      expect(upload).toBeGreaterThan(0)
      expect(text.match(/pages deploy/g)).toHaveLength(1)
      expect(text).toContain('--project-name tianji --branch main --commit-hash "$GITHUB_SHA"')
      for (const command of ['npm run audit:release', 'npm run audit:rpg -- --release', 'node realm/pages.mjs']) {
        expect(text.slice(0, upload)).toContain(command)
      }
      expect(text.match(/secrets\.\w+/g)).toEqual(['secrets.CLOUDFLARE_ACCOUNT_ID', 'secrets.CLOUDFLARE_API_TOKEN'])
      expect(text.slice(0, text.indexOf('name: 上傳至 tianji.oldsiao.com'))).not.toContain('secrets.')
    } else {
      expect(text).not.toMatch(/secrets\.|deploy/i)
    }
    // An action is code from elsewhere: only an exact commit stays what was reviewed
    for (const [, used] of text.matchAll(/uses:\s*(\S+)/g)) expect(used).toMatch(/^actions\/[a-z-]+@[0-9a-f]{40}$/)
    for (const [, name = ''] of text.matchAll(/npm run (\S+)/g)) expect(scripts).toHaveProperty([name])
    // The spec names both versions, and forbids a development server and hidden retries
    expect(text).toContain('npm@11.21.3')
    expect(readFileSync('.nvmrc', 'utf8').trim()).toBe('22.22.0')
    expect(text).not.toMatch(/npm run dev|--retries=[1-9]/)
  }
  // A failing step must stop its job
  expect(files.map((file) => readFileSync(join(dir, file), 'utf8')).join()).not.toMatch(/continue-on-error|\|\| true/)
})
