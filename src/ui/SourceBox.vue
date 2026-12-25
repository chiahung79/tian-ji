<script setup lang="ts">
import { computed } from 'vue'
import { CASES, CHOICE_NAMES, landmark } from '../content/chapter.ts'
import ModalBox from './ModalBox.vue'

const props = defineProps<{ id: string; echoed: boolean }>()
const emit = defineEmits<{ close: [] }>()
const item = computed(() => landmark(props.id))
const witness = computed(() => CASES[item.value.source.turn + 1])
</script>

<template>
  <ModalBox :title="`第 0${item.source.turn} 案　${item.source.title}`" @close="emit('close')">
    <dl>
      <dt>年代與人物</dt>
      <dd>{{ item.source.era }}，{{ item.source.role }}{{ item.source.person }}</dd>
      <dt>當時的選擇</dt>
      <dd>{{ CHOICE_NAMES[item.choice] }}　{{ item.option.name }}</dd>
      <dt>留下的痕跡</dt>
      <dd>{{ item.option.mark }}</dd>
      <template v-if="echoed && witness">
        <dt>後來的見證</dt>
        <dd>{{ witness.era }}，{{ item.option.later }}</dd>
      </template>
    </dl>
    <template #actions><button value="close" class="primary">關閉</button></template>
  </ModalBox>
</template>
