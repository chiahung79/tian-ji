<script setup lang="ts">
import { computed } from 'vue'
import type { Loaded, Save, Slot } from '../storage/store.ts'
import ModalBox from './ModalBox.vue'
import { describeSave, downloadSlot, SLOT_NAMES } from './slots.ts'

const props = defineProps<{ target: Slot; current: Loaded; next: Save }>()
const emit = defineEmits<{ close: [confirmed: boolean] }>()

const blank = computed(() => props.current.status === 'ok' && props.current.save.moves.length === 0)
const before = computed(() => (props.current.status === 'ok' ? describeSave(props.current.save) : '檔案損壞'))
</script>

<template>
  <ModalBox
    :title="blank ? `匯入到${SLOT_NAMES[target]}` : `取代${SLOT_NAMES[target]}`"
    @close="emit('close', $event === 'confirm')"
  >
    <dl>
      <dt>現有內容</dt>
      <dd>{{ before }}</dd>
      <dt>換成</dt>
      <dd>{{ describeSave(next) }}</dd>
    </dl>
    <p v-if="!blank">取代後，現有內容無法復原。</p>
    <template #actions>
      <button v-if="!blank" type="button" @click="downloadSlot(current)">先備份現有存檔</button>
      <button value="cancel">取消</button>
      <button value="confirm" class="primary">{{ blank ? '確認匯入' : '確認取代' }}</button>
    </template>
  </ModalBox>
</template>
