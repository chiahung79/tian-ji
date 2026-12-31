<script setup lang="ts">
import { computed, useId } from 'vue'
import type { View } from '../domain/chronicle.ts'
import { vRest } from './rest.ts'
import { spotOf, type Look } from './river.ts'

const props = withDefaults(
  defineProps<{
    view: Pick<View, 'marks' | 'echoes' | 'ending'>
    /** Landmark of an option being weighed. It is sketched, never inked. */
    preview?: string | null
    /** Landmark of the decision saved a moment ago. */
    fresh?: string | null
    /** Part of the drawing to show. Without it the whole sheet is shown, names included. */
    look?: Look | null
  }>(),
  { preview: null, fresh: null, look: null },
)
const mist = useId()
const has = (id: string) => props.view.marks.includes(id)
const heard = (id: string) => props.view.echoes.includes(id)
const shown = (id: string) => has(id) || props.preview === id
const layer = (id: string) => `${has(id) ? 'mark' : 'preview'}-${id}`
const tone = (id: string) => ({ inked: props.fresh === id, preview: !has(id) })

/** The frame is 400 x 300. What matters stands at its middle, between the words laid over the top and the foot. */
const camera = computed(() => {
  if (!props.look) return undefined
  const { x, y, w } = props.look
  const scale = 400 / w
  const height = 300 / scale
  const left = Math.min(Math.max(x - w / 2, 0), 640 - w)
  const top = Math.min(Math.max(y - height * 0.52, 0), 600 - height)
  return { transform: `scale(${scale}) translate(${-left}px, ${-top}px)` }
})

const RIVER = 'M-30 60C90 66 130 130 240 122C360 112 446 132 432 226C418 312 254 288 216 376C186 456 330 492 430 482C520 472 590 504 680 524'
const BRANCH = 'M88 84C34 150 40 300 206 392'
const PINES = [[610, 206, 1], [630, 198, 0.8], [620, 226, 0.75], [16, 336, 0.9], [34, 346, 1.1], [58, 336, 0.8], [98, 326, 0.8], [596, 334, 0.8], [634, 336, 1], [438, 70, 0.7]] as const
const TREES = [[330, 566, 1], [354, 578, 0.8], [476, 566, 1], [498, 578, 0.8], [540, 584, 0.9], [262, 572, 0.7], [574, 398, 0.8], [634, 398, 0.9]] as const
const HOUSES = [[598, 372, 1], [622, 366, 0.9], [404, 572, 1], [432, 580, 0.85]] as const
</script>

