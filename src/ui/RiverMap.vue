<script setup lang="ts">
import { computed } from 'vue'
import { CHOICE_NAMES, EVIDENCE, landmark } from '../content/chapter.ts'
import type { Evidence } from '../domain/inquiry.ts'
import SealMark from './SealMark.vue'

const props = defineProps<{ marks: readonly string[]; evidence: readonly Evidence[]; seen: readonly Evidence[] }>()
const emit = defineEmits<{ trace: [id: string]; inspect: [id: Evidence] }>()

/** Fixed bearings in the 640 x 600 drawing. They never move, whichever option is chosen. */
const PLACES = [
  [128, 172],
  [590, 262],
  [330, 218],
  [404, 408],
  [84, 500],
  [588, 140],
] as const
const CLUES: Record<Evidence, readonly [number, number]> = {
  ledger: [536, 372],
  log: [302, 336],
  rubbing: [404, 46],
}

const at = ([x, y]: readonly [number, number]) => ({ left: `${x / 6.4}%`, top: `${y / 6}%` })
const has = (id: string) => props.marks.includes(id)
const places = computed(() =>
  PLACES.map((place, i) => {
    const id = props.marks[i]
    return { turn: i + 1, style: at(place), mark: id ? landmark(id) : null }
  }),
)
const RIVER = 'M-30 60C90 66 130 130 240 122C360 112 446 132 432 226C418 312 254 288 216 376C186 456 330 492 430 482C520 472 590 504 680 524'
const BRANCH = 'M88 84C34 150 40 300 206 392'
</script>

