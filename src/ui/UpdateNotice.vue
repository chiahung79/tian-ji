<script setup lang="ts">
import { offline, switchVersion } from '../offline/client.ts'

defineProps<{ busy: boolean }>()
</script>

<template>
  <div v-if="offline.updateReady" class="update" role="status">
    <p>
      新版已備妥，存檔會保留。
      <template v-if="offline.blocked === 'OTHER_TABS'">請先關閉其他開著《渡川》的分頁，再切換。</template>
      <template v-if="offline.blocked === 'NO_ANSWER'">這次沒有切換成功，進度沒有變動。可以再試一次。</template>
    </p>
    <button type="button" :disabled="busy" @click="switchVersion">切換到新版</button>
  </div>
</template>
