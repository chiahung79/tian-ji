<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { PREMISE } from '../content/chapter.ts'
import { BACKUP_LIMIT, BackupError, decodeBackup, type BackupCode } from '../storage/backup.ts'
import { emptySave, SLOTS, type Loaded, type Save, type Slot } from '../storage/store.ts'
import CompareBox from './CompareBox.vue'
import { describeSave, downloadSlot, SLOT_NAMES } from './slots.ts'

const props = defineProps<{ slots: Record<Slot, Loaded | null> }>()
const emit = defineEmits<{ open: [slot: Slot]; replace: [slot: Slot, next: Save] }>()

const REFUSALS: Record<BackupCode, string> = {
  TOO_LARGE: '檔案超過 64 KiB',
  BAD_JSON: '檔案不完整，或不是備份檔',
  BAD_FORMAT: '備份內容不符合格式',
  BAD_VERSION: '備份來自不同的章節或版本',
}
const refusal = shallowRef<{ slot: Slot; code: BackupCode } | null>(null)
const comparing = shallowRef(false)

const cards = computed(() =>
  SLOTS.map((slot) => {
    const loaded = props.slots[slot]
    const count = loaded?.status === 'ok' ? loaded.save.moves.length : 0
    const action = count === 6 ? '重看終章' : count ? '續讀' : '開始新卷'
    return { slot, loaded, count, action }
  }),
)
const saves = computed(() => {
  const { s1, s2 } = props.slots
  if (s1?.status !== 'ok' || s2?.status !== 'ok') return null
  return s1.save.moves.length && s2.save.moves.length ? { s1: s1.save, s2: s2.save } : null
})

async function choose(slot: Slot, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  refusal.value = null
  try {
    // Check the size before reading a single byte.
    if (file.size > BACKUP_LIMIT) throw new BackupError('TOO_LARGE')
    emit('replace', slot, decodeBackup(new Uint8Array(await file.arrayBuffer())))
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
    <p class="premise">{{ PREMISE }}</p>
    <section v-for="{ slot, loaded, count, action } in cards" :key="slot" class="slot" :aria-label="SLOT_NAMES[slot]">
      <h2>{{ SLOT_NAMES[slot] }}</h2>
      <template v-if="loaded">
        <p v-if="loaded.status === 'ok'">{{ describeSave(loaded.save) }}</p>
        <p v-else>這一卷的檔案損壞，無法讀取（CORRUPT）。內容原封不動，請先下載原檔，再決定是否取代。</p>
        <div class="actions">
          <button v-if="loaded.status === 'ok'" type="button" class="primary" @click="emit('open', slot)">
            {{ action }}
          </button>
          <button v-if="count || loaded.status === 'corrupt'" type="button" @click="downloadSlot(loaded)">
            {{ loaded.status === 'corrupt' ? '下載原檔' : '下載備份' }}
          </button>
          <label class="file">
            匯入備份
            <input type="file" accept="application/json,.json" @change="choose(slot, $event)" />
          </label>
          <button
            v-if="count || loaded.status === 'corrupt'"
            type="button"
            @click="emit('replace', slot, emptySave())"
          >
            清成空卷
          </button>
        </div>
      </template>
      <p v-if="refusal?.slot === slot" class="fault" role="alert">
        沒有匯入：{{ REFUSALS[refusal.code] }}（{{ refusal.code }}）。這一卷沒有變動。
      </p>
    </section>
    <button v-if="saves" type="button" @click="comparing = true">比較兩卷</button>
    <p class="hint">進度只存在這個瀏覽器。清除網站資料會一併刪除，請定期下載備份。</p>
    <CompareBox v-if="saves && comparing" :saves="saves" @close="comparing = false" />
  </div>
</template>