<template>
  <section class="map" aria-label="河圖">
    <svg viewBox="0 0 640 600" aria-hidden="true" focusable="false">
      <defs>
        <g id="reed">
          <path d="M0 0V-24M0 -6Q7 -10 10 -20M0 -9Q-7 -13 -9 -22" />
          <ellipse cx="0" cy="-29" rx="2" ry="5.5" class="solid" />
        </g>
        <path id="stall" d="M-13 0V-11M13 0V-11M-17 -11L-10 -22H10L17 -11Z" />
        <g id="cart">
          <path d="M-13 -7V-19H11V-7ZM11 -10H20" />
          <circle cx="-7" cy="-4" r="4.5" /><circle cx="5" cy="-4" r="4.5" />
        </g>
        <path id="fish" d="M-8 0Q1 -8 10 0Q1 8 -8 0L-14 -5V5Z" />
        <path id="bird" d="M-12 -1Q-3 -11 6 -5Q11 -12 7 -19L14 -17M6 -5Q3 4 -12 -1M-3 2V11M1 2V11" />
      </defs>

      <!-- Layer 1: hills and banks, always present -->
      <g class="land">
        <path d="M452 74L498 14L526 50L556 -4L604 62L650 20" />
        <path d="M498 14L492 44M498 14L508 40M556 -4L548 34M556 -4L570 32" />
        <path d="M-10 296L22 262L48 292L70 270" />
        <path d="M120 262Q236 244 388 268" />
        <path d="M132 262l-4 9M156 259l-4 9M180 256l-3 9M204 255l-3 9M228 254l-2 9M252 254l-2 9M276 256l-1 9M300 258l-1 9M324 260v9M348 263v9M372 266v9" />
        <path d="M300 430Q352 366 470 400T600 440" class="faint" />
        <path d="M318 442Q366 390 462 416T572 446" class="faint" />
        <path d="M-10 420Q90 420 128 470T300 560T560 600" class="faint" />
      </g>

      <!-- Layer 2: the old branch, dry until 01A -->
      <g v-if="has('01A')" class="water inked">
        <path :d="BRANCH" stroke-width="30" class="edge" />
        <path :d="BRANCH" stroke-width="26" class="body" />
        <path :d="BRANCH" stroke-width="11" class="edge thin" />
        <path :d="BRANCH" stroke-width="9" class="body" />
      </g>
      <g v-else class="dry">
        <path :d="BRANCH" stroke-width="26" class="edge" stroke-dasharray="7 7" />
        <path :d="BRANCH" stroke-width="23" class="body" />
      </g>

      <!-- Layer 3: the main river, drawn as nested water lines -->
      <g class="water">
        <path :d="RIVER" stroke-width="72" class="edge" />
        <path :d="RIVER" stroke-width="67" class="body" />
        <path :d="RIVER" stroke-width="49" class="edge thin" />
        <path :d="RIVER" stroke-width="46.5" class="body" />
        <path :d="RIVER" stroke-width="27" class="edge thin" />
        <path :d="RIVER" stroke-width="25" class="body" />
        <path :d="RIVER" stroke-width="1.4" class="edge thin" />
      </g>

      <!-- Layer 4: landmarks every generation shares -->
      <g class="land">
        <path d="M208 70h40v11h-40zM208 170h40v11h-40z" />
        <path d="M502 290H556M510 290V276H548V290" />
        <path d="M514 274Q520 264 520 246Q520 226 529 226Q538 226 538 246Q538 264 544 274ZM529 226V219M524 219H534" />
        <path d="M476 372V344H518V372ZM470 346L497 328L524 346M490 372V356H504V372" />
        <path d="M322 60V36H372V60M314 38L330 22H364L380 38Z" />
        <path d="M244 344Q240 316 254 312Q268 314 266 344ZM248 326H262M247 334H263" />
        <g class="names">
          <text x="92" y="42">上游</text>
          <text x="268" y="62">北岸</text>
          <text x="94" y="246">舊汊</text>
          <text x="584" y="578">下游</text>
        </g>
      </g>

      <!-- Layer 5: traces of confirmed choices, one group per option -->
      <g class="traces">
        <g v-if="has('01A')" class="inked">
          <use href="#reed" x="36" y="190" /><use href="#reed" x="50" y="206" /><use href="#reed" x="88" y="214" />
          <use href="#reed" x="78" y="312" /><use href="#reed" x="94" y="326" />
        </g>
        <g v-if="has('01B')" class="inked">
          <path d="M218 60V186M238 60V186" stroke-width="3" />
          <path d="M214 78H242M214 90H242M214 102H242M214 114H242M214 126H242M214 138H242M214 150H242M214 162H242" />
          <path d="M223 54V28M233 54V28M223 192V238M233 192V238" stroke-dasharray="5 4" />
          <use href="#cart" x="227" y="136" class="on-water" />
          <path d="M48 196l-6 -12M50 196v-14M52 196l6 -12M44 262l-6 -12M46 262v-14M48 262l6 -12M96 330l-6 -12M98 330v-14M100 330l6 -12" />
        </g>
        <g v-if="has('02A')" class="inked">
          <path d="M514 279V287M519 279V287M524 279V287M529 279V287M534 279V287M539 279V287M544 279V287" stroke-width="2.6" />
          <path d="M556 226Q566 240 562 258M494 226Q484 240 488 258" />
        </g>
        <g v-if="has('02B')" class="inked">
          <path d="M392 208L468 226M388 232L464 250M396 209V233M408 212V236M420 215V239M432 218V242M444 220V245M456 223V248" />
          <use href="#fish" x="414" y="186" /><use href="#fish" x="440" y="196" /><use href="#fish" x="408" y="262" />
        </g>
        <g v-if="has('03A')" class="inked">
          <path d="M142 247Q246 232 390 256M142 234Q236 220 304 226" />
          <use href="#cart" x="186" y="236" /><use href="#cart" x="248" y="232" />
        </g>
        <g v-if="has('03B')" class="inked">
          <path d="M144 254V218M194 254V218M134 220L153 198H185L204 220ZM169 198V190" />
          <path d="M159 227H179V241H159ZM159 227L169 235L179 227" />
        </g>
        <g v-if="has('04A')" class="inked">
          <path d="M304 424q10 -8 20 0t20 0M316 438q10 -8 20 0t20 0M330 410q9 -7 18 0t18 0M356 452q9 -7 18 0t18 0" stroke-width="2.4" />
          <path d="M450 396Q440 430 470 456" stroke-dasharray="8 5" stroke-width="3" />
          <use href="#stall" x="592" y="418" /><use href="#stall" x="592" y="452" />
        </g>
        <g v-if="has('04B')" class="inked">
          <path d="M330 448V478M346 448V482M362 448V484M322 448H372M326 460H368" stroke-width="2.6" />
          <path d="M388 478H446L436 494H398ZM416 478V446M416 450L436 470H416" />
          <circle cx="396" cy="468" r="4" class="solid" />
          <path d="M340 432H362V446H340ZM364 432H380V446H364Z" />
        </g>
        <g v-if="has('05A')" class="inked">
          <path d="M132 520V474Q150 464 168 474Q186 464 204 474V520Q186 510 168 520Q150 510 132 520ZM168 474V520" />
          <path d="M142 482V506M150 480V504M158 481V505M178 481V505M186 480V504M194 482V506" stroke-width="1.6" />
        </g>
        <g v-if="has('05B')" class="inked">
          <path d="M132 512Q168 486 214 508Q236 522 206 530Q160 538 132 512Z" />
          <use href="#reed" x="150" y="510" /><use href="#reed" x="164" y="504" /><use href="#reed" x="208" y="512" />
          <use href="#bird" x="186" y="498" /><use href="#bird" x="226" y="488" />
        </g>
        <g v-if="has('06A')" class="inked">
          <path d="M528 40Q500 80 536 112T512 176T486 218M542 44Q516 82 550 114T526 182T500 224" />
          <path d="M524 40L536 24L548 42" stroke-width="2.6" />
        </g>
        <g v-if="has('06B')" class="inked">
          <path d="M486 292V214M572 292V214M474 216L500 188H558L584 216ZM529 188V180M480 292H578" stroke-width="2.4" />
          <path d="M494 204H564" />
        </g>
      </g>
    </svg>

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
      :aria-label="`${EVIDENCE[id].name}，${seen.includes(id) ? '已讀' : '未讀'}`"
      @click="emit('inspect', id)"
    >
      <span>{{ EVIDENCE[id].glyph }}</span>
    </button>
  </section>
</template>
