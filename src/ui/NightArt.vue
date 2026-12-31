<script setup lang="ts">
import { useId } from 'vue'
import { vRest } from './rest.ts'

/** The opening sheet: the bell itself, large, and the lamp it can see across the river. */
defineProps<{ struck: number }>()
const [sky, glow, metal] = [useId(), useId(), useId()]
</script>

<template>
  <svg v-rest class="night-art" viewBox="0 0 640 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0c1722" /><stop offset="0.5" stop-color="#17303e" /><stop offset="1" stop-color="#3b626b" />
      </linearGradient>
      <radialGradient :id="glow">
        <stop offset="0" stop-color="#ffc877" stop-opacity="0.75" /><stop offset="0.35" stop-color="#f0a04c" stop-opacity="0.28" /><stop offset="1" stop-color="#f0a04c" stop-opacity="0" />
      </radialGradient>
      <linearGradient :id="metal" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#8a7b4c" /><stop offset="0.16" stop-color="#5d6a4d" /><stop offset="0.55" stop-color="#33473f" /><stop offset="1" stop-color="#1b2a2b" />
      </linearGradient>
    </defs>
    <rect width="640" height="400" :fill="`url(#${sky})`" />
    <circle cx="184" cy="118" r="78" fill="#f4e7c6" opacity="0.06" /><circle cx="184" cy="118" r="54" fill="#f4e7c6" opacity="0.08" />
    <circle cx="184" cy="118" r="33" fill="#f4e7c6" />
    <path d="M60 56h2M268 40h2M330 92h2M590 60h2M250 150h2M40 178h2M612 150h2M470 36h2M212 84h2" stroke="#f4e7c6" stroke-width="2" stroke-linecap="round" opacity="0.7" class="stars" />
    <path d="M0 158Q80 146 176 158T360 150M300 178Q400 166 520 176T660 168" stroke="#c9d6d2" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.09" />
    <path d="M-10 330L50 262L92 296L150 226L206 288L262 244L320 300L384 236L452 296L520 230L580 286L650 240V360H-10Z" fill="#294a57" />
    <path d="M-10 348L70 292L128 326L200 280L280 334L360 296L440 336L530 288L650 338V372H-10Z" fill="#1d3944" />
    <!-- Far bank: the medicine cart has been waiting with its lamp since dusk -->
    <path d="M-10 366Q160 350 330 362T650 356V384H-10Z" fill="#12262e" />
    <g class="lamp-far">
      <circle cx="236" cy="334" r="58" :fill="`url(#${glow})`" /><path d="M236 362V322M230 322H242V338H230Z" stroke="#0e1b20" stroke-width="2.4" fill="#ffd68e" />
      <path d="M180 358V340H212V358ZM212 352H226" fill="#0e1b20" stroke="#0e1b20" stroke-width="3" /><circle cx="188" cy="360" r="6" fill="#0e1b20" /><circle cx="204" cy="360" r="6" fill="#0e1b20" />
    </g>
    <!-- River -->
    <rect y="376" width="640" height="180" fill="#1e3f4a" />
    <path d="M0 384H640V404H0Z" fill="#17313b" />
    <g stroke-linecap="round" fill="none" class="glints">
      <path transform="translate(22)" d="M126 396h48M112 412h70M134 428h40M104 446h84M124 466h60M96 490h96M130 514h52" stroke="#f4e7c6" stroke-width="3.4" opacity="0.5" />
      <path d="M224 394h24M218 408h38M228 424h22M212 442h46M224 462h30M208 486h54" stroke="#f3ae5c" stroke-width="3.8" opacity="0.8" />
      <path d="M8 410h52M286 402h70M380 418h90M26 456h50M296 448h64M330 482h90M10 500h62M420 456h70M540 410h70M560 470h60M282 520h70" stroke="#6d98a0" stroke-width="2.4" opacity="0.45" />
    </g>
    <!-- A ferry nobody has taken out since the flood -->
    <g class="moored"><path d="M56 470Q100 488 156 466L142 492H72Z" fill="#0f1f25" /><path d="M86 474Q88 452 108 452T130 472Z" fill="#1b343c" /></g>
    <!-- Near bank -->
    <path d="M-10 560Q120 520 300 536T650 512V650H-10Z" fill="#0d1a1f" />
    <path d="M20 566V500M20 520Q34 510 40 488M44 572V512M44 530Q32 518 28 504M68 566V520M92 562V508M92 530Q106 520 110 500M250 552V508M268 556V516M268 532Q280 522 284 506" stroke="#0a1418" stroke-width="3" fill="none" stroke-linecap="round" />
    <path d="M20 500q-5 -12 0 -22q5 10 0 22M44 512q-5 -12 0 -22q5 10 0 22M92 508q-5 -12 0 -22q5 10 0 22M250 508q-5 -12 0 -22q5 10 0 22" fill="#33504f" />
    <!-- Frame and bell -->
    <path d="M330 566V150M594 566V150" stroke="#0a1317" stroke-width="22" stroke-linecap="round" /><path d="M322 560V156M586 560V156" stroke="#2b3b3a" stroke-width="3" />
    <path d="M286 152Q462 112 638 152L632 174Q462 138 292 174Z" fill="#0a1317" /><path d="M292 156Q462 118 632 156" stroke="#44524a" stroke-width="3" fill="none" />
    <path d="M312 214H612" stroke="#0a1317" stroke-width="13" stroke-linecap="round" />
    <g :key="struck" class="hung" :class="{ struck }">
      <path d="M462 214V240M448 248Q444 226 462 224Q480 226 476 248" stroke="#6b6b46" stroke-width="8" fill="none" stroke-linecap="round" />
      <path d="M378 494Q396 460 398 372Q400 252 462 246Q524 252 526 372Q528 460 546 494Q462 512 378 494Z" :fill="`url(#${metal})`" />
      <path d="M398 372Q462 386 526 372M394 424Q462 440 530 424M382 482Q462 500 542 482M406 312Q462 324 518 312" stroke="#c3a75f" stroke-width="2.6" fill="none" opacity="0.75" />
      <path d="M462 318V436" stroke="#c3a75f" stroke-width="2" opacity="0.5" />
      <path d="M420 334h.1M438 338h.1M420 354h.1M438 358h.1M486 338h.1M504 334h.1M486 358h.1M504 354h.1" stroke="#d2b66b" stroke-width="8.5" stroke-linecap="round" opacity="0.85" />
      <path d="M430 392h16M430 404h16M478 392h16M478 404h16" stroke="#d2b66b" stroke-width="2" opacity="0.5" />
      <circle cx="462" cy="452" r="12" fill="none" stroke="#e2c67b" stroke-width="3" /><circle cx="462" cy="452" r="4" fill="#e2c67b" />
      <path d="M388 484Q404 450 406 372Q408 270 446 254" stroke="#ecd9a0" stroke-width="3.4" fill="none" opacity="0.55" stroke-linecap="round" />
    </g>
    <g v-if="struck" :key="`w${struck}`" class="calls" fill="none" stroke="#f0d79a">
      <circle v-for="i in 3" :key="i" cx="462" cy="420" r="330" stroke-width="2.4" class="call" />
    </g>
  </svg>
</template>
