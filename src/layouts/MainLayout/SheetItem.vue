<script setup lang="ts">
/**
 * フッターのボトムシート（FooterSheet）に並べるメニュー 1 行（方針書 4.6）。
 *
 * 押すとシートを閉じ、`to` があればその画面へ遷移する。`to` がなければ `@click` でページの関数を呼ぶ。
 * ロジックは composables/useFooterSheet.ts（useSheetItem）。
 */
import { useSheetItem } from './composables/useFooterSheet'
import type { SheetItemProps } from './types'

defineProps<SheetItemProps>()
const emit = defineEmits<{
  /** 行が押されたとき（シートを閉じたあとに知らせる） */
  click: []
}>()
const { onClick } = useSheetItem(() => emit('click'))
</script>

<template>
  <v-list-item :prepend-icon="icon" :title="label" :to="to" min-height="48" @click="onClick" />
</template>
