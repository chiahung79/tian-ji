<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { AXIS_NAMES, ENDINGS, landmark } from '../content/chapter.ts'
import { reasonOf, type Axis, type Ending, type View } from '../domain/chronicle.ts'
import ScoreList from './ScoreList.vue'
import SealMark from './SealMark.vue'

const props = defineProps<{ view: View; ending: Ending }>()
const emit = defineEmits<{ trace: [id: string] }>()

const copy = computed(() => ENDINGS[props.ending])
const reviews = computed(() => props.view.marks.slice(4).map(landmark))
const reason = computed(() => {
  const { ending } = props
  const { score } = props.view
  if (ending === 'T') return '水脈、通路、記憶各得二分，三方同分。'
  const name = AXIS_NAMES[ending]
  if (reasonOf(score) === 'LEAD') return `${name}獨占最高分。`
  const tied = (Object.keys(AXIS_NAMES) as Axis[]).filter((axis) => score[axis] === score[ending])
  return `${tied.map((axis) => AXIS_NAMES[axis]).join('與')}同為最高分，最後一筆落在${name}。`
})
const heading = useTemplateRef<HTMLElement>('heading')
onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
  <section class="ending" aria-labelledby="ending-title">
    <p class="when">終章</p>
    <h2 id="ending-title" ref="heading" tabindex="-1">{{ copy.title }}</h2>
    <p class="lead">{{ copy.text }}</p>
    <p class="lead">{{ copy.bell }}</p>
    <ul class="reviews" role="list" aria-label="末頁回顧">
      <li v-for="item in reviews" :key="item.id">
        <SealMark :turn="item.source.turn" :choice="item.choice" />
        <p>{{ item.option.later }}。</p>
        <button type="button" class="link" @click="emit('trace', item.id)">追溯第 0{{ item.source.turn }} 案</button>
      </li>
    </ul>
    <ScoreList :score="view.score" />
    <p class="hint">{{ reason }}</p>
  </section>
</template>
