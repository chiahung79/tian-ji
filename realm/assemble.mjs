import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
export function assemble(classic = './duchuan/', prefix = '') {
  const read = (name, format = 'utf8') => readFileSync(new URL(name, import.meta.url), format)
  // A picture keeps its address until it changes, so a browser may keep the picture.
  const address = (src) => src + '?v=' + createHash('sha256').update(read(src, null)).digest('hex').slice(0, 8)
  const dress = (text) => text.replace(
    /art\/\w+\.(webp|svg)/g,
    (src, ext) => classic ? prefix + address(src) :
      'data:image/' + (ext==='svg'?'svg+xml':ext) + ';base64,' + read(src, 'base64'),
  )
  const css = dress(read('realm.css'))
  // A file on a disk holds the whole lake already. Half of it again would only make the file larger.
  const cover = dress(classic ? read('cover.css') : read('cover.css').replace(/^.*lakeside.*\n/m, ''))
  const rules = read('rules.mjs').replace(/^export /gm, '')
  const score = read('score.mjs').replace(/^export /gm, '')
  const motion = read('motion.mjs').replace(/^export /gm, '')
  const game = read('game.mjs').replace(/^import\s*\{[^}]*\}\s*from\s*['"]\.\/(rules|score|motion)\.mjs['"];?/gm, '')
  const scored = game.replace(/sound\/\w+\.mp3/g,
    src => classic ? prefix + src : 'data:audio/mpeg;base64,' + read(src,'base64'))
    // Only the web page fetches pictures ahead of need. The offline edition holds them all.
    .replace(/art\/\w+\.\w+/g, src => classic ? prefix + address(src) : '')
  const js = `"use strict";(()=>{const classic=${JSON.stringify(classic)};\n${rules}\nconst {perform,tuneAt,effect,stage}=(()=>{\n${score}\nreturn {perform,tuneAt,effect,stage}})();\nconst {arena,voices}=(()=>{\n${motion}\nreturn {arena,voices}})();\n${scored}\n})();`.replace(
    /\r\n?/g,
    '\n',
  )
  const digest = (code) => createHash('sha256').update(code).digest('base64'), shell = read('shell.html')
  return shell
    // A file on somebody's disk has no address to share, no icon beside it and no sign-in to explain.
    .replace(/^ *<(?:meta property="og:|meta name="(?:twitter:|apple-)|link rel="apple-|footer>).*\n/gm, (tag) => classic ? tag.replace(/art\/\w+\.\w+/, address).replace('href="', 'href="' + prefix) : '')
    .replace('TRIAL_BUILD',createHash('sha256').update(js).update(cover).update(css).update(shell).digest('hex').slice(0,16))
    .replace('SCRIPT_HASH', digest(js))
    .replace('EARLY_HASH', digest(/<script id="early">([^]*?)<\/script>/.exec(shell)[1]))
    .replace("base-uri 'none'", classic ? "connect-src 'self'; base-uri 'none'" : "base-uri 'none'")
    .replace('img-src data:', classic ? "img-src 'self' data:" : 'img-src data:')
    .replace('media-src data:', classic ? "media-src 'self'" : 'media-src data:')
    .replace('/* COVER */', () => cover)
    .replace('/* STYLE */', () => css)
    .replace('/* GAME */', () => js)
}
