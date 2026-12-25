import {
  AXIS_NAMES,
  CHAPTER,
  CHOICE_NAMES,
  disclose,
  ENDINGS,
  EVIDENCE,
  OLD_CASE,
  THEORY_NAMES,
  TITLE,
} from '../content/chapter.ts'
import { epilogue } from '../content/epilogue.ts'
import { replay, type Axis } from '../domain/chronicle.ts'
import { isTraced } from '../domain/inquiry.ts'
import type { Save } from './store.ts'

/** A plain-text record for reading. It is deliberately not a restorable format. */
export function chronicleText({ moves, inquiry }: Save): string {
  const view = replay(moves)
  const lines = [`${TITLE}　編年史`, `章節 ${CHAPTER}`, '本檔供閱讀，不能用來還原存檔。', '']
  for (const id of view.marks) {
    const { source, choice, option, trace, grown, witness } = disclose(id, view)
    lines.push(
      `${id}　${source.era}　${source.role}${source.person}`,
      `選擇：${CHOICE_NAMES[choice]}　${option.name}`,
      `痕跡：${trace}`,
    )
    if (grown) lines.push(`後來：${grown}`)
    if (witness) lines.push(`回音：${witness.era}，${witness.later}`, `見證：${witness.person}「${witness.words}」`)
    lines.push('')
  }
  if (view.ending) {
    const { title, bell } = ENDINGS[view.ending]
    const axes = Object.entries(AXIS_NAMES) as [Axis, string][]
    lines.push(`終章　${title}`, ...epilogue(view), bell)
    lines.push(...view.marks.slice(4).map((id) => `回顧：${disclose(id, view).option.later}`))
    lines.push(axes.map(([axis, name]) => `${name} ${view.score[axis]}`).join('　'))
  } else {
    lines.push(`未完，停在第 0${view.next} 案。`)
  }
  if (view.count > 0) {
    lines.push(
      '',
      '舊案　少掉的四根木頭',
      `已讀：${inquiry.seen.map((id) => EVIDENCE[id].name).join('、') || '無'}`,
      `推論：${THEORY_NAMES[inquiry.theory]}`,
      `註記：${isTraced(inquiry) ? OLD_CASE.traced : OLD_CASE.open}`,
    )
  }
  return `${lines.join('\n')}\n`
}
