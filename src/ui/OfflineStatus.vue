<script setup lang="ts">
import { offline } from '../offline/client.ts'

const version = __APP_VERSION__
const COPY = {
  preparing: '離線資料還沒備妥，現在斷網可能無法重開。',
  ready: '離線已就緒，斷網也能重開續玩。',
  failed: '離線資料沒有備妥，連網時仍可遊玩。重新開啟頁面會再試一次。',
  unsupported: '這個瀏覽器目前不支援離線重開，連網時仍可遊玩並存檔。',
}
</script>

<template>
  <footer class="hint">
    <p role="status">{{ COPY[offline.status] }}</p>
    <p>版本 {{ version }}</p>
  </footer>
</template>
