import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
export function assemble(classic = './duchuan/') {
  const read = (name, format = 'utf8') => readFileSync(new URL(name, import.meta.url), format)
  const css = read('realm.css').replace(
    /art\/(\w+)\.webp/g,
    (src) => 'data:image/webp;base64,' + read(src, 'base64'),
  )
  const rules = read('rules.mjs').replace(/^export /gm, '')
  const game = read('game.mjs').replace(/^import\s*\{[^}]*\}\s*from\s*['"]\.\/rules\.mjs['"];?/m, '')
  const js = `"use strict";(()=>{const classic=${JSON.stringify(classic)};\n${rules}\n${game}\n})();`.replace(
    /\r\n?/g,
    '\n',
  )
  const digest = createHash('sha256').update(js).digest('base64')
  return read('shell.html')
    .replace('SCRIPT_HASH', digest)
    .replace('/* STYLE */', () => css)
    .replace('/* GAME */', () => js)
}
