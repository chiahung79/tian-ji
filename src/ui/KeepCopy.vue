<script setup lang="ts">
import { shallowRef } from 'vue'
import type { Loaded } from '../storage/store.ts'
import { downloadSlot } from './slots.ts'

defineProps<{ loaded: Loaded }>()
const failed = shallowRef(false)
</script>

<template>
  <button type="button" @click="failed = !downloadSlot(loaded)"><slot /></button>
  <p v-if="failed" class="fault" role="alert">
    沒有下載：原檔裡有無法寫成檔案的資料。內容仍原封不動留在這一卷。
  </p>
</template>
