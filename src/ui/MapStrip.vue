<script setup lang="ts">
import { computed } from 'vue'
import { disclose } from '../content/chapter.ts'
import type { View } from '../domain/chronicle.ts'
import { cropAt } from './river.ts'
import RiverArt from './RiverArt.vue'

/** On narrow screens a slice of the river gives the bearings; the full map with its targets opens on request. */
const props = defineProps<{ view: View; fresh: string | null }>()
const emit = defineEmits<{ open: [] }>()
const last = computed(() => props.view.marks.at(-1))
// From 03 on the latest trace is told here; at 02 it has its own line above.
const caption = computed(() =>
  last.value && props.view.count > 1 ? `剛留下：${disclose(last.value, props.view).trace}` : '河圖',
)
</script>

<template>
  <button type="button" class="strip" @click="emit('open')">
    <RiverArt :view="view" :fresh="fresh" :crop="cropAt(last, 170)" />
    <span>{{ caption }} <u>展開全圖</u></span>
  </button>
</template>
