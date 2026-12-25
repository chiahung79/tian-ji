<script setup lang="ts">
import { offline } from '../offline/client.ts'

const version = __APP_VERSION__
const COPY = {
  preparing: '離線資料還沒備妥，請保持連線。',
  ready: '離線已就緒。清除網站資料仍會影響進度，請下載備份。',
  failed: '這次沒有備妥。連線時仍可遊玩。',
  unknown: '暫時無法確認離線狀態。',
}
</script>

<template>
  <footer class="hint">
    <p role="status">{{ COPY[offline.status] }}</p>
    <p>版本 {{ version }}</p>
  </footer>
</template>
