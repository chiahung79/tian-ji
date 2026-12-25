<script setup lang="ts">
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'
import { CASES, CHOICE_NAMES, landmark, NOTE_NOTICE } from '../content/chapter.ts'
import type { Choice, View } from '../domain/chronicle.ts'
import ModalBox from './ModalBox.vue'
import ScoreList from './ScoreList.vue'
import SealMark from './SealMark.vue'

const props = defineProps<{ view: View }>()
const emit = defineEmits<{ decide: [choice: Choice]; trace: [id: string] }>()

const current = computed(() => CASES[props.view.count])
// The echo that belongs to this decision comes from two decisions earlier.
const echo = computed(() => {
  const id = props.view.count >= 2 ? props.view.echoes.at(-1) : undefined
  return id ? landmark(id) : null
})
const preview = shallowRef<Choice | null>(null)
const heading = useTemplateRef<HTMLElement>('heading')

onMounted(() => heading.value?.focus({ preventScroll: true }))

function answer(value: string) {
  const choice = preview.value
  preview.value = null
  if (choice && value === 'confirm') emit('decide', choice)
}
</script>

<template>
  <section v-if="current" class="case" aria-labelledby="case-title">
    <h2 id="case-title" ref="heading" tabindex="-1">第 0{{ current.turn }} 案　{{ current.title }}</h2>
    <p class="when">{{ current.era }}，{{ current.role }}{{ current.person }}</p>

    <section v-if="echo" class="echo" aria-label="回音">
      <SealMark :turn="echo.source.turn" :choice="echo.choice" />
      <p>{{ echo.option.later }}。</p>
      <button type="button" class="link" @click="emit('trace', echo.id)">追溯第 0{{ echo.source.turn }} 案</button>
    </section>

    <blockquote>
      <p>「{{ current.speech }}」</p>
    </blockquote>

    <div class="options">
      <button
        v-for="choice in (['A', 'B'] as const)"
        :key="choice"
        type="button"
        @click="preview = choice"
      >
        <span class="glyph">{{ CHOICE_NAMES[choice] }}</span>
        <span class="name">{{ current[choice].name }}</span>
        <span class="cost">{{ current[choice].cost }}</span>
      </button>
    </div>

    <details>
      <summary>觀象手札</summary>
      <p class="note">{{ current.note }}</p>
      <p class="hint">{{ NOTE_NOTICE }}</p>
    </details>

    <ScoreList :score="view.score" />

    <ModalBox v-if="preview" :title="`${CHOICE_NAMES[preview]}：${current[preview].name}`" @close="answer">
      <p>{{ current[preview].cost }}。</p>
      <p class="hint">落筆後，這一案不能再改。</p>
      <template #actions>
        <button value="cancel">取消</button>
        <button value="confirm" class="primary">確認落筆</button>
      </template>
    </ModalBox>
  </section>
</template>
