<script setup lang="ts">
import { computed, nextTick, shallowRef, toRaw, useTemplateRef, watch, watchEffect } from 'vue'
import { SIGHTS, TITLE, type Sight } from '../content/chapter.ts'
import { replay, type Choice } from '../domain/chronicle.ts'
import type { Evidence, Theory } from '../domain/inquiry.ts'
import { idbStore } from '../storage/idb.ts'
import { emptySave, type Save, type Slot } from '../storage/store.ts'
import { flow, hush, quiet, strike, wake } from './bell.ts'
import CasePanel from './CasePanel.vue'
import CompareBox from './CompareBox.vue'
import EndingPanel from './EndingPanel.vue'
import FaultNotice from './FaultNotice.vue'
import HomeLink from './HomeLink.vue'
import InquiryPanel from './InquiryPanel.vue'
import ModalBox from './ModalBox.vue'
import NightArt from './NightArt.vue'
import ReplaceBox, { type Replacement } from './ReplaceBox.vue'
import OfflineStatus from './OfflineStatus.vue'
import { skyOf } from './river.ts'
import RiverMap from './RiverMap.vue'
import { createSession } from './session.ts'
import SlotPicker from './SlotPicker.vue'
import { downloadChronicle, downloadSlot, PHASE_NAMES, SLOT_NAMES } from './slots.ts'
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
const looking = shallowRef<Sight | null>(null)
const mapOpen = shallowRef(false)
const comparing = shallowRef(false)
const preview = shallowRef<Choice | null>(null)
/** Kept while one chronicle is open, folded again when it is reopened or another is chosen. */
const scoreOpen = shallowRef(false)
const saves = computed(() => {
  const { s1, s2 } = state.slots
  if (s1?.status !== 'ok' || s2?.status !== 'ok') return null
  return s1.save.moves.length && s2.save.moves.length ? { s1: s1.save, s2: s2.save } : null
})
const replacing = shallowRef<Replacement | null>(null)
const title = useTemplateRef<HTMLElement>('title')
const inquiry = useTemplateRef('inquiry')
const status = computed(() => {
  const phase = held.value && state.phase[held.value.slot]
  if (phase === 'saved') return '已記錄。下次用這個瀏覽器，就能接著讀。'
  return phase ? PHASE_NAMES[phase] : ''
})

const sky = computed(() => (held.value ? skyOf(view.value.count) : 'night'))
watchEffect(() => (document.documentElement.dataset.sky = sky.value))
/** Strokes on the opening sheet. They are play and never recorded. */
const struck = shallowRef(0)
function greet() {
  struck.value += 1
  strike('night')
}
// The bell speaks only for a decision that is on record: never for a preview, a failed write or a loaded chronicle.
watch(() => state.fresh, (id) => id && strike(skyOf(Number(id.slice(1, 2)) - 1)))
watch([sky, quiet], () => flow(held.value ? sky.value : null))

/** The latest request to go somewhere; a slow read for an earlier one no longer moves the page. */
let heading = 0

function enter(slot: Slot) {
  if (state.busy) return
  scoreOpen.value = false
  current.value = slot
  scrollTo({ top: 0 })
}
async function open(slot: Slot) {
  if (state.busy) return
  const mine = ++heading
  await session.load(slot)
  if (mine === heading && state.slots[slot]?.status === 'ok') enter(slot)
}
async function leave() {
  if (state.busy) return
  const mine = ++heading
  await session.loadAll()
  if (mine !== heading) return
  current.value = null
  await nextTick()
  title.value?.focus()
}
async function decide(slot: Slot, choice: Choice) {
  // Deciding after asking to leave means staying to see it recorded.
  heading += 1
  await session.decide(slot, choice)
  // Bring the new trace, or the failure notice, into view on narrow screens.
  scrollTo({ top: 0 })
}
function ask(kind: Replacement['kind'], slot: Slot, next: Save = emptySave()) {
  const current = toRaw(state.slots[slot])
  if (!current || state.busy) return
  heading += 1
  replacing.value = { kind, slot, current, next }
}
async function playAgain(slot: Slot) {
  if (state.busy) return
  await session.load(slot)
  const loaded = state.slots[slot]
  if (loaded?.status === 'ok' && !loaded.save.moves.length) enter(slot)
  else ask('replay', slot)
}
async function settle(confirmed: boolean) {
  const request = replacing.value
  replacing.value = null
  if (!request || !confirmed) return
  const saved = await session.replace(request.slot, request.next, request.current)
  if (saved && request.kind === 'replay') enter(request.slot)
  // The notice about a failure is at the top of the page.
  if (!saved) scrollTo({ top: 0 })
  await keepFocus()
}
async function recover() {
  await state.fault?.recover()
  if (!state.fault) await keepFocus()
}
/** The focused button may be gone after a change; do not leave the keyboard on an empty page body. */
async function keepFocus() {
  await nextTick()
  if (document.activeElement === document.body) title.value?.focus({ preventScroll: true })
}
/** Safari does not focus a button that is clicked, and a closing box gives the focus back only to what had it. */
function pressed({ target }: MouseEvent) {
  wake()
  if (target instanceof Element) target.closest('button')?.focus({ preventScroll: true })
}
async function inspect(id: Evidence) {
  if (state.busy) return
  mapOpen.value = false
  await nextTick()
  inquiry.value?.inspect(id)
  inquiry.value?.$el.scrollIntoView({ block: 'nearest' })
}
const readEvidence = (slot: Slot, id: Evidence) => session.readEvidence(slot, id)
const suppose = (slot: Slot, theory: Theory) => session.setTheory(slot, theory)
</script>

