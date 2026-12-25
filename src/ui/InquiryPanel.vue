<script setup lang="ts">
import { computed, reactive } from 'vue'
import { EVIDENCE, OLD_CASE, THEORY_NAMES } from '../content/chapter.ts'
import { isTraced, THEORIES, unlocked, type Evidence, type Inquiry, type Theory } from '../domain/inquiry.ts'

const props = defineProps<{ inquiry: Inquiry; count: number }>()
const emit = defineEmits<{ read: [id: Evidence]; suppose: [theory: Theory] }>()

const items = computed(() => unlocked(props.count))
const open = reactive(new Set<Evidence>())
// The text shows only once the reading is on record, so a failed save never looks saved.
const shown = (id: Evidence) => open.has(id) && props.inquiry.seen.includes(id)

function toggle(id: Evidence) {
  if (shown(id)) open.delete(id)
  else inspect(id)
}
function inspect(id: Evidence) {
  open.add(id)
  emit('read', id)
}
defineExpose({ inspect })
</script>

<template>
  <section v-if="items.length" class="inquiry" aria-label="查舊案">
    <h3>查舊案：少掉的四根木頭</h3>
    <p>{{ OLD_CASE.charge }}</p>
    <ul role="list">
      <li v-for="id in items" :key="id">
        <button type="button" class="link" :aria-expanded="shown(id)" @click="toggle(id)">
          {{ EVIDENCE[id].name }}<small>{{ inquiry.seen.includes(id) ? '已讀' : '未讀' }}</small>
        </button>
        <p v-if="shown(id)" class="evidence">{{ EVIDENCE[id].text }}</p>
      </li>
    </ul>
    <div class="theories" role="group" aria-label="木料去向的推論">
      <button
        v-for="theory in THEORIES"
        :key="theory"
        type="button"
        :aria-pressed="inquiry.theory === theory"
        @click="emit('suppose', theory)"
      >
        {{ THEORY_NAMES[theory] }}
      </button>
    </div>
    <p class="verdict" role="status">年表註記：{{ isTraced(inquiry) ? OLD_CASE.traced : OLD_CASE.open }}</p>
  </section>
</template>
