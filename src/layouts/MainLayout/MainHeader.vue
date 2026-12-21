<script setup lang="ts">
/**
 * 全画面共通のヘッダー（MainLayout の header。方針書 4 章）。
 *
 * 「戻る」ボタン＋タイトル＋進捗バー（通信中・ローディング中）を出す。ページから直接置かず、MainLayout が置く。
 * ロジックは composables/useMainHeader.ts。
 */
import BaseIconButton from '@/components/ui/BaseIconButton.vue'
import { useMainHeader } from './composables/useMainHeader'
import type { MainHeaderProps } from './types'

const props = withDefaults(defineProps<MainHeaderProps>(), { showBack: true, loading: false })
const { pageTitle, busy, goBack } = useMainHeader(props)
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
    </template>
    <v-progress-linear :active="busy" indeterminate absolute location="bottom" color="white" />
  </v-app-bar>
</template>
