<script setup lang="ts">
import { computed, nextTick, shallowRef, useTemplateRef } from 'vue'
import { TITLE } from '../content/chapter.ts'
import { replay, type Choice } from '../domain/chronicle.ts'
import { unlocked, type Evidence, type Theory } from '../domain/inquiry.ts'
import { idbStore } from '../storage/idb.ts'
import { emptySave, type Save, type Slot } from '../storage/store.ts'
import CasePanel from './CasePanel.vue'
import EndingPanel from './EndingPanel.vue'
import FaultNotice from './FaultNotice.vue'
import InquiryPanel from './InquiryPanel.vue'
import ReplaceBox from './ReplaceBox.vue'
import OfflineStatus from './OfflineStatus.vue'
import RiverMap from './RiverMap.vue'
import { createSession } from './session.ts'
import SlotPicker from './SlotPicker.vue'
import { downloadChronicle, downloadSlot, SLOT_NAMES } from './slots.ts'
import SourceBox from './SourceBox.vue'
import TraceList from './TraceList.vue'
import UpdateNotice from './UpdateNotice.vue'

const session = createSession(idbStore)
const { state } = session
void session.loadAll()

const current = shallowRef<Slot | null>(null)
const held = computed(() => {
  const loaded = current.value && state.slots[current.value]
  return current.value && loaded?.status === 'ok' ? { slot: current.value, ...loaded } : null
})
const view = computed(() => replay(held.value?.save.moves ?? []))
const other = computed<Slot>(() => (current.value === 's1' ? 's2' : 's1'))
const tracing = shallowRef<string | null>(null)
const replacing = shallowRef<{ slot: Slot; next: Save; play: boolean } | null>(null)
const displaced = computed(() => replacing.value && state.slots[replacing.value.slot])
const title = useTemplateRef<HTMLElement>('title')
const inquiry = useTemplateRef('inquiry')

async function open(slot: Slot) {
  await session.load(slot)
  if (state.slots[slot]?.status === 'ok') current.value = slot
  scrollTo({ top: 0 })
}
async function leave() {
  await session.loadAll()
  current.value = null
  await nextTick()
  title.value?.focus()
}
async function decide(slot: Slot, choice: Choice) {
  await session.decide(slot, choice)
  // Bring the new trace, or the failure notice, into view on narrow screens.
  scrollTo({ top: 0 })
}
async function playAgain(slot: Slot) {
  await session.load(slot)
  const loaded = state.slots[slot]
  if (loaded?.status === 'ok' && !loaded.save.moves.length) await open(slot)
  else if (loaded) replacing.value = { slot, next: emptySave(), play: true }
}
async function settle(confirmed: boolean) {
  const request = replacing.value
  replacing.value = null
  if (!request || !confirmed) return
  const saved = await session.replace(request.slot, request.next)
  if (saved && request.play) await open(request.slot)
}
async function recover() {
  await state.fault?.recover()
  await nextTick()
  // The notice and its focused button are gone; do not leave the keyboard on an empty page body.
  if (!state.fault && document.activeElement === document.body) title.value?.focus({ preventScroll: true })
}
function inspect(id: Evidence) {
  inquiry.value?.inspect(id)
  inquiry.value?.$el.scrollIntoView({ block: 'nearest' })
}
const readEvidence = (slot: Slot, id: Evidence) => session.readEvidence(slot, id)
const suppose = (slot: Slot, theory: Theory) => session.setTheory(slot, theory)
</script>

<template>
  <div class="sheet" :class="{ choosing: !held }">
    <header>
      <h1 ref="title" tabindex="-1">{{ TITLE }}</h1>
      <template v-if="held">
        <p>{{ SLOT_NAMES[held.slot] }}，存檔版本 {{ held.revision }}</p>
        <button type="button" class="link" @click="leave">回到選卷</button>
      </template>
    </header>

    <main>
      <div class="notices">
        <FaultNotice v-if="state.fault" :fault="state.fault" @recover="recover" />
        <UpdateNotice :busy="state.busy" />
      </div>

      <RiverMap
        :marks="view.marks"
        :evidence="unlocked(view.count)"
        :seen="held?.save.inquiry.seen ?? []"
        @trace="tracing = $event"
        @inspect="inspect"
      />

      <div v-if="held" class="panel">
        <EndingPanel v-if="view.ending" :view="view" :ending="view.ending" @trace="tracing = $event" />
        <CasePanel
          v-else
          :key="view.count"
          :view="view"
          @decide="decide(held.slot, $event)"
          @trace="tracing = $event"
        />
        <div class="actions">
          <button v-if="view.ending" type="button" class="primary" @click="playAgain(other)">
            在{{ SLOT_NAMES[other] }}重新開始
          </button>
          <template v-if="view.count">
            <button type="button" @click="downloadChronicle(held.save)">下載編年史</button>
            <button type="button" @click="downloadSlot(held)">下載備份</button>
          </template>
        </div>
        <InquiryPanel
          ref="inquiry"
          :inquiry="held.save.inquiry"
          :count="view.count"
          @read="readEvidence(held.slot, $event)"
          @suppose="suppose(held.slot, $event)"
        />
      </div>
      <SlotPicker
        v-else
        class="panel"
        :slots="state.slots"
        @open="open"
        @replace="(slot, next) => (replacing = { slot, next, play: false })"
      />

      <TraceList v-if="held" :view="view" @trace="tracing = $event" />
    </main>

    <OfflineStatus />

    <SourceBox v-if="tracing" :id="tracing" :echoed="view.echoes.includes(tracing)" @close="tracing = null" />
    <ReplaceBox
      v-if="replacing && displaced"
      :target="replacing.slot"
      :current="displaced"
      :next="replacing.next"
      @close="settle"
    />
  </div>
</template>
