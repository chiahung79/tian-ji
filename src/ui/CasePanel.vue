<script setup lang="ts">
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'
import { CASES, CHOICE_NAMES, disclose, FIRST_HINT, NOTE_NOTICE, SIGHTS, type Sight } from '../content/chapter.ts'
import type { Choice, View } from '../domain/chronicle.ts'
import BellMark from './BellMark.vue'
import MapStrip from './MapStrip.vue'
import ModalBox from './ModalBox.vue'
import PersonArt from './PersonArt.vue'
import { lookAt } from './river.ts'
import RiverArt from './RiverArt.vue'
import ScoreList from './ScoreList.vue'
import SealMark from './SealMark.vue'

const props = defineProps<{ view: View; fresh: string | null; busy: boolean }>()
const emit = defineEmits<{ decide: [choice: Choice]; trace: [id: string]; look: [sight: Sight]; map: [] }>()
const preview = defineModel<Choice | null>('preview', { required: true })
const scoreOpen = defineModel<boolean>('scoreOpen', { required: true })

const current = computed(() => CASES[props.view.count])
// The echo that belongs to this decision comes from two decisions earlier.
const echo = computed(() => {
  const id = props.view.count >= 2 ? props.view.echoes.at(-1) : undefined
  return id ? disclose(id, props.view) : null
})
/** Before any echo is due, the last decision still leaves one line to follow. */
const justNow = computed(() => {
  const [id] = props.view.marks
  return id && props.view.count === 1 ? disclose(id, props.view) : null
})
const sights = Object.keys(SIGHTS) as Sight[]
const sketch = shallowRef<Choice>('A')
const SKETCHES: Record<Choice, string> = { A: '退堤', B: '築埠' }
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
    <div class="scene">
      <div class="heading">
        <h2 id="case-title" ref="heading" tabindex="-1">第 0{{ current.turn }} 案　{{ current.title }}</h2>
        <p class="when">{{ current.era }}，{{ current.role }}{{ current.person }}</p>
      </div>
      <PersonArt :who="current.person" />
      <!-- A generation begins: its name stands over the river for a moment. The same words are in the heading. -->
      <p v-if="current.turn % 2 && (fresh || !view.count)" class="era" aria-hidden="true">{{ current.era }}</p>
    </div>

    <section v-if="echo?.witness" class="echo" aria-label="回音">
      <SealMark :turn="echo.source.turn" :choice="echo.choice" />
      <p>{{ echo.witness.later }}。</p>
      <button type="button" class="link" @click="emit('trace', echo.id)">
        回看{{ echo.source.person }}的話，第 0{{ echo.source.turn }} 案
      </button>
    </section>
    <p v-if="justNow" class="just-now">
      {{ justNow.trace }}。
      <button type="button" class="link" @click="emit('trace', justNow.id)">{{ justNow.option.look }}</button>
    </p>

    <MapStrip :view="view" :fresh="fresh" @open="emit('map')" />

    <blockquote>
      <p>「{{ current.speech }}」</p>
    </blockquote>

    <template v-if="!view.count">
      <div class="actions">
        <button v-for="sight in sights" :key="sight" type="button" class="link" @click="emit('look', sight)">
          {{ SIGHTS[sight].look }}
        </button>
      </div>
      <p class="hint">{{ FIRST_HINT }}</p>
    </template>

    <div class="options">
      <button
        v-for="choice in (['A', 'B'] as const)"
        :key="choice"
        type="button"
        :aria-disabled="busy"
        @click="busy || (preview = choice)"
      >
        <span class="glyph">{{ CHOICE_NAMES[choice] }}</span>
        <span class="name">{{ current[choice].name }}</span>
        <span class="cost">{{ current[choice].cost }}。</span>
      </button>
    </div>

    <slot />

    <details>
      <summary>觀象手札</summary>
      <p class="note">{{ current.note }}</p>
      <figure v-if="current.caution">
        <div class="actions">
          <button
            v-for="choice in (['A', 'B'] as const)"
            :key="choice"
            type="button"
            :aria-pressed="sketch === choice"
            @click="sketch = choice"
          >
            {{ SKETCHES[choice] }}
          </button>
        </div>
        <RiverArt :view="view" :preview="`0${current.turn}${sketch}`" :look="lookAt(`0${current.turn}${sketch}`)" />
        <figcaption>{{ current[sketch].cost }}。</figcaption>
      </figure>
      <p class="hint">{{ NOTE_NOTICE }}{{ current.caution }}</p>
    </details>

    <details :open="scoreOpen" @toggle="scoreOpen = ($event.target as HTMLDetailsElement).open">
      <summary>查看河勢</summary>
      <ScoreList :score="view.score" />
    </details>

    <ModalBox
      v-if="preview"
      class="weighing"
      :title="`${CHOICE_NAMES[preview]}：${current[preview].name}`"
      @close="answer"
    >
      <RiverArt :view="view" :preview="`0${current.turn}${preview}`" :look="lookAt(`0${current.turn}${preview}`)" />
      <p>{{ current[preview].cost }}。</p>
      <p class="hint">落筆後，這一案不能再改。</p>
      <template #actions>
        <button value="cancel" autofocus>取消</button>
        <button value="confirm" class="primary toll"><BellMark />確認落筆</button>
      </template>
    </ModalBox>
  </section>
</template>
