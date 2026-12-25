<script setup lang="ts">
import { computed } from 'vue'
import type { Loaded, Save, Slot } from '../storage/store.ts'
import KeepCopy from './KeepCopy.vue'
import ModalBox from './ModalBox.vue'
import { describeSave, occupied, SLOT_NAMES } from './slots.ts'

export type Replacement = {
  kind: 'clear' | 'import' | 'replay'
  slot: Slot
  /** The record as shown here. Agreeing covers this one and nothing written since. */
  current: Loaded
  next: Save
}
const props = defineProps<{ request: Replacement }>()
const emit = defineEmits<{ close: [confirmed: boolean] }>()

const name = computed(() => SLOT_NAMES[props.request.slot])
const full = computed(() => occupied(props.request.current))
const damaged = computed(() => props.request.current.status === 'corrupt')
const before = computed(() => {
  const { current } = props.request
  return current.status === 'ok' ? describeSave(current.save) : '檔案損壞'
})
const after = computed(() =>
  props.request.kind === 'replay' ? '新的一卷，從第 01 案開始' : describeSave(props.request.next),
)
const verb = computed(() => (props.request.kind === 'clear' ? '清空' : '取代'))
</script>

<template>
  <ModalBox :title="full ? `${verb}${name}` : `匯入到${name}`" @close="emit('close', $event === 'confirm')">
    <dl>
      <dt>現有內容</dt>
      <dd>{{ before }}</dd>
      <dt>換成</dt>
      <dd>{{ after }}</dd>
    </dl>
    <p v-if="damaged" class="fault">
      這一卷已損壞，讀不出內容。{{ verb }}後，原檔就找不回來，無法復原。請先下載原檔。
    </p>
    <p v-else-if="full">{{ verb }}後，現有內容無法復原。</p>
    <template #actions>
      <KeepCopy v-if="full" :loaded="request.current">{{ damaged ? '先下載原檔' : '先備份現有存檔' }}</KeepCopy>
      <button value="cancel" autofocus>取消</button>
      <button value="confirm" :class="full ? 'final' : 'primary'">{{ full ? `確認${verb}${name}` : '確認匯入' }}</button>
    </template>
  </ModalBox>
</template>
