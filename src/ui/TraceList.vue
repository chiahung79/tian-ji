<script setup lang="ts">
import { computed } from 'vue'
import { CASES, CHOICE_NAMES, landmark } from '../content/chapter.ts'
import type { View } from '../domain/chronicle.ts'

const props = defineProps<{ view: View }>()
const emit = defineEmits<{ trace: [id: string] }>()

const title = computed(() => (props.view.ending ? '六案年表' : '河圖痕跡'))
const rows = computed(() =>
  props.view.marks.map((id) => {
    const item = landmark(id)
    const witness = props.view.echoes.includes(id) ? CASES[item.source.turn + 1]?.era : null
    return { ...item, witness }
  }),
)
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
        <p>{{ row.option.mark }}。</p>
        <p v-if="row.witness" class="later">{{ row.witness }}：{{ row.option.later }}。</p>
      </li>
    </ol>
  </section>
</template>
