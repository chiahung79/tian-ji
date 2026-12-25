<script setup lang="ts">
import { computed } from 'vue'
import { CHOICE_NAMES, disclose, OLD_CASE } from '../content/chapter.ts'
import type { View } from '../domain/chronicle.ts'
import { isTraced, type Inquiry } from '../domain/inquiry.ts'

const props = defineProps<{ view: View; inquiry: Inquiry }>()
const emit = defineEmits<{ trace: [id: string] }>()

const title = computed(() => (props.view.ending ? '六案年表' : '河圖痕跡'))
const rows = computed(() => props.view.marks.map((id) => disclose(id, props.view)))
</script>

<template>
  <section v-show="rows.length" class="trace-list" aria-labelledby="trace-title">
    <h3 id="trace-title">{{ title }}</h3>
    <ol role="list" :aria-label="title">
      <li v-for="row in rows" :key="row.id">
        <button type="button" class="link" @click="emit('trace', row.id)">
          {{ row.id }} {{ CHOICE_NAMES[row.choice] }} {{ row.option.name }}
        </button>
        <span class="when">{{ row.source.era }}，{{ row.source.person }}</span>
        <p>{{ row.trace }}。</p>
        <p v-if="row.grown" class="later">後來：{{ row.grown }}。</p>
        <p v-if="row.witness" class="later">{{ row.witness.era }}：{{ row.witness.later }}。</p>
      </li>
    </ol>
    <p class="annotation">舊案：{{ isTraced(inquiry) ? OLD_CASE.traced : OLD_CASE.open }}</p>
  </section>
</template>
