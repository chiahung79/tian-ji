import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
export function assemble(classic = './duchuan/', prefix = '') {
  const read = (name, format = 'utf8') => readFileSync(new URL(name, import.meta.url), format)
  const css = read('realm.css').replace(
    /art\/\w+\.(webp|svg)/g,
    (src, ext) => classic ? prefix + src :
      'data:image/' + (ext==='svg'?'svg+xml':ext) + ';base64,' + read(src, 'base64'),
  )
  const rules = read('rules.mjs').replace(/^export /gm, '')
  const score = read('score.mjs').replace(/^export /gm, '')
  const motion = read('motion.mjs').replace(/^export /gm, '')
  const game = read('game.mjs').replace(/^import\s*\{[^}]*\}\s*from\s*['"]\.\/(rules|score|motion)\.mjs['"];?/gm, '')
  const scored = game.replace(/sound\/\w+\.mp3/g,
    src => classic ? prefix + src : 'data:audio/mpeg;base64,' + read(src,'base64'))
  const js = `"use strict";(()=>{const classic=${JSON.stringify(classic)};\n${rules}\nconst {perform,tuneAt,effect,stage}=(()=>{\n${score}\nreturn {perform,tuneAt,effect,stage}})();\nconst {arena,voices}=(()=>{\n${motion}\nreturn {arena,voices}})();\n${scored}\n})();`.replace(
    /\r\n?/g,
    '\n',
  )
  const digest = createHash('sha256').update(js).digest('base64')
  return read('shell.html')
    // A file on somebody's disk has no address to share, no icon beside it and no sign-in to explain.
    .replace(/^ *<(?:meta property="og:|meta name="(?:twitter:|apple-)|link rel="apple-|footer>).*\n/gm, (tag) => classic ? tag.replace('href="', 'href="' + prefix) : '')
    .replace('TRIAL_BUILD',createHash('sha256').update(js).update(css).update(read('shell.html')).digest('hex').slice(0,16))
    .replace('SCRIPT_HASH', digest)
    .replace("base-uri 'none'", classic ? "connect-src 'self'; base-uri 'none'" : "base-uri 'none'")
    .replace('img-src data:', classic ? "img-src 'self' data:" : 'img-src data:')
    .replace('media-src data:', classic ? "media-src 'self'" : 'media-src data:')
    .replace('/* STYLE */', () => css)
    .replace('/* GAME */', () => js)
}
