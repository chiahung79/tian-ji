<script setup lang="ts">
import type { View } from '../domain/chronicle.ts'
import { ringOf } from './river.ts'

const props = withDefaults(
  defineProps<{
    view: Pick<View, 'marks' | 'echoes' | 'ending'>
    /** Landmark of an option being weighed. It is sketched, never inked. */
    preview?: string | null
    /** Landmark of the decision saved a moment ago. */
    fresh?: string | null
    crop?: string
  }>(),
  { preview: null, fresh: null, crop: '0 0 640 600' },
)
const has = (id: string) => props.view.marks.includes(id)
const heard = (id: string) => props.view.echoes.includes(id)
const shown = (id: string) => has(id) || props.preview === id
const layer = (id: string) => `${has(id) ? 'mark' : 'preview'}-${id}`
const tone = (id: string) => ({ inked: props.fresh === id, preview: !has(id) })
const RIVER = 'M-30 60C90 66 130 130 240 122C360 112 446 132 432 226C418 312 254 288 216 376C186 456 330 492 430 482C520 472 590 504 680 524'
const BRANCH = 'M88 84C34 150 40 300 206 392'
</script>

<template>
  <svg class="river" :viewBox="crop" aria-hidden="true" focusable="false">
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
    <g v-if="has('01A')" class="water" :class="tone('01A')" data-layer="mark-01A">
      <path :d="BRANCH" stroke-width="30" class="edge" />
      <path :d="BRANCH" stroke-width="26" class="body" />
      <path :d="BRANCH" stroke-width="11" class="edge thin" />
      <path :d="BRANCH" stroke-width="9" class="body" />
    </g>
    <g v-else class="dry" :class="{ lit: preview === '01A' }" :data-layer="preview === '01A' ? 'preview-01A' : null">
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
      <path d="M150 344V308M144 319Q150 325 156 319M144 324Q150 330 156 324M156 324Q165 334 158 346" />
      <g class="names">
        <text x="92" y="42">上游</text>
        <text x="268" y="62">北岸</text>
        <text x="4" y="142">舊汊</text>
        <text x="584" y="578">下游</text>
      </g>
    </g>

    <!-- The medicine cart waits with its lamp on the far bank until there is a bridge -->
    <g class="lamp" :transform="has('01B') ? 'translate(262 196)' : 'translate(184 56)'">
      <path d="M0 0V-20M-5 -20H5V-30H-5ZM0 -30V-34" />
      <circle cy="-25" r="2.6" class="solid" />
      <use v-if="!has('01B')" href="#cart" x="-24" y="2" />
    </g>

    <!-- Once 01 is settled, a corner of paper shows in the warehouse door -->
    <path v-if="view.marks.length" d="M487 373L498 361L503 373Z" class="paper" />

    <!-- Layer 5: traces of confirmed choices, one group per option; a preview draws the same lines dashed -->
    <g class="traces">
      <g v-if="has('01A')" :class="tone('01A')">
        <use href="#reed" x="36" y="190" /><use href="#reed" x="50" y="206" /><use href="#reed" x="88" y="214" />
        <use href="#reed" x="78" y="312" /><use href="#reed" x="94" y="326" />
      </g>
      <g v-if="shown('01B')" :class="tone('01B')" :data-layer="layer('01B')">
        <path :d="has('01B') ? 'M218 60V186M238 60V186' : 'M218 78V172M238 78V172'" stroke-width="3" />
        <template v-if="has('01B')">
          <path d="M214 78H242M214 90H242M214 102H242M214 114H242M214 126H242M214 138H242M214 150H242M214 162H242" />
          <path d="M223 54V28M233 54V28M223 192V238M233 192V238" stroke-dasharray="5 4" />
          <use v-if="!heard('01B')" href="#cart" x="227" y="136" class="on-water" />
          <path d="M48 196l-6 -12M50 196v-14M52 196l6 -12M44 262l-6 -12M46 262v-14M48 262l6 -12M96 330l-6 -12M98 330v-14M100 330l6 -12" />
        </template>
      </g>
      <g v-if="shown('02A')" :class="tone('02A')" :data-layer="layer('02A')">
        <path d="M514 279V287M519 279V287M524 279V287M529 279V287M534 279V287M539 279V287M544 279V287" stroke-width="2.6" />
        <path d="M556 226Q566 240 562 258M494 226Q484 240 488 258" />
      </g>
      <g v-if="shown('02B')" :class="tone('02B')" :data-layer="layer('02B')">
        <path d="M392 208L468 226M388 232L464 250M396 209V233M408 212V236M420 215V239M432 218V242M444 220V245M456 223V248" />
        <use href="#fish" x="414" y="186" /><use href="#fish" x="440" y="196" /><use href="#fish" x="408" y="262" />
      </g>
      <g v-if="shown('03A')" :class="tone('03A')" :data-layer="layer('03A')">
        <path d="M142 247Q246 232 390 256M142 234Q236 220 304 226" />
        <use href="#cart" x="186" y="236" /><use href="#cart" x="248" y="232" />
      </g>
      <g v-if="shown('03B')" :class="tone('03B')" :data-layer="layer('03B')">
        <path d="M144 254V218M194 254V218M134 220L153 198H185L204 220ZM169 198V190" />
        <path d="M159 227H179V241H159ZM159 227L169 235L179 227" />
      </g>
      <g v-if="shown('04A')" :class="tone('04A')" :data-layer="layer('04A')">
        <path d="M304 424q10 -8 20 0t20 0M316 438q10 -8 20 0t20 0M330 410q9 -7 18 0t18 0M356 452q9 -7 18 0t18 0" stroke-width="2.4" />
        <path d="M450 396Q440 430 470 456" stroke-dasharray="8 5" stroke-width="3" />
        <use href="#stall" x="592" y="418" /><use href="#stall" x="592" y="452" />
      </g>
      <g v-if="shown('04B')" :class="tone('04B')" :data-layer="layer('04B')">
        <path d="M330 448V478M346 448V482M362 448V484M322 448H372M326 460H368" stroke-width="2.6" />
        <path d="M388 478H446L436 494H398ZM416 478V446M416 450L436 470H416" />
        <circle cx="396" cy="468" r="4" class="solid" />
        <path d="M340 432H362V446H340ZM364 432H380V446H364Z" />
      </g>
      <g v-if="shown('05A')" :class="tone('05A')" :data-layer="layer('05A')">
        <path d="M132 520V474Q150 464 168 474Q186 464 204 474V520Q186 510 168 520Q150 510 132 520ZM168 474V520" />
        <path d="M142 482V506M150 480V504M158 481V505M178 481V505M186 480V504M194 482V506" stroke-width="1.6" />
      </g>
      <g v-if="shown('05B')" :class="tone('05B')" :data-layer="layer('05B')">
        <path d="M132 512Q168 486 214 508Q236 522 206 530Q160 538 132 512Z" />
        <use href="#reed" x="150" y="510" /><use href="#reed" x="164" y="504" /><use href="#reed" x="208" y="512" />
        <g v-if="view.ending" data-layer="grown-05B"><use href="#bird" x="186" y="498" /><use href="#bird" x="226" y="488" /></g>
        <path v-else d="M214 508Q246 500 262 476M206 530Q252 520 276 486" stroke-dasharray="6 4" />
      </g>
      <g v-if="shown('06A')" :class="tone('06A')" :data-layer="layer('06A')">
        <path d="M528 40Q500 80 536 112T512 176T486 218M542 44Q516 82 550 114T526 182T500 224" />
        <path d="M524 40L536 24L548 42" stroke-width="2.6" />
      </g>
      <g v-if="shown('06B')" :class="tone('06B')" :data-layer="layer('06B')">
        <path d="M486 292V214M572 292V214M474 216L500 188H558L584 216ZM529 188V180M480 292H578" stroke-width="2.4" />
        <path d="M494 204H564" />
      </g>
    </g>

    <!-- Layer 6: what the next generation finds, only once its echo is due -->
    <g class="traces found">
      <g v-if="heard('01A')" data-layer="echo-01A">
        <path d="M78 262Q100 284 122 262M82 267Q100 281 118 267M80 260L92 270M120 260L108 270M96 264L104 272" />
        <use href="#bird" x="99" y="246" />
      </g>
      <g v-if="heard('01B')" data-layer="echo-01B">
        <path d="M223.5 60V188M232.5 60V188" stroke-width="3.4" />
        <path d="M204 118H252V127H204ZM212 118v4M220 118v4M228 118v4M236 118v4M244 118v4" class="on-water" />
      </g>
      <g v-if="heard('02A')" data-layer="echo-02A">
        <path d="M508 300H552V330H508ZM515 307V323M523 307V323M531 307V323M539 307V323M546 307V318" class="on-water" />
      </g>
      <g v-if="heard('02B')" data-layer="echo-02B">
        <use href="#fish" x="420" y="274" /><use href="#fish" x="392" y="288" /><use href="#fish" x="362" y="302" />
        <use href="#fish" x="446" y="166" />
      </g>
      <g v-if="heard('03A')" data-layer="echo-03A">
        <path d="M296 262Q288 262 288 270Q288 280 297 280Q306 280 306 270Q306 262 298 262Q302 260 302 255Q302 250 297 250Q292 250 292 255Q292 260 296 262ZM297 250Q298 244 303 243" class="on-water" />
        <path d="M150 243h10M168 241h10M206 238h10M224 238h10M268 238h10M318 241h10M350 245h10" stroke-width="3" />
      </g>
      <g v-if="heard('03B')" data-layer="echo-03B">
        <path d="M196 214L222 204L230 224L204 234ZM196 214L217 220L222 204" class="on-water" />
      </g>
      <g v-if="heard('04A')" data-layer="echo-04A">
        <path d="M462 380Q452 420 486 446M476 372Q468 412 502 436M490 392Q486 412 514 428" stroke-dasharray="3 6" stroke-width="2.6" />
        <path d="M520 424V394M514 402H526M514 410H526" />
      </g>
      <g v-if="heard('04B')" data-layer="echo-04B">
        <circle cx="396" cy="468" r="10" />
        <path d="M396 450V442M382 455L376 449M410 455L416 449M378 468H370M396 486V492" stroke-width="2.4" />
        <path transform="translate(60 -56)" d="M462 474Q472 466 482 474Q492 466 502 474V500Q492 492 482 500Q472 492 462 500ZM482 474V500M467 480H477M467 486H477M487 480H497" class="on-water" />
      </g>
    </g>

    <!-- Layer 7: only while a choice is weighed, the ground both sides would share -->
    <g v-if="preview?.startsWith('03')" class="traces preview" data-layer="weigh-03">
      <path d="M136 250H202M136 230H202M144 254V226M194 254V226" />
      <circle cx="144" cy="240" r="8" /><circle cx="194" cy="240" r="8" />
    </g>
    <g v-if="preview?.startsWith('04')" class="traces preview" data-layer="weigh-04">
      <use href="#stall" x="466" y="416" /><use href="#stall" x="500" y="424" />
      <path d="M300 412H436M300 406V418M436 406V418M312 424L334 446M334 424L312 446M344 424L366 446M366 424L344 446" />
    </g>

    <!-- Layer 8: the bell answers the decision that was just saved -->
    <g v-if="fresh" :key="fresh" class="ring" :data-layer="`ring-${fresh}`" :transform="`translate(${ringOf(fresh)})`">
      <ellipse rx="26" ry="17" /><ellipse rx="40" ry="27" /><ellipse rx="55" ry="38" />
    </g>
  </svg>
</template>
