<script setup lang="ts">
/** The three who ask, seen from the bell's side: they stand at the bank and look out over the river. */
defineProps<{ who: string }>()
</script>

<template>
  <svg class="person" :data-person="who" viewBox="0 0 150 200" aria-hidden="true" focusable="false">
    <!-- 阿沅, boat builder: a plank on the shoulder, sleeves rolled up after a night of mud -->
    <g v-if="who === '阿沅'">
      <path d="M4 84L142 52L145 64L7 96Z" fill="#a9784a" /><path d="M6 90L143 58" stroke="#7c5432" stroke-width="1.6" /><path d="M4 84L7 96L12 95L9 83Z" fill="#d3a673" />
      <path d="M58 150L54 196H68L74 160L80 196H94L90 150Z" fill="#33424a" /><path d="M52 196h17v5H50zM79 196h17v5H79z" fill="#1f2629" />
      <path d="M50 88Q74 76 98 88L102 156Q74 166 46 156Z" fill="#4f7f86" /><path d="M74 82V160" stroke="#3b656c" stroke-width="1.6" />
      <path d="M47 128Q74 136 101 128V139Q74 147 47 139Z" fill="#c9803f" /><path d="M88 136L93 166L101 164L97 134Z" fill="#8f5a2e" />
      <path d="M52 90Q40 100 42 124L52 126Q54 108 60 100Z" fill="#4f7f86" /><path d="M42 122L52 125L50 146Q46 150 42 146Z" fill="#d9a47c" />
      <path d="M96 90Q112 88 114 70L104 66Q100 76 90 82Z" fill="#4f7f86" /><path d="M104 68L114 71L116 58Q112 52 106 56Z" fill="#d9a47c" />
      <path d="M68 74H80V86Q74 90 68 86Z" fill="#c8926b" />
      <path d="M56 58Q56 38 74 38T92 58Q92 76 74 78Q56 76 56 58Z" fill="#23201f" /><circle cx="74" cy="34" r="9" fill="#23201f" />
      <path d="M55 56Q74 46 93 56L92 64Q74 54 56 64Z" fill="#d9612f" /><path d="M90 58L104 66L100 72L89 64Z" fill="#b94c22" />
    </g>
    <!-- 末青, surveyor: rain hat, straw cape, the banded rod and a tube of maps -->
    <g v-else-if="who === '末青'">
      <path d="M126 14V200" stroke="#e8e0c8" stroke-width="7" /><path d="M126 14V34M126 54V74M126 94V114M126 134V154M126 174V194" stroke="#b5432a" stroke-width="7" />
      <path d="M60 158L57 196H70L74 164L79 196H92L90 158Z" fill="#3b4640" /><path d="M55 196h16v5H53zM78 196h17v5H78z" fill="#202623" />
      <path d="M44 92Q74 74 104 92L114 168Q74 182 34 168Z" fill="#8d7c4e" />
      <path d="M50 100L42 168M60 96L55 172M74 94V175M88 96L94 172M98 100L107 168M40 128Q74 140 108 128M37 148Q74 160 111 148" stroke="#6d5e38" stroke-width="1.8" fill="none" />
      <path d="M102 96Q120 100 124 116L116 124Q108 112 98 110Z" fill="#7a6b41" /><circle cx="124" cy="119" r="6.5" fill="#d9a47c" />
      <path d="M36 150L88 78L96 84L44 156Z" fill="#2f5d58" /><path d="M85 82L88 78L96 84L93 88ZM36 150L39 146L47 152L44 156Z" fill="#c9a24c" />
      <path d="M22 78Q58 66 74 34Q90 66 126 78Q74 96 22 78Z" fill="#cfae6a" /><path d="M74 34L48 82M74 34L62 86M74 34V88M74 34L86 86M74 34L100 82M36 75Q74 88 112 75M50 66Q74 74 98 66" stroke="#a4834a" stroke-width="1.5" fill="none" />
      <path d="M70 38Q74 28 78 38Z" fill="#8a6a35" />
    </g>
    <!-- 阿禾, about to leave: a suitcase, a satchel of notes, a scarf in the morning wind -->
    <g v-else>
      <path d="M100 146H142V178H100Z" fill="#8c5a36" /><path d="M100 157H142M109 146V178M133 146V178" stroke="#5f3a20" stroke-width="2" /><path d="M114 146Q114 138 121 138T128 146" stroke="#5f3a20" stroke-width="3" fill="none" />
      <path d="M59 150L57 196H70L74 158L79 196H92L90 150Z" fill="#56493d" /><path d="M55 196h16v5H53zM78 196h17v5H78z" fill="#2c241d" />
      <path d="M49 90Q74 78 99 90L106 158Q74 168 42 158Z" fill="#b98a4a" /><path d="M74 86V163" stroke="#977037" stroke-width="1.6" /><path d="M46 146L102 146" stroke="#977037" stroke-width="1.6" />
      <path d="M52 92Q38 104 40 130L50 132Q53 112 60 102Z" fill="#b98a4a" /><path d="M40 128L50 131L49 146Q45 150 41 146Z" fill="#dcaa84" />
      <path d="M96 92Q112 104 116 134L107 138Q100 116 90 104Z" fill="#b98a4a" /><path d="M107 135L116 133L122 140Q120 146 114 145Z" fill="#dcaa84" />
      <path d="M92 90L46 134" stroke="#4d5f4a" stroke-width="4.5" /><path d="M30 130H60V156H30Z" fill="#5f7759" /><path d="M30 130H60V142Q45 148 30 142Z" fill="#4d6248" /><path d="M36 126H54V131H36Z" fill="#f4ecd6" />
      <path d="M56 60Q54 36 74 36T94 60Q94 78 86 80H62Q54 78 56 60Z" fill="#2d2521" /><path d="M66 78H82V88H66Z" fill="#cf9d78" />
      <path d="M58 78Q74 90 92 78L94 90Q74 100 56 90Z" fill="#a83a2c" /><path d="M58 84Q40 82 26 94Q22 104 12 104Q24 114 38 106Q48 98 62 96Z" fill="#c04a38" />
    </g>
  </svg>
</template>
