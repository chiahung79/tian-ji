<script setup lang="ts">
import { CHOICE_NAMES } from '../content/chapter.ts'
import type { Choice } from '../domain/chronicle.ts'

// The same ochre seal on the map, the echo and the closing review ties each trace to its source.
defineProps<{ turn: number; choice: Choice }>()
</script>

<template>
  <span class="seal" aria-hidden="true">0{{ turn }}<b>{{ CHOICE_NAMES[choice] }}</b></span>
</template>
