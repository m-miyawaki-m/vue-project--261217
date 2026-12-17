<script setup lang="ts">
/**
 * 全画面共通のレイアウト（ヘッダー／本文／フッター。方針書 4 章）。
 *
 * 業務画面はすべてこれでラップする（App 画面だけは例外）。既定のヘッダーは「戻る」＋タイトル＋進捗バー。
 * 必要な画面だけスロットでヘッダーを差し替えたり、右上に操作を足したりできる。
 * フッターは `footerItems` を渡したときだけ出る。ロジックは PageLayout.ts（usePageLayout）。
 *
 * @example
 * <PageLayout :loading="loading" :footer-items="footerItems">
 *   …本文…
 * </PageLayout>
 */
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import PageFooter from './PageFooter.vue'
import { usePageLayout, type PageLayoutProps } from './PageLayout'

const props = withDefaults(defineProps<PageLayoutProps>(), { showBack: true, loading: false })
const { pageTitle, busy, hasFooter, goBack } = usePageLayout(props)
</script>

<template>
  <!-- @slot ヘッダー全体を差し替える（既定は「戻る」＋タイトル＋進捗バーの v-app-bar） -->
  <slot name="header">
    <v-app-bar color="primary" density="comfortable">
      <template v-if="showBack" #prepend>
        <BaseIconButton icon="mdi-arrow-left" label="戻る" @click="goBack" />
      </template>
      <v-app-bar-title>{{ pageTitle }}</v-app-bar-title>
      <template #append>
        <!-- @slot 既定のヘッダーの右側に置く操作（アイコンボタンなど） -->
        <slot name="actions" />
      </template>
      <v-progress-linear :active="busy" indeterminate absolute location="bottom" color="white" />
    </v-app-bar>
  </slot>

  <v-main scrollable>
    <v-container class="pa-4">
      <!-- @slot 画面の本文（スクロールする領域） -->
      <slot />
    </v-container>
  </v-main>

  <PageFooter v-if="hasFooter" :items="footerItems ?? []" />
</template>
