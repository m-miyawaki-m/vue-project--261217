<script setup lang="ts">
/**
 * 全画面共通のヘッダー（MainLayout の header。方針書 4 章）。
 *
 * 「戻る」ボタン＋ページ名＋ヘルプボタン＋進捗バー（`loading` のとき）を出す。ヘルプは今はダイアログで「準備中」を出すだけの仮実装
（ダイアログはこの部品の中に持つので、通知の仕組みがない他のプロジェクトでもそのまま動く）。MainLayout の `#header` に置く
 * （`#header` を省略すると MainLayout が props なしで置く）。右側に操作を足すときは `#actions` に BaseIconButton を置く。
 * ロジックは composables/useMainHeader.ts。
 *
 * @example
 * <template #header>
 *   <MainHeader :title="title" :loading="loading" />
 * </template>
 */
import BaseConfirmDialog from '@/components/ui/BaseConfirmDialog.vue'
import BaseIconButton from '@/components/ui/BaseIconButton.vue'
import { useMainHeader } from './composables/useMainHeader'
import type { MainHeaderProps } from './types'

const props = withDefaults(defineProps<MainHeaderProps>(), { showBack: true, showHelp: true, loading: false })
const { pageTitle, helpOpen, goBack, onHelp, onHelpClose } = useMainHeader(props)
</script>

<template>
  <v-app-bar color="primary" density="comfortable">
    <template v-if="showBack" #prepend>
      <BaseIconButton icon="mdi-arrow-left" label="戻る" @click="goBack" />
    </template>
    <v-app-bar-title>{{ pageTitle }}</v-app-bar-title>
    <template #append>
      <!-- @slot ヘッダーの右側に置く操作（アイコンボタンなど） -->
      <slot name="actions" />
      <BaseIconButton v-if="showHelp" icon="mdi-help-circle-outline" label="ヘルプ" @click="onHelp" />
    </template>
    <v-progress-linear :active="loading" indeterminate absolute location="bottom" color="white" />
  </v-app-bar>

  <!-- ヘルプ（中身は未定。今はページ名と「準備中」だけ） -->
  <BaseConfirmDialog
    v-model="helpOpen"
    title="ヘルプ"
    :message="`「${pageTitle}」のヘルプは準備中です。`"
    :cancel-text="null"
    @ok="onHelpClose"
  />
</template>
