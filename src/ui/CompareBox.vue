<script setup lang="ts">
import { computed } from 'vue'
import { CHOICE_NAMES, disclose, ENDINGS } from '../content/chapter.ts'
import { compare, replay } from '../domain/chronicle.ts'
import { SLOTS, type Save, type Slot } from '../storage/store.ts'
import ModalBox from './ModalBox.vue'
import { SLOT_NAMES } from './slots.ts'

const props = defineProps<{ saves: Record<Slot, Save> }>()
const emit = defineEmits<{ close: [] }>()

const result = computed(() => compare(props.saves.s1.moves, props.saves.s2.moves))
const shorter = computed(() => (props.saves.s1.moves.length < props.saves.s2.moves.length ? 's1' : 's2'))
const views = computed(() => SLOTS.map((slot) => ({ slot, view: replay(props.saves[slot].moves) })))
const sides = computed(() => {
  const { kind } = result.value
  if (kind !== 'differ') return []
  const { turn } = result.value
  return views.value.map(({ slot, view }) => {
    const item = disclose(view.marks[turn - 1] ?? '', view)
    // Each side tells only what has already happened in that chronicle.
    const story = [`${item.source.person}${item.option.deed}`, item.trace, item.grown, item.witness?.later]
    return { slot, item, story: story.filter(Boolean).map((line) => `${line}。`).join('') }
  })
})
const endings = computed(() => {
  const [first, second] = views.value.map(({ view }) => view.ending && ENDINGS[view.ending].title)
  if (!first || !second) return ''
  return first === second ? `兩卷都以「${first}」收尾。` : `第一卷以「${first}」收尾，第二卷以「${second}」收尾。`
})
</script>

<template>
  <ModalBox reading title="比較兩卷" @close="emit('close')">
    <p v-if="result.kind === 'same'">兩卷已落筆的選擇相同，沒有差異。</p>
    <p v-else-if="result.kind === 'prefix'">
      已落筆的部分相同。{{ SLOT_NAMES[shorter] }}停在第 0{{ result.turn }} 案，尚未完成。
    </p>
    <template v-else>
      <p>兩卷從第 0{{ result.turn }} 案開始分開。{{ endings }}</p>
      <dl>
        <template v-for="{ slot, item, story } in sides" :key="slot">
          <dt>{{ SLOT_NAMES[slot] }}，{{ CHOICE_NAMES[item.choice] }} {{ item.option.name }}</dt>
          <dd>{{ story }}</dd>
        </template>
      </dl>
    </template>
    <template #actions><button value="close" class="primary">關閉</button></template>
  </ModalBox>
</template>
