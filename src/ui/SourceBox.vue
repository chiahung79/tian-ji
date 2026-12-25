<script setup lang="ts">
import { computed } from 'vue'
import { CHOICE_NAMES, disclose } from '../content/chapter.ts'
import type { View } from '../domain/chronicle.ts'
import ModalBox from './ModalBox.vue'

const props = defineProps<{ id: string; view: View }>()
const emit = defineEmits<{ close: [] }>()
const item = computed(() => disclose(props.id, props.view))
</script>

<template>
  <ModalBox reading :title="`第 0${item.source.turn} 案　${item.source.title}`" @close="emit('close')">
    <p class="when">{{ item.source.era }}，{{ item.source.role }}{{ item.source.person }}</p>
    <blockquote>「{{ item.source.speech }}」</blockquote>
    <dl>
      <dt>當時的選擇</dt>
      <dd>{{ CHOICE_NAMES[item.choice] }}　{{ item.option.name }}。{{ item.option.cost }}。</dd>
      <dt>放下的另一邊</dt>
      <dd>{{ CHOICE_NAMES[item.other.choice] }}　{{ item.other.option.name }}。{{ item.other.option.cost }}。</dd>
      <dt>留下的痕跡</dt>
      <dd>{{ item.trace }}。</dd>
      <template v-if="item.grown">
        <dt>後來</dt>
        <dd>{{ item.grown }}。</dd>
      </template>
      <template v-if="item.witness">
        <dt>後來的見證</dt>
        <dd>
          {{ item.witness.era }}，{{ item.witness.later }}。
          <p class="witness">{{ item.witness.person }}「{{ item.witness.words }}」</p>
        </dd>
      </template>
    </dl>
    <template #actions><button value="close" class="primary">關閉</button></template>
  </ModalBox>
</template>
