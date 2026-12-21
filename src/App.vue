<script setup lang="ts">
/**
 * アプリのルートコンポーネント。
 *
 * スマホ幅（最大 430px）の枠の中に、ルーターの画面（`router-view`）と、全画面共通の通知表示（AppNotifier）を置く。
 */
import AppNotifier from '@/shared/notify/AppNotifier.vue'
</script>

<template>
  <!--
    スマホ幅（最大 430px）に固定して中央表示。アプリ全体で唯一の独自スタイル（方針書 4.5）。
    transform で固定配置（app-bar / footer）の基準をこの枠にし、高さを画面に合わせて main の中だけをスクロールさせる。
  -->
  <v-app class="mx-auto w-100" style="max-width: 430px; height: 100dvh; transform: translateZ(0)">
    <router-view />
    <AppNotifier />
  </v-app>
</template>
