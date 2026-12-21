<script setup lang="ts">
/**
 * 全画面共通のレイアウト（header / main / footer の 3 つに分ける。方針書 4 章）。
 *
 * ページ（`features/<業務>/pages/.../index.vue`）はすべてこれで包み、3 つの枠に部品を並べるだけで画面を作る。App 画面だけは例外。
 * - header（`#header`）… `MainHeader`（戻る＋タイトル＋進捗バー）。省略すると route.meta.title のタイトルで MainHeader を出す
 * - main（既定スロット）… UI 部品（`components/ui/`）や業務の部品（`features/<業務>/components/`）
 * - footer（`#footer`）… `FooterHome`・`FooterNav`・`FooterAction`・`FooterSheet`（中に `SheetItem`）を最大 5 個。省略するとフッターを出さない
 *
 * @example
 * <MainLayout>
 *   <template #header><MainHeader :loading="loading" /></template>
 *   <CustomerSearchForm v-model:input="condition" />
 *   <template #footer>
 *     <FooterHome />
 *     <FooterAction icon="mdi-magnify" label="検索" primary @click="onSearch" />
 *   </template>
 * </MainLayout>
 */
import MainHeader from './MainHeader.vue'
import MainFooter from './MainFooter.vue'
</script>

<template>
  <!-- @slot header: ヘッダーの部品（MainHeader）を置く。省略時は既定の MainHeader（タイトルは route.meta.title） -->
  <slot name="header">
    <MainHeader />
  </slot>

  <v-main scrollable>
    <v-container class="pa-4">
      <!-- @slot main: 画面の本文（スクロールする領域）。UI 部品・業務の部品を並べる -->
      <slot />
    </v-container>
  </v-main>

  <MainFooter v-if="$slots.footer">
    <!-- @slot footer: フッターの部品（FooterHome・FooterNav・FooterAction・FooterSheet）を最大 5 個並べる。省略するとフッターを出さない -->
    <slot name="footer" />
  </MainFooter>
</template>
