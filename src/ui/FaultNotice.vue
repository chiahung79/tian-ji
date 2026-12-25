<script setup lang="ts">
import KeepCopy from './KeepCopy.vue'
import { occupied, SLOT_NAMES } from './slots.ts'
import type { Fault } from './session.ts'

defineProps<{ fault: Fault }>()
const emit = defineEmits<{ recover: [] }>()
const COPY: Record<Fault['code'], { text: string; action: string }> = {
  STALE: { text: '另一頁已修改這一卷，這次變動沒有存入。', action: '重新讀取' },
  SAVE_FAILED: { text: '這次變動沒有存入，進度停在上次記錄。', action: '重試' },
  LOAD_FAILED: { text: '暫時讀不到這一卷。', action: '重試' },
}
</script>

<template>
  <div class="fault" role="alert">
    <p>{{ SLOT_NAMES[fault.slot] }}：{{ COPY[fault.code].text }}（{{ fault.code }}）</p>
    <button type="button" @click="emit('recover')">{{ COPY[fault.code].action }}</button>
    <KeepCopy v-if="fault.code === 'SAVE_FAILED' && fault.held && occupied(fault.held)" :loaded="fault.held">
      下載舊檔
    </KeepCopy>
  </div>
</template>
