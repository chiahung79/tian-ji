import type { View } from '../domain/chronicle.ts'
import { ENDINGS } from './chapter.ts'

/** The closing paragraphs between title and bell. Each added line needs the events it speaks of. */
export function epilogue({ ending, marks }: Pick<View, 'ending' | 'marks'>): string[] {
  if (!ending) return []
  const happened = (...ids: string[]) => ids.every((id) => marks.includes(id))
  const lines = [ENDINGS[ending].text]
  if (ending === 'W' && happened('06A')) lines.unshift('山路通到渡口。車夫下了車，先拿腳跟試了試岸邊的泥。')
  if (ending === 'M' && happened('02A')) lines.unshift('鐘座上那一行字，年年有人拿細刷子清一遍。')
  // No name was carved: it takes the letter, the river records and the bell house to ask the names back.
  if (ending === 'M' && happened('02B', '03B', '05A', '06B'))
    lines.unshift('鐘座那一面，至今還是空的。阿禾拿著渡亭裡那封信，一家一家問回了渡工的名字。')
  if (ending === 'T') lines.push('等三家議定修岸的日子，第一場雨已經過了。')
  return lines
}
