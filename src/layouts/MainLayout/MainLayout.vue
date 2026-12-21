<script setup lang="ts">
/**
 * 全画面共通のレイアウト（header / main / footer の 3 つに分ける。方針書 4 章）。
 *
 * ページ（`features/<業務>/pages/.../index.vue`）はすべてこれで包み、main（既定スロット）に
 * UI 部品（`components/ui/`）や業務の部品（`features/<業務>/components/`）を並べる。App 画面だけは例外。
 * header は MainHeader（「戻る」＋タイトル＋進捗バー）、footer は MainFooter（`footerItems` を渡したときだけ出る）。
 * 必要なページだけスロットでヘッダーを差し替えたり、右上に操作を足したりできる。ロジックは composables/useMainLayout.ts。
 *
 * @example
 * <MainLayout :loading="loading" :footer-items="footerItems">
 *   …本文…
 * </MainLayout>
 */
import MainHeader from './MainHeader.vue'
import MainFooter from './MainFooter.vue'
import { useMainLayout } from './composables/useMainLayout'
import type { MainLayoutProps } from './types'

const props = withDefaults(defineProps<MainLayoutProps>(), { showBack: true, loading: false })
const { hasFooter } = useMainLayout(props)
</script>

<template>
  <!-- @slot ヘッダー全体を差し替える（既定は MainHeader＝「戻る」＋タイトル＋進捗バー） -->
  <slot name="header">
    <MainHeader :title="title" :show-back="showBack" :loading="loading">
      <template #actions>
        <!-- @slot 既定のヘッダーの右側に置く操作（アイコンボタンなど） -->
        <slot name="actions" />
      </template>
    </MainHeader>
  </slot>

  <v-main scrollable>
    <v-container class="pa-4">
      <!-- @slot 画面の本文（main。スクロールする領域） -->
      <slot />
    </v-container>
  </v-main>

  <MainFooter v-if="hasFooter" :items="footerItems ?? []" />
</template>
