import { CASES, ENDINGS, landmark } from '../content/chapter.ts'
import { replay } from '../domain/chronicle.ts'
import { encodeBackup, exportRaw } from '../storage/backup.ts'
import { chronicleText } from '../storage/chronicle-text.ts'
import type { Loaded, Save, Slot } from '../storage/store.ts'

export const SLOT_NAMES: Record<Slot, string> = { s1: '第一卷', s2: '第二卷' }

export const PHASE_NAMES = { reading: '讀取中', writing: '記錄中', saved: '已記錄', unread: '' }

/** What happened last and who is waiting, so a player can tell the two chronicles apart. */
export function describeSave({ moves }: Save): string {
  const { count, ending, marks } = replay(moves)
  const last = marks.at(-1)
  if (!last) return '空卷'
  const { source, option } = landmark(last)
  const act = `${source.person}${option.deed}。`
  if (ending) return `已落 6 案，終章「${ENDINGS[ending].title}」。最後，${act}`
  const next = CASES[count]
  return `已落 ${count} 案。上回，${act}${next?.era}，${next?.person}正等你看${next?.awaits}。`
}

/** Whether replacing this slot would lose anything. */
export const occupied = (loaded: Loaded) => loaded.status === 'corrupt' || loaded.save.moves.length > 0

export function download(name: string, content: string | Blob, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  // Leave the browser time to start reading before the URL goes away.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Backs up a readable save, or hands over a damaged record exactly as stored. False means no file could hold it. */
export function downloadSlot(loaded: Loaded): boolean {
  const text = loaded.status === 'ok' ? encodeBackup(loaded.save) : exportRaw(loaded.raw)
  if (text === null) return false
  const name = loaded.status === 'ok' ? `duchuan-${loaded.save.moves.length}of6` : 'duchuan-damaged'
  download(`${name}.json`, text, 'application/json')
  return true
}

export function downloadChronicle(save: Save) {
  download(`duchuan-${save.moves.length}of6.txt`, chronicleText(save), 'text/plain;charset=utf-8')
}
