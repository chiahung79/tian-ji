import { CHOICE_NAMES, ENDINGS, landmark, TITLE } from '../content/chapter.ts'
import type { Ending } from '../domain/chronicle.ts'

const LOOKS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'font-family', 'font-size', 'stop-color', 'stop-opacity']

/**
 * The drawing on its own, with every look written on the elements: a picture file cannot reach the page's stylesheet.
 * A value that is merely inherited is left out, or a shape in <defs> could no longer take on the colour of its use.
 */
function portable(source: SVGElement, width: number, height: number) {
  const copy = source.cloneNode(true) as SVGElement
  const originals = [source, ...source.querySelectorAll<SVGElement>('*')]
  for (const [i, node] of [copy, ...copy.querySelectorAll<SVGElement>('*')].entries()) {
    const original = originals[i]
    if (!original) continue
    const own = getComputedStyle(original)
    const parent = original !== source && original.parentElement ? getComputedStyle(original.parentElement) : null
    for (const look of LOOKS) {
      const value = own.getPropertyValue(look)
      if (value !== parent?.getPropertyValue(look)) node.setAttribute(look, value)
    }
    if (own.display === 'none') node.setAttribute('display', 'none')
    node.removeAttribute('class')
    node.removeAttribute('style')
  }
  // The last stroke of the bell has died away by the time the river is kept
  copy.querySelector('[data-layer^="ring"]')?.remove()
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', String(width))
  copy.setAttribute('height', String(height))
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
}

/** Paints the finished river with its six decisions on one upright sheet. */
export async function paint(river: SVGElement, ending: Ending, marks: readonly string[]): Promise<Blob> {
  const [width, height, margin] = [1080, 1440, 48]
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('No canvas')
  const look = getComputedStyle(document.documentElement)
  const [paper, ink, ochre] = ['--paper', '--ink', '--ochre'].map((name) => look.getPropertyValue(name).trim())
  const kai = look.getPropertyValue('--kai')
  pen.fillStyle = paper ?? ''
  pen.fillRect(0, 0, width, height)
  const image = new Image()
  image.src = portable(river, width, (width * 600) / 640)
  await image.decode()
  pen.drawImage(image, 0, 0, width, (width * 600) / 640)
  const write = (text: string, x: number, y: number, size: number, colour = ink, align: CanvasTextAlign = 'left') => {
    pen.font = `${size}px ${kai}`
    pen.fillStyle = colour ?? ''
    pen.textAlign = align
    pen.fillText(text, x, y)
  }
  write(ENDINGS[ending].title, margin, 1112, 72)
  write(TITLE, width - margin, 1106, 34, ink, 'right')
  for (const [i, id] of marks.entries()) {
    const { source, choice, option } = landmark(id)
    const [x, y] = [margin + (i % 2) * 500, 1196 + Math.floor(i / 2) * 78]
    write(CHOICE_NAMES[choice], x, y, 36, ochre)
    write(option.name, x + 56, y, 36)
    write(source.person, x + 440, y, 26, ink, 'right')
  }
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No picture'))), 'image/png'))
}
