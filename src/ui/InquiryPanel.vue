<script setup lang="ts">
import { computed, reactive, shallowRef } from 'vue'
import { EVIDENCE, OLD_CASE, THEORY_NAMES } from '../content/chapter.ts'
import { isTraced, THEORIES, unlocked, type Evidence, type Inquiry, type Theory } from '../domain/inquiry.ts'
import ModalBox from './ModalBox.vue'

const props = defineProps<{ inquiry: Inquiry; count: number; busy: boolean }>()
const emit = defineEmits<{ read: [id: Evidence]; suppose: [theory: Theory] }>()

const items = computed(() => unlocked(props.count))
const known = (id: Evidence) => props.inquiry.seen.includes(id)
const laidOut = shallowRef(false)
const open = reactive(new Set<Evidence>())
// The text shows only once the reading is on record, so a failed save never looks saved.
const shown = (id: Evidence) => open.has(id) && known(id)

function toggle(id: Evidence) {
  if (props.busy) return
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
    <p class="charge"><span v-for="line in OLD_CASE.charge" :key="line">{{ line }}</span></p>
    <ul role="list">
      <li v-for="id in items" :key="id">
        <span v-if="!known(id)">{{ EVIDENCE[id].hint }}</span>
        <button type="button" class="link" :aria-expanded="shown(id)" :aria-disabled="busy" @click="toggle(id)">
          {{ known(id) ? EVIDENCE[id].name : EVIDENCE[id].look }}
          <small>{{ known(id) ? '已讀' : EVIDENCE[id].name }}</small>
        </button>
        <p v-if="shown(id)" class="evidence">{{ EVIDENCE[id].text }}</p>
      </li>
    </ul>
    <!-- First something does not add up, and only then is there someone to believe or doubt. -->
    <template v-if="inquiry.seen.length || inquiry.theory !== 'unsure'">
      <button v-if="inquiry.seen.length" type="button" @click="laidOut = true">攤開已讀證物</button>
      <div class="theories" role="group" aria-label="木料去向的推論">
        <button
          v-for="theory in THEORIES"
          :key="theory"
          type="button"
          :aria-pressed="inquiry.theory === theory"
          :aria-disabled="busy"
          @click="busy || emit('suppose', theory)"
        >
          {{ THEORY_NAMES[theory] }}
        </button>
      </div>
      <p class="hint">{{ OLD_CASE.freedom }}</p>
      <p class="verdict" role="status">年表註記：{{ isTraced(inquiry) ? OLD_CASE.traced : OLD_CASE.open }}</p>
    </template>

    <ModalBox v-if="laidOut" reading class="wide" title="已讀的證物" @close="laidOut = false">
      <ul class="exhibits" role="list">
        <li v-for="id in items.filter(known)" :key="id">
          <h3>{{ EVIDENCE[id].name }}</h3>
          <p class="when">{{ EVIDENCE[id].when }}</p>
          <p class="evidence">{{ EVIDENCE[id].key }}</p>
          <p>{{ EVIDENCE[id].limit }}</p>
        </li>
      </ul>
      <template #actions><button value="close" class="primary">關閉</button></template>
    </ModalBox>
  </section>
</template>
