<script setup lang="ts">
/**
 * 全画面共通のフッターの枠（MainLayout の footer。方針書 4.6）。
 *
 * 中に並べたフッターの部品（FooterHome・FooterNav・FooterAction・FooterSheet）を均等幅で横に並べる。
 * ページから直接置かず、MainLayout の `#footer` スロットに部品を書くと MainLayout がこれで包む。
 * 見た目が崩れないよう、並べるのは最大 5 個（`FOOTER_MAX_ITEMS`）。
 */
</script>

<template>
  <!-- 共通部品のため Vuetify 部品を直接使う（方針書 8.3） -->
  <v-footer app border class="pa-0" height="64">
    <div class="d-flex w-100 h-100">
      <!-- @slot フッターの部品（最大 5 個） -->
      <slot />
    </div>
  </v-footer>
</template>
