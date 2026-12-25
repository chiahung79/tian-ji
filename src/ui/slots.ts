import { CASES, ENDINGS } from '../content/chapter.ts'
import { replay } from '../domain/chronicle.ts'
import { encodeBackup } from '../storage/backup.ts'
import { chronicleText } from '../storage/chronicle-text.ts'
import type { Loaded, Save, Slot } from '../storage/store.ts'

export const SLOT_NAMES: Record<Slot, string> = { s1: '第一卷', s2: '第二卷' }

export function describeSave({ moves }: Save): string {
  const { count, ending } = replay(moves)
  if (ending) return `已落 6 案，終章「${ENDINGS[ending].title}」`
  const next = CASES[count]
  return count ? `已落 ${count} 案，下一案是${next?.era}的「${next?.title}」` : '空卷'
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  // Leave the browser time to start reading before the URL goes away.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Backs up a readable save, or hands over a damaged record exactly as stored. */
export function downloadSlot(loaded: Loaded) {
  if (loaded.status === 'ok') {
    download(`duchuan-${loaded.save.moves.length}of6.json`, encodeBackup(loaded.save), 'application/json')
  } else {
    download('duchuan-damaged.json', JSON.stringify(loaded.raw, null, 2), 'application/json')
  }
}

export function downloadChronicle(save: Save) {
  download(`duchuan-${save.moves.length}of6.txt`, chronicleText(save), 'text/plain;charset=utf-8')
}
