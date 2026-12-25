<script setup lang="ts">
import { onMounted, useId, useTemplateRef } from 'vue'

// Native <dialog> supplies the focus trap, Esc handling and focus return.
defineProps<{
  title: string
  /** Starts at the heading, so a long text is not scrolled down to its close button. */
  reading?: boolean
}>()
const emit = defineEmits<{ close: [answer: string] }>()
const box = useTemplateRef<HTMLDialogElement>('box')
const titleId = useId()
onMounted(() => box.value?.showModal())
</script>

<template>
  <dialog ref="box" :aria-labelledby="titleId" @close="emit('close', box?.returnValue ?? '')">
    <form method="dialog">
      <h2 :id="titleId" tabindex="-1" :autofocus="reading">{{ title }}</h2>
      <slot />
      <div class="actions"><slot name="actions" /></div>
    </form>
  </dialog>
</template>
