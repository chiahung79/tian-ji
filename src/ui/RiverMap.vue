<script setup lang="ts">
import { computed } from 'vue'
import { CHOICE_NAMES, EVIDENCE, landmark, SIGHTS, type Sight } from '../content/chapter.ts'
import type { View } from '../domain/chronicle.ts'
import { unlocked, type Evidence } from '../domain/inquiry.ts'
import { at, CLUES, LOOKOUTS, PLACES } from './river.ts'
import RiverArt from './RiverArt.vue'
import SealMark from './SealMark.vue'

const props = withDefaults(
  defineProps<{
    view: View
    seen: readonly Evidence[]
    /** Offers the two things to look at before the first decision. */
    exploring: boolean
    preview?: string | null
    fresh?: string | null
  }>(),
  { preview: null, fresh: null },
)
const emit = defineEmits<{ trace: [id: string]; inspect: [id: Evidence]; look: [sight: Sight] }>()

const places = computed(() =>
  PLACES.map((place, i) => {
    const id = props.view.marks[i]
    return { turn: i + 1, style: at(place), mark: id ? landmark(id) : null }
  }),
)
const evidence = computed(() => unlocked(props.view.count))
const sights = Object.keys(SIGHTS) as Sight[]
</script>

<template>
  <section class="map" aria-label="河圖">
    <RiverArt :view="view" :preview="preview" :fresh="fresh" />
    <template v-for="{ turn, style, mark } in places" :key="turn">
      <button
        v-if="mark"
        type="button"
        class="pin"
        :style="style"
        :aria-label="`${mark.id} ${CHOICE_NAMES[mark.choice]} ${mark.option.name}`"
        @click="emit('trace', mark.id)"
      >
        <SealMark :turn="turn" :choice="mark.choice" />
      </button>
      <span v-else class="pin blank" :style="style" aria-hidden="true"><span>0{{ turn }}</span></span>
    </template>
    <button
      v-for="id in evidence"
      :key="id"
      type="button"
      class="pin clue"
      :class="{ seen: seen.includes(id) }"
      :style="at(CLUES[id])"
      :aria-label="`${EVIDENCE[id].name}${seen.includes(id) ? '，已讀' : ''}`"
      @click="emit('inspect', id)"
    >
      <span>{{ EVIDENCE[id].glyph }}</span>
    </button>
    <template v-if="exploring">
      <button
        v-for="sight in sights"
        :key="sight"
        type="button"
        class="pin sight"
        :style="at(LOOKOUTS[sight])"
        :aria-label="SIGHTS[sight].name"
        @click="emit('look', sight)"
      >
        <span aria-hidden="true">看</span>
      </button>
    </template>
  </section>
</template>
