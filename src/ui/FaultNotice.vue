<script setup lang="ts">
import { SLOT_NAMES } from './slots.ts'
import type { Fault } from './session.ts'

defineProps<{ fault: Fault }>()
const emit = defineEmits<{ recover: [] }>()
const COPY: Record<Fault['code'], { text: string; action: string }> = {
  STALE: { text: '另一個分頁已經改寫這一卷，這次變動沒有存入。', action: '重新讀取' },
  SAVE_FAILED: { text: '這次變動沒有存入，進度停在上一次存檔。', action: '重試' },
  LOAD_FAILED: { text: '讀不到這個瀏覽器裡的存檔，暫時不能開卷。', action: '重試' },
}
</script>

<template>
  <div class="fault" role="alert">
    <p>{{ SLOT_NAMES[fault.slot] }}：{{ COPY[fault.code].text }}（{{ fault.code }}）</p>
    <button type="button" @click="emit('recover')">{{ COPY[fault.code].action }}</button>
  </div>
</template>
