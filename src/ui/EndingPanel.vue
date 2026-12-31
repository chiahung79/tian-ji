<script setup lang="ts">
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'
import { AXIS_NAMES, disclose, ENDINGS, QUESTIONS, RULE } from '../content/chapter.ts'
import { epilogue } from '../content/epilogue.ts'
import { reasonOf, votes, type Axis, type Ending, type Move, type View } from '../domain/chronicle.ts'
import type { Loaded, Slot } from '../storage/store.ts'
import HomeLink from './HomeLink.vue'
import MapStrip from './MapStrip.vue'
import { paint } from './picture.ts'
import ScoreList from './ScoreList.vue'
import SealMark from './SealMark.vue'
import { download, SLOT_NAMES } from './slots.ts'

const props = defineProps<{
  view: View
  ending: Ending
  moves: readonly Move[]
  fresh: string | null
  other: { slot: Slot; loaded: Loaded | null }
}>()
const emit = defineEmits<{ trace: [id: string]; map: []; replay: []; compare: [] }>()

const copy = computed(() => ENDINGS[props.ending])
const records = computed(() => props.view.marks.map((id) => disclose(id, props.view)))
const axes = computed(() => votes(props.moves))
const question = computed(() => QUESTIONS[props.moves[0]?.choice ?? 'A'])
const elsewhere = computed(() => {
  const { loaded } = props.other
  if (loaded?.status !== 'ok') return 'unreadable'
  return loaded.save.moves.length ? 'used' : 'blank'
})
const reason = computed(() => {
  const { ending } = props
  const { score } = props.view
  if (ending === 'T') return '水脈、通路、記憶各得二分，三方同分。'
  const name = AXIS_NAMES[ending]
  if (reasonOf(score) === 'LEAD') return `${name}獨占最高分。`
  const tied = (Object.keys(AXIS_NAMES) as Axis[]).filter((axis) => score[axis] === score[ending])
  return `${tied.map((axis) => AXIS_NAMES[axis]).join('與')}同為最高分，最後一筆落在${name}。`
})
/** The last attempt to make a picture did not work. */
const unpainted = shallowRef(false)
async function keep() {
  try {
    // The whole river stands on the page at every width, on narrow screens out of sight
    const river = document.querySelector<SVGElement>('.map.beside .river')
    if (!river) throw new Error('No river')
    download('duchuan-river.png', await paint(river, props.ending, props.view.marks), 'image/png')
    unpainted.value = false
  } catch {
    unpainted.value = true
  }
}
const heading = useTemplateRef<HTMLElement>('heading')
onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
  <section class="ending" aria-labelledby="ending-title">
    <div class="scene">
      <div class="heading">
        <p class="when">終章</p>
        <h2 id="ending-title" ref="heading" tabindex="-1">{{ copy.title }}</h2>
      </div>
    </div>
    <div class="closing">
      <p v-for="line in epilogue(view)" :key="line">{{ line }}</p>
      <p>{{ copy.bell }}</p>
    </div>
    <ul class="reviews" role="list" aria-label="末頁回顧">
      <li v-for="item in records.slice(4)" :key="item.id">
        <SealMark :turn="item.source.turn" :choice="item.choice" />
        <p>{{ item.option.later }}。</p>
        <button type="button" class="link" @click="emit('trace', item.id)">
          回看{{ item.source.person }}的話，第 0{{ item.source.turn }} 案
        </button>
      </li>
    </ul>
    <MapStrip :view="view" :fresh="fresh" @open="emit('map')" />

    <div class="keep">
      <button type="button" @click="keep">存下這條河</button>
      <p v-if="unpainted" class="fault" role="alert">這次沒有畫成，請再試一次。這一卷沒有變動。</p>
    </div>

    <section class="invite" aria-label="另一條路">
      <p class="question">{{ question }}</p>
      <template v-if="elsewhere === 'blank'">
        <p>這一卷會留下。另一卷，從大水剛退的那天開始。</p>
        <button type="button" class="primary" @click="emit('replay')">
          在{{ SLOT_NAMES[other.slot] }}重新開始
        </button>
      </template>
      <template v-else-if="elsewhere === 'used'">
        <div class="actions">
          <button type="button" class="primary" @click="emit('compare')">比較兩卷</button>
          <button type="button" @click="emit('replay')">在{{ SLOT_NAMES[other.slot] }}重新開始</button>
        </div>
        <p class="hint">{{ SLOT_NAMES[other.slot] }}已有內容。重新開始會取代它，動手前會再問一次，也可以先備份。</p>
      </template>
      <p v-else>{{ SLOT_NAMES[other.slot] }}現在讀不到，不能在那裡重新開始。這一卷不受影響，請回到選卷處理。</p>
      <HomeLink />
    </section>

    <section class="why" aria-labelledby="why-title">
      <h3 id="why-title">為何走到這裡</h3>
      <p v-for="line in RULE" :key="line">{{ line }}</p>
      <ol role="list" aria-label="六筆去向">
        <li v-for="(item, i) in records" :key="item.id">
          第 0{{ item.source.turn }} 案　{{ item.option.name }} <b>{{ AXIS_NAMES[axes[i] ?? 'W'] }}</b>
        </li>
      </ol>
      <ScoreList :score="view.score" />
      <p>{{ reason }}</p>
    </section>

    <slot />
  </section>
</template>