<template>
  <svg v-rest class="river" :viewBox="look ? '0 0 400 300' : '0 0 640 600'" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="mist" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" class="near" /><stop offset="1" class="far" />
      </linearGradient>
      <g id="reed">
        <path d="M0 0V-24M0 -6Q7 -10 10 -20M0 -9Q-7 -13 -9 -22" class="stem" />
        <ellipse cx="0" cy="-29" rx="2.4" ry="6" class="plume" /><ellipse cx="10" cy="-22" rx="1.7" ry="4" class="plume" />
      </g>
      <g id="pine">
        <path d="M0 0V-12" class="trunk" />
        <path d="M-12 -7Q0 -13 12 -7L6 -16H9L3 -25H5L0 -35L-5 -25H-3L-9 -16H-6Z" class="pine" />
      </g>
      <g id="tree">
        <path d="M0 0V-14M0 -8L5 -14" class="trunk" />
        <path d="M-12 -14Q-16 -24 -7 -27Q-4 -37 5 -32Q15 -31 12 -21Q14 -12 4 -13Q-4 -8 -12 -14Z" class="leaf" />
      </g>
      <g id="house">
        <path d="M-11 0V-12H11V0Z" class="wall" /><path d="M-15 -11L-8 -21H8L15 -11Z" class="roof" /><path d="M-4 -9H2V-3H-4Z" class="window" />
      </g>
      <g id="stall">
        <path d="M-13 0V-11M13 0V-11" class="post" /><path d="M-17 -11L-10 -22H10L17 -11Z" class="cloth" /><path d="M-11 -4H11V0H-11Z" class="wood" />
      </g>
      <g id="cart">
        <path d="M-14 -7V-20H11V-7Z" class="cloth" /><path d="M11 -10H21" class="post" />
        <circle cx="-7" cy="-4" r="4.6" class="wood" /><circle cx="5" cy="-4" r="4.6" class="wood" />
      </g>
      <path id="fish" d="M-8 0Q1 -8 10 0Q1 8 -8 0L-14 -5V5Z" class="scale" />
      <g id="bird">
        <path d="M-3 2V11M1 2V11" class="post" /><path d="M-12 -1Q-3 -11 6 -5Q11 -12 7 -19L14 -17M6 -5Q3 4 -12 -1Z" class="feather" />
      </g>
      <g id="boat">
        <path d="M-24 -6Q0 4 26 -8L19 5H-16Z" class="hull" /><path d="M-10 -5Q-9 -17 2 -17Q12 -17 13 -6Z" class="cloth" /><path d="M20 -8L27 -26" class="post" />
      </g>
    </defs>

    <g class="camera" :style="camera">
      <!-- Layer 1: ground, fields, hills and everything that grows, always present -->
      <rect width="640" height="600" class="ground" />
      <path d="M-10 -10H650V110Q560 140 500 104Q440 66 330 74Q214 88 140 52Q70 18 -10 24Z" class="wash" />
      <path d="M470 150Q560 170 650 150V420Q590 400 560 340Q520 330 480 350Q440 300 470 240Z" class="wash" />
      <path d="M96 176Q180 170 300 176Q372 180 380 220Q340 262 250 286Q150 330 110 270Q88 220 96 176Z" class="wash" />
      <g>
        <path d="M380 112L432 52L462 78L510 26L560 74L606 22L650 62V130H380Z" :fill="`url(#${mist})`" opacity="0.55" />
        <path d="M430 118L470 58L498 14L526 50L556 -4L604 62L650 20V130H430Z" :fill="`url(#${mist})`" />
        <path d="M452 74L498 14L526 50L556 -4L604 62L650 20M498 14L492 44M498 14L508 40M556 -4L548 34M556 -4L570 32M604 62L600 78" class="ridge" />
        <path d="M-10 344V296L22 262L48 292L70 270L104 330Z" :fill="`url(#${mist})`" />
        <path d="M-10 296L22 262L48 292L70 270L88 302M22 262L18 284M70 270L74 290" class="ridge" />
      </g>
      <path d="M-10 420Q90 420 128 470T300 560T560 610H-10Z" class="field" />
      <path d="M-10 440Q70 440 104 492T290 612M-10 466Q50 466 78 516T200 604M-10 500Q24 504 48 544T110 604M-10 420Q90 420 128 470T300 560T560 600" class="furrow" />
      <path d="M290 440Q352 366 470 396T650 440V520H290Z" class="shore" />
      <path d="M318 442Q366 390 462 416T572 446" class="furrow" />
      <use v-for="[x, y, size] in PINES" :key="`${x}`" href="#pine" :transform="`translate(${x} ${y}) scale(${size})`" />
      <use v-for="[x, y, size] in TREES" :key="`${x}`" href="#tree" :transform="`translate(${x} ${y}) scale(${size})`" />
      <use v-for="[x, y, size] in HOUSES" :key="`${x}`" href="#house" :transform="`translate(${x} ${y}) scale(${size})`" />

      <!-- Layer 2: the old branch, dry until 01A -->
      <g v-if="has('01A')" :class="tone('01A')" data-layer="mark-01A">
        <path :d="BRANCH" stroke-width="40" class="bank" />
        <path :d="BRANCH" stroke-width="30" class="edge" />
        <path :d="BRANCH" stroke-width="26" class="body" />
        <path :d="BRANCH" stroke-width="12" class="shoal" />
        <path :d="BRANCH" stroke-width="1.6" class="run" />
      </g>
      <g v-else class="dry" :class="{ lit: preview === '01A' }" :data-layer="preview === '01A' ? 'preview-01A' : null">
        <path :d="BRANCH" stroke-width="27" class="edge" stroke-dasharray="7 7" />
        <path :d="BRANCH" stroke-width="24" class="body" />
        <path :d="BRANCH" stroke-width="2" class="crack" stroke-dasharray="2 9 6 12" />
      </g>

      <!-- Layer 3: the main river, drawn as nested bands with water running along them -->
      <g>
        <path :d="RIVER" stroke-width="86" class="bank" />
        <path :d="RIVER" stroke-width="72" class="edge" />
        <path :d="RIVER" stroke-width="68" class="body" />
        <path :d="RIVER" stroke-width="50" class="run wide" />
        <path :d="RIVER" stroke-width="47" class="mid" />
        <path :d="RIVER" stroke-width="28" class="run slow" />
        <path :d="RIVER" stroke-width="25.5" class="shoal" />
        <path :d="RIVER" stroke-width="1.8" class="run" />
      </g>

      <!-- Layer 4: landmarks every generation shares -->
      <g>
        <path d="M208 68h40v13h-40zM208 170h40v13h-40z" class="stone" />
        <path d="M120 262Q236 244 388 268L374 284Q236 260 130 280Z" class="dyke" />
        <path d="M132 264l-4 10M156 261l-4 10M180 258l-3 10M204 257l-3 10M228 256l-2 10M252 256l-2 10M276 258l-1 10M300 260l-1 10M324 262v10M348 265v10" class="furrow" />
        <g data-part="bell">
          <path d="M500 292H558V284H500Z" class="stone" />
          <path d="M504 284V210M554 284V210" class="beam" /><path d="M494 211Q529 203 564 211" class="beam" />
          <path d="M529 214V222" class="post" />
          <path d="M512 276Q518 266 518 246Q518 221 529 221Q540 221 540 246Q540 266 546 276Z" class="bronze" />
          <path d="M518 246H540M516.5 260H541.5M513 272H545" class="band" />
          <path d="M521 226Q520 246 516 268" class="shine" />
        </g>
        <g data-part="store">
          <path d="M476 372V344H518V372Z" class="wall" /><path d="M466 347L480 328H514L528 347Z" class="roof" /><path d="M489 372V354H505V372Z" class="door" />
        </g>
        <path d="M322 60V36H372V60Z" class="wall" /><path d="M312 39L330 20H364L382 39Z" class="roof" /><path d="M330 60V44H344V60ZM352 46H364V54H352Z" class="door" />
        <path d="M244 346Q238 316 254 311Q270 314 266 346Z" class="stone" /><path d="M248 326H262M247 334H263" class="band" />
        <path d="M150 346V306M144 319Q150 325 156 319M144 324Q150 330 156 324M156 324Q165 334 158 346" class="beam" />
        <g v-if="!look" class="names">
          <text x="88" y="42">上游</text>
          <text x="306" y="62" text-anchor="end">北岸</text>
          <text y="108"><tspan x="3" dy="0.88em">舊</tspan><tspan x="3" dy="1em">汊</tspan></text>
          <text x="622" y="578" text-anchor="end">下游</text>
        </g>
      </g>
      <use href="#boat" class="afloat" x="322" y="118" />

      <!-- The medicine cart waits with its lamp on the far bank until there is a bridge -->
      <g class="lamp" :transform="has('01B') ? 'translate(262 196)' : 'translate(184 56)'">
        <circle cy="-25" r="30" class="halo" /><circle cy="-25" r="17" class="halo" /><circle cy="-25" r="8" class="halo" />
        <path d="M0 0V-20M0 -30V-34" class="post" /><path d="M-5 -20H5V-30H-5Z" class="window" />
        <use v-if="!has('01B')" href="#cart" x="-24" y="2" />
      </g>

      <!-- Once 01 is settled, a corner of paper shows in the warehouse door -->
      <path v-if="view.marks.length" d="M487 373L498 361L503 373Z" class="paper" />

      <!-- Layer 5: traces of confirmed choices, one group per option; a preview draws the same shapes as a dashed sketch -->
      <g>
        <g v-if="has('01A')" :class="tone('01A')">
          <use href="#reed" x="41" y="197" /><use href="#reed" x="52" y="210" /><use href="#reed" x="88" y="214" />
          <use href="#reed" x="78" y="312" /><use href="#reed" x="94" y="326" /><use href="#reed" x="30" y="236" />
        </g>
        <g v-if="shown('01B')" :class="tone('01B')" :data-layer="layer('01B')">
          <path d="M213 64H243V186H213Z" class="deck" />
          <path d="M213 74H243M213 86H243M213 98H243M213 110H243M213 122H243M213 134H243M213 146H243M213 158H243M213 170H243" class="seam" />
          <path d="M213 60V188M243 60V188" class="rail" />
          <template v-if="has('01B')">
            <path d="M210 60V48M246 60V48M210 188V176M246 188V176" class="rail" />
            <path d="M223 56V26M233 56V26M223 190V240M233 190V240" class="track" />
            <use v-if="!heard('01B')" href="#cart" x="228" y="136" />
            <path d="M48 196l-6 -12M50 196v-14M52 196l6 -12M44 262l-6 -12M46 262v-14M48 262l6 -12M96 330l-6 -12M98 330v-14M100 330l6 -12" class="stem" />
          </template>
        </g>
        <g v-if="shown('02A')" :class="tone('02A')" :data-layer="layer('02A')">
          <path d="M502 279H556V292H502Z" class="tablet" />
          <path d="M509 282V289M515 282V289M521 282V289M527 282V289M533 282V289M539 282V289M545 282V289M551 282V289" class="carved" />
          <path d="M568 226Q578 240 574 258M490 226Q480 240 484 258" class="carved" />
        </g>
        <g v-if="shown('02B')" :class="tone('02B')" :data-layer="layer('02B')">
          <path d="M392 208L468 226L464 250L388 232Z" class="shoal-fill" />
          <path d="M392 208L468 226M388 232L464 250M396 209V233M408 212V236M420 215V239M432 218V242M444 220V245M456 223V248" class="rail" />
          <use href="#fish" x="414" y="186" /><use href="#fish" x="440" y="196" /><use href="#fish" x="408" y="262" />
        </g>
        <g v-if="shown('03A')" :class="tone('03A')" :data-layer="layer('03A')">
          <path d="M134 250Q140 234 160 236Q246 222 308 226L394 256Q388 270 372 268Q246 246 146 262Z" class="road" />
          <path d="M150 249Q246 235 380 260" class="seam" />
          <use href="#cart" x="186" y="246" /><use href="#cart" x="252" y="243" />
        </g>
        <g v-if="shown('03B')" :class="tone('03B')" :data-layer="layer('03B')">
          <path d="M144 256V218M194 256V218" class="rail" />
          <path d="M130 221Q148 214 154 198H184Q190 214 208 221Z" class="hall" /><path d="M169 198V189" class="rail" />
          <path d="M159 227H179V241H159Z" class="paper" /><path d="M159 227L169 235L179 227" class="carved" />
        </g>
        <g v-if="shown('04A')" :class="tone('04A')" :data-layer="layer('04A')">
          <path d="M290 432Q300 402 344 404Q392 400 398 428Q396 456 352 462Q300 462 290 432Z" class="shoal-fill" />
          <path d="M304 424q10 -8 20 0t20 0M316 438q10 -8 20 0t20 0M330 414q9 -7 18 0t18 0M344 450q9 -7 18 0t18 0" class="wave" />
          <path d="M450 396Q440 430 470 456" class="stakes" />
          <use href="#stall" x="592" y="418" /><use href="#stall" x="592" y="452" />
        </g>
        <g v-if="shown('04B')" :class="tone('04B')" :data-layer="layer('04B')">
          <path d="M318 446H374V462H318Z" class="deck" /><path d="M326 462V484M346 462V486M366 462V488M332 446V462M346 446V462M360 446V462" class="rail" />
          <path d="M416 478V442M416 446L438 470H416Z" class="sail" /><path d="M386 478H448L438 495H398Z" class="hull" />
          <circle cx="396" cy="468" r="4" class="plume" />
          <path d="M338 430H362V446H338ZM364 433H380V446H364Z" class="crate" />
        </g>
        <g v-if="shown('05A')" :class="tone('05A')" :data-layer="layer('05A')">
          <path d="M132 520V474Q150 464 168 474Q186 464 204 474V520Q186 510 168 520Q150 510 132 520ZM168 474V520" class="paper" />
          <path d="M142 482V506M150 480V504M158 481V505M178 481V505M186 480V504M194 482V506" class="carved" />
        </g>
        <g v-if="shown('05B')" :class="tone('05B')" :data-layer="layer('05B')">
          <path v-if="!view.ending" d="M214 508Q246 500 262 476M206 530Q252 520 276 486" class="stakes" />
          <path d="M128 514Q168 484 216 507Q240 522 208 531Q158 540 128 514Z" class="islet" />
          <use href="#reed" x="146" y="516" /><use href="#reed" x="162" y="506" /><use href="#reed" x="210" y="516" /><use href="#reed" x="178" y="522" />
          <g v-if="view.ending" data-layer="grown-05B"><use href="#bird" x="190" y="498" /><use href="#bird" x="230" y="488" /></g>
        </g>
        <g v-if="shown('06A')" :class="tone('06A')" :data-layer="layer('06A')">
          <path d="M536 30Q506 82 542 114T518 180T492 224" class="road wide" /><path d="M536 30Q506 82 542 114T518 180T492 224" class="seam" />
          <path d="M524 40L536 22L548 42" class="rail" />
        </g>
        <g v-if="shown('06B')" :class="tone('06B')" :data-layer="layer('06B')">
          <path d="M484 292V214M574 292V214" class="rail" />
          <path d="M468 217Q494 208 502 186H556Q564 208 590 217Z" class="hall" /><path d="M529 186V177M476 293H582" class="rail" />
        </g>
      </g>

      <!-- Layer 6: what the next generation finds, only once its echo is due -->
      <g>
        <g v-if="heard('01A')" data-layer="echo-01A">
          <path d="M78 262Q100 284 122 262Q100 272 78 262Z" class="nest" /><path d="M82 267Q100 281 118 267M80 260L92 270M120 260L108 270" class="stem" />
          <use href="#bird" x="99" y="246" />
        </g>
        <g v-if="heard('01B')" data-layer="echo-01B">
          <path d="M223.5 62V188M232.5 62V188" class="rut" />
          <path d="M204 118H252V127H204Z" class="paper" /><path d="M212 118v4M220 118v4M228 118v4M236 118v4M244 118v4" class="carved" />
        </g>
        <g v-if="heard('02A')" data-layer="echo-02A">
          <path d="M440 288H484V318H440Z" class="paper" /><path d="M447 295V311M455 295V311M463 295V311M471 295V311M478 295V306" class="carved" />
        </g>
        <g v-if="heard('02B')" data-layer="echo-02B">
          <use href="#fish" x="420" y="274" /><use href="#fish" x="392" y="288" /><use href="#fish" x="362" y="302" />
          <use href="#fish" x="446" y="166" />
        </g>
        <g v-if="heard('03A')" data-layer="echo-03A">
          <path d="M296 262Q288 262 288 270Q288 280 297 280Q306 280 306 270Q306 262 298 262Q302 260 302 255Q302 250 297 250Q292 250 292 255Q292 260 296 262Z" class="crate" />
          <path d="M150 243h10M168 241h10M206 238h10M224 238h10M268 238h10M318 241h10M350 245h10" class="rut" />
        </g>
        <g v-if="heard('03B')" data-layer="echo-03B">
          <path d="M196 214L222 204L230 224L204 234Z" class="paper" /><path d="M196 214L217 220L222 204" class="carved" />
        </g>
        <g v-if="heard('04A')" data-layer="echo-04A">
          <path d="M462 380Q452 420 486 446M476 372Q468 412 502 436M490 392Q486 412 514 428" class="stakes" />
          <path d="M520 424V394M514 402H526M514 410H526" class="post" />
        </g>
        <g v-if="heard('04B')" data-layer="echo-04B">
          <circle cx="396" cy="468" r="16" class="halo" /><circle cx="396" cy="468" r="9" class="halo" />
          <path transform="translate(60 -56)" d="M462 474Q472 466 482 474Q492 466 502 474V500Q492 492 482 500Q472 492 462 500ZM482 474V500" class="paper" />
          <path transform="translate(60 -56)" d="M467 480H477M467 486H477M487 480H497" class="carved" />
        </g>
      </g>

      <!-- Layer 7: only while a choice is weighed, the ground both sides would share -->
      <g v-if="preview?.startsWith('03')" class="preview" data-layer="weigh-03">
        <path d="M136 250H202M136 230H202M144 254V226M194 254V226" class="rail" />
        <circle cx="144" cy="240" r="8" class="rail" /><circle cx="194" cy="240" r="8" class="rail" />
      </g>
      <g v-if="preview?.startsWith('04')" class="preview" data-layer="weigh-04">
        <use href="#stall" x="466" y="416" /><use href="#stall" x="500" y="424" />
        <path d="M300 412H436M300 406V418M436 406V418M312 424L334 446M334 424L312 446M344 424L366 446M366 424L344 446" class="rail" />
      </g>

      <!-- Layer 8: the bell answers the decision that was just saved, and its ripples run out where the trace appears -->
      <g v-if="fresh" :key="fresh" :data-layer="`ring-${fresh}`">
        <circle v-for="i in 3" :key="i" cx="529" cy="250" r="420" class="wave-front" />
        <ellipse v-for="i in 3" :key="`e${i}`" :cx="spotOf(fresh)[0]" :cy="spotOf(fresh)[1]" rx="74" ry="50" class="ripple" />
      </g>
    </g>

    <!-- Weather belongs to the window, not to the ground -->
    <g class="weather">
      <path v-for="i in 3" :key="i" d="M20 -20l-9 34M74 30l-9 34M130 -6l-9 34M180 60l-9 34M236 8l-9 34M292 44l-9 34M340 -16l-9 34M388 36l-9 34M46 110l-9 34M104 150l-9 34M160 126l-9 34M214 168l-9 34M268 120l-9 34M322 156l-9 34M372 128l-9 34M30 220l-9 34M88 250l-9 34M146 216l-9 34M200 262l-9 34M254 226l-9 34M308 258l-9 34M360 224l-9 34M430 20l-9 34M486 90l-9 34M540 10l-9 34M600 70l-9 34M450 190l-9 34M520 240l-9 34M590 180l-9 34M60 340l-9 34M140 380l-9 34M220 350l-9 34M300 400l-9 34M390 360l-9 34M470 410l-9 34M560 350l-9 34M100 470l-9 34M200 500l-9 34M320 480l-9 34M440 510l-9 34M560 480l-9 34" class="rain" />
    </g>
  </svg>
</template>
