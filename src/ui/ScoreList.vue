<script setup lang="ts">
import { AXIS_NAMES } from '../content/chapter.ts'
import type { Axis } from '../domain/chronicle.ts'

defineProps<{ score: Record<Axis, number> }>()
const axes = Object.keys(AXIS_NAMES) as Axis[]
</script>

<template>
  <ul class="score" role="list" aria-label="河勢">
    <li v-for="axis in axes" :key="axis">
      {{ AXIS_NAMES[axis] }} <b>{{ score[axis] }}</b>
    </li>
  </ul>
</template>
