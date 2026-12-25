<script setup lang="ts">
import { computed } from 'vue'
import { CHOICE_NAMES, landmark } from '../content/chapter.ts'
import { compare, replay } from '../domain/chronicle.ts'
import { SLOTS, type Save, type Slot } from '../storage/store.ts'
import ModalBox from './ModalBox.vue'
import { SLOT_NAMES } from './slots.ts'

const props = defineProps<{ saves: Record<Slot, Save> }>()
const emit = defineEmits<{ close: [] }>()

const result = computed(() => compare(props.saves.s1.moves, props.saves.s2.moves))
const shorter = computed(() => (props.saves.s1.moves.length < props.saves.s2.moves.length ? 's1' : 's2'))
const sides = computed(() => {
  const { kind } = result.value
  if (kind !== 'differ') return []
  const { turn } = result.value
  return SLOTS.map((slot) => ({ slot, item: landmark(replay(props.saves[slot].moves).marks[turn - 1] ?? '') }))
})
</script>

<template>
  <ModalBox title="比較兩卷" @close="emit('close')">
    <p v-if="result.kind === 'same'">兩卷的選擇沒有差異。</p>
    <p v-else-if="result.kind === 'prefix'">
      已落筆的部分相同。{{ SLOT_NAMES[shorter] }}停在第 0{{ result.turn }} 案，尚未完成。
    </p>
    <template v-else>
      <p>兩卷從第 0{{ result.turn }} 案開始分開。</p>
      <dl>
        <template v-for="{ slot, item } in sides" :key="slot">
          <dt>{{ SLOT_NAMES[slot] }}</dt>
          <dd>{{ item.id }} {{ CHOICE_NAMES[item.choice] }} {{ item.option.name }}：{{ item.option.mark }}</dd>
        </template>
      </dl>
    </template>
    <template #actions><button value="close" class="primary">關閉</button></template>
  </ModalBox>
</template>
