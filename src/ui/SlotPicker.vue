<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { INVITATION, PREMISE } from '../content/chapter.ts'
import { BACKUP_LIMIT, BackupError, decodeBackup, type BackupCode } from '../storage/backup.ts'
import { SLOTS, type Loaded, type Save, type Slot } from '../storage/store.ts'
import KeepCopy from './KeepCopy.vue'
import RiverArt from './RiverArt.vue'
import type { Phase } from './session.ts'
import { describeSave, occupied, PHASE_NAMES, SLOT_NAMES } from './slots.ts'

const props = defineProps<{
  slots: Record<Slot, Loaded | null>
  phase: Record<Slot, Phase>
  busy: boolean
  comparable: boolean
}>()
const emit = defineEmits<{ open: [slot: Slot]; reload: [slot: Slot]; clear: [slot: Slot]; import: [slot: Slot, next: Save]; compare: [] }>()

const MOVING = '換裝置前先下載 JSON 備份。換好後，在新裝置選空卷匯入。文字編年史只供閱讀。'
const RETURNING = '離線打不開時，先恢復連線，再用原本的瀏覽器開同一個網址。別急著清除網站資料。'

const REFUSALS: Record<BackupCode, string> = {
  TOO_LARGE: '檔案超過 64 KiB',
  BAD_JSON: '檔案不完整，或不是備份檔',
  BAD_FORMAT: '備份內容不符合格式',
  BAD_VERSION: '備份來自不同的章節或版本',
}
const refusal = shallowRef<{ slot: Slot; code: BackupCode } | null>(null)

const counts = (slot: Slot) => {
  const loaded = props.slots[slot]
  return loaded?.status === 'ok' ? loaded.save.moves.length : null
}
/** One slot carries the main action: an unfinished chronicle, else a finished one, else an empty slot. */
const featured = computed(() => {
  const first = (test: (count: number) => boolean) =>
    SLOTS.find((slot) => {
      const count = counts(slot)
      return count !== null && test(count)
    })
  return first((count) => count > 0 && count < 6) ?? first((count) => count === 6) ?? first((count) => count === 0)
})
const cards = computed(() => {
  const order = [...SLOTS].sort((a, b) => Number(b === featured.value) - Number(a === featured.value))
  return order.map((slot) => {
    const loaded = props.slots[slot]
    const count = counts(slot)
    const action = count === 6 ? '重看終章' : count ? '續讀' : '開始新卷'
    return { slot, loaded, action, full: loaded !== null && occupied(loaded), phase: props.phase[slot] }
  })
})

async function choose(slot: Slot, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  refusal.value = null
  try {
    // Check the size before reading a single byte.
    if (file.size > BACKUP_LIMIT) throw new BackupError('TOO_LARGE')
    const save = decodeBackup(new Uint8Array(await file.arrayBuffer()))
    // A file chosen while a record is being written is not dropped: the question comes once the write is over.
    if (props.busy) await new Promise((resolve) => watch(() => props.busy, resolve, { once: true }))
    emit('import', slot, save)
  } catch (error) {
    refusal.value = { slot, code: error instanceof BackupError ? error.code : 'BAD_JSON' }
  } finally {
    // Let the same file be chosen again.
    input.value = ''
  }
}
</script>

<template>
  <div class="picker">
    <RiverArt class="banner" :view="{ marks: [], echoes: [], ending: null }" crop="0 24 640 230" />
    <p class="lead"><span v-for="line in INVITATION" :key="line">{{ line }}</span></p>
    <p>{{ PREMISE }}</p>
    <section
      v-for="{ slot, loaded, action, full, phase: now } in cards"
      :key="slot"
      class="slot"
      :class="{ featured: slot === featured }"
      :aria-label="SLOT_NAMES[slot]"
    >
      <div class="name">
        <h2>{{ SLOT_NAMES[slot] }}</h2>
        <p role="status">{{ now ? PHASE_NAMES[now] : '' }}</p>
      </div>
      <template v-if="now === 'unread'">
        <p>暫時讀不到這一卷。</p>
        <div class="actions"><button type="button" @click="emit('reload', slot)">重試</button></div>
      </template>
      <template v-else-if="loaded">
        <p v-if="loaded.status === 'ok'">{{ describeSave(loaded.save) }}</p>
        <p v-else>這一卷的檔案損壞，無法讀取（CORRUPT）。內容原封不動，請先下載原檔，再決定是否取代。</p>
        <div class="actions">
          <button
            v-if="loaded.status === 'ok'"
            type="button"
            :class="{ primary: slot === featured }"
            :aria-disabled="busy"
            @click="emit('open', slot)"
          >
            {{ action }}
          </button>
          <KeepCopy v-if="full" :loaded="loaded">{{ loaded.status === 'ok' ? '下載備份' : '下載原檔' }}</KeepCopy>
          <button v-if="loaded.status === 'corrupt'" type="button" @click="emit('reload', slot)">重試</button>
          <!-- An empty slot can be filled directly; anything that would replace a chronicle takes one more step. -->
          <component :is="full ? 'details' : 'div'" class="manage">
            <summary v-if="full">管理存檔</summary>
            <div class="actions">
              <label class="file">
                匯入備份
                <input type="file" accept="application/json,.json" @change="choose(slot, $event)" />
              </label>
              <button v-if="full" type="button" :aria-disabled="busy" @click="emit('clear', slot)">清成空卷</button>
            </div>
            <template v-if="full">
              <p class="hint">{{ MOVING }}</p>
              <p class="hint">{{ RETURNING }}</p>
            </template>
          </component>
        </div>
      </template>
      <p v-if="refusal?.slot === slot" class="fault" role="alert">
        沒有匯入：{{ REFUSALS[refusal.code] }}（{{ refusal.code }}）。這一卷沒有變動。
      </p>
    </section>
    <button v-if="comparable" type="button" @click="emit('compare')">比較兩卷</button>
    <p class="hint">可以隨時停下。進度留在這個瀏覽器。清除網站資料會一併刪除，記得下載備份。</p>
    <details v-if="!cards.some((card) => card.full)">
      <summary>換了手機怎麼辦？</summary>
      <p>{{ MOVING }}</p>
      <p>{{ RETURNING }}</p>
    </details>
  </div>
</template>
