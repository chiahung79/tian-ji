import { describe, expect, test } from 'vitest'
import { audit, auditContent } from '../../scripts/audit-assets.ts'

const HEADER = 'item,kind,source,license,rights,status'
const csv = (...rows: string[]) => [HEADER, ...rows].join('\n')
const PAGE = 'index.html,file,index.html,undecided,project owned,playtest-only'
const VUE = 'npm:@vue/shared,package,npm @vue/shared 3.5.48,MIT,MIT permits redistribution,approved'
const vue = { name: '@vue/shared', version: '3.5.48', identifier: 'MIT' }

describe('[T23] The asset register must account for everything that ships', () => {
  test('a complete register passes, and hashed names match their pattern', () => {
    const row = 'assets/index-*.js,file,src/,undecided,project owned,playtest-only'
    expect(audit(['index.html', 'assets/index-Ab_1-x.js'], [vue], csv(PAGE, row, VUE))).toEqual([])
  })

  test.each<[string, string[], (typeof vue)[], string, RegExp]>([
    ['an unknown file', ['index.html', 'assets/photo.png'], [], csv(PAGE), /assets\/photo\.png/],
    ['an unknown package', ['index.html'], [vue], csv(PAGE), /@vue\/shared/],
    ['an empty license field', ['index.html'], [], csv('index.html,file,index.html,,project owned,approved'), /license/],
    ['a missing column', ['index.html'], [], csv('index.html,file,index.html,undecided,project owned'), /status/],
    ['a package whose license changed', ['index.html'], [{ ...vue, identifier: 'GPL-3.0' }], csv(PAGE, VUE), /GPL-3\.0/],
    ['a package version that was never reviewed', ['index.html'], [{ ...vue, version: '4.0.0' }], csv(PAGE, VUE), /4\.0\.0/],
    ['a row for something that no longer ships', ['index.html'], [], csv(PAGE, VUE), /@vue\/shared/],
    ['an unapproved status', ['index.html'], [], csv(PAGE.replace('playtest-only', 'pending')), /pending/],
  ])('reports %s', (_name, files, packages, register, problem) => {
    expect(audit(files, packages, register).join('\n')).toMatch(problem)
  })

  test.each([
    ['a credential', 'const password = "hunter2"'],
    ['a local path', 'at /Users/someone/project/file.ts'],
    ['a stored save', '{"schema":1,"chapter":"duchuan-v1","moves":[{"turn":1,"choice":"A"}],"revision":4}'],
    ['a remote address', 'fetch("https://cdn.example.com/font.woff2")'],
    ['an address that only looks like the site', '"https://tianji.oldsiao.com.example.com/a.js"'],
  ])('flags %s inside a built file', (_name, text) => {
    expect(auditContent('assets/index.js', text)).not.toEqual([])
  })

  test('allows XML namespaces, the framework error link and the site itself', () => {
    expect(auditContent('a.js', '"http://www.w3.org/2000/svg" `https://vuejs.org/error-reference/#runtime-1`')).toEqual([])
    // Link previews need the site's own whole address.
    expect(auditContent('index.html', '<meta content="https://tianji.oldsiao.com/art/share.jpg">')).toEqual([])
  })
})
