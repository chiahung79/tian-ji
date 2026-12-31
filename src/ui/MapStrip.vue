<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { disclose } from '../content/chapter.ts'
import type { View } from '../domain/chronicle.ts'
import { lookAhead, lookAt } from './river.ts'
import RiverArt from './RiverArt.vue'

/** On narrow screens a window on the river lies behind the top of the page; the full map with its targets opens on request. */
const props = defineProps<{ view: View; fresh: string | null }>()
const emit = defineEmits<{ open: [] }>()
const last = computed(() => props.view.marks.at(-1))
// From 03 on the latest trace is told here; at 02 it has its own line above.
const caption = computed(() =>
  last.value && props.view.count > 1 ? `剛留下：${disclose(last.value, props.view).trace}` : '河圖',
)
/** A decision made a moment ago is seen first, then the view moves on to the ground of the next question. */
const look = shallowRef(props.fresh ? lookAt(props.fresh) : lookAhead(props.view.count))
onMounted(() => requestAnimationFrame(() => requestAnimationFrame(() => (look.value = lookAhead(props.view.count)))))
</script>

<template>
  <button type="button" class="strip" @click="emit('open')">
    <RiverArt :view="view" :fresh="fresh" :look="look" />
    <span>{{ caption }} <u>展開全圖</u></span>
  </button>
</template>