<template>
  <div class="sheet" :class="{ choosing: !held }" @click.capture="pressed">
    <header>
      <h1 ref="title" tabindex="-1">{{ TITLE }}</h1>
      <template v-if="held">
        <p>{{ SLOT_NAMES[held.slot] }}</p>
        <p class="status" role="status">{{ status }}</p>
      </template>
      <button type="button" class="sound" aria-label="聲音" :aria-pressed="!quiet" @click="hush(!quiet)">
        <svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M3.5 9.5v5H7l5 4v-13l-5 4Z" />
          <path :d="quiet ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9q2 3 0 6M18.5 6.5q3.5 5.5 0 11'" />
        </svg>
      </button>
      <button v-if="held" type="button" class="link" :aria-disabled="state.busy" @click="leave">回到選卷</button>
      <HomeLink v-else />
    </header>

    <main>
      <div class="notices">
        <FaultNotice v-if="state.fault" :fault="state.fault" @recover="recover" />
      </div>

      <button v-if="!held" type="button" class="night" aria-label="敲一下鐘" @click="greet">
        <NightArt :struck="struck" />
      </button>
      <RiverMap
        v-else
        class="beside"
        :view="view"
        :seen="held.save.inquiry.seen"
        :exploring="!view.count"
        :preview="preview && `0${view.next}${preview}`"
        :fresh="state.fresh"
        @trace="tracing = $event"
        @inspect="inspect"
        @look="looking = $event"
      />

      <div v-if="held" class="panel">
        <EndingPanel
          v-if="view.ending"
          :view="view"
          :ending="view.ending"
          :moves="held.save.moves"
          :fresh="state.fresh"
          :other="{ slot: other, loaded: state.slots[other] }"
          @trace="tracing = $event"
          @map="mapOpen = true"
          @replay="playAgain(other)"
          @compare="comparing = true"
        >
          <InquiryPanel
            ref="inquiry"
            :inquiry="held.save.inquiry"
            :count="view.count"
            :busy="state.busy"
            @read="readEvidence(held.slot, $event)"
            @suppose="suppose(held.slot, $event)"
          />
        </EndingPanel>
        <CasePanel
          v-else
          :key="view.count"
          v-model:preview="preview"
          v-model:score-open="scoreOpen"
          :view="view"
          :fresh="state.fresh"
          :busy="state.busy"
          @decide="decide(held.slot, $event)"
          @trace="tracing = $event"
          @look="looking = $event"
          @map="mapOpen = true"
        >
          <InquiryPanel
            ref="inquiry"
            :inquiry="held.save.inquiry"
            :count="view.count"
            :busy="state.busy"
            @read="readEvidence(held.slot, $event)"
            @suppose="suppose(held.slot, $event)"
          />
        </CasePanel>
        <div v-if="view.count" class="actions">
          <button type="button" @click="downloadChronicle(held.save)">下載編年史</button>
          <button type="button" @click="downloadSlot(held)">下載備份</button>
        </div>
      </div>
      <SlotPicker
        v-else
        class="panel"
        :slots="state.slots"
        :phase="state.phase"
        :busy="state.busy"
        :comparable="saves !== null"
        @open="open"
        @reload="session.load"
        @clear="ask('clear', $event)"
        @import="(slot, next) => ask('import', slot, next)"
        @compare="comparing = true"
      />

      <TraceList v-if="held" :view="view" :inquiry="held.save.inquiry" @trace="tracing = $event" />
    </main>

    <OfflineStatus />
    <!-- Last on the page: it arrives unasked, and anything below it would slip away from under the player's finger. -->
    <UpdateNotice :busy="state.busy" />

    <ModalBox v-if="mapOpen && held" class="atlas" title="河圖" @close="mapOpen = false">
      <div class="pan">
        <RiverMap
          :view="view"
          :seen="held.save.inquiry.seen"
          :exploring="!view.count"
          @trace="tracing = $event"
          @inspect="inspect"
          @look="looking = $event"
        />
      </div>
      <template #actions><button value="close" class="primary">收起全圖</button></template>
    </ModalBox>
    <SourceBox v-if="tracing" :id="tracing" :view="view" @close="tracing = null" />
    <ModalBox v-if="looking" reading :title="SIGHTS[looking].name" @close="looking = null">
      <p>{{ SIGHTS[looking].text }}</p>
      <blockquote>「{{ SIGHTS[looking].words }}」</blockquote>
      <template #actions><button value="close" class="primary">關閉</button></template>
    </ModalBox>
    <CompareBox v-if="saves && comparing" :saves="saves" @close="comparing = false" />
    <ReplaceBox v-if="replacing" :request="replacing" @close="settle" />
  </div>
</template>
