<script setup lang="ts" generic="T">
/**
 * ボタン型の択一（`v-btn-toggle` のラッパー。方針書 8.2）。
 *
 * 2〜4 個の選択肢を横並びのボタンで選ぶ（読み取り画面のモード切替など）。必ずどれか 1 つが選ばれた状態になる（mandatory）。
 */
import type { SelectOption } from '@/shared/types'

defineProps<{
  /** 選択肢（title=表示文言 / value=選んだときの値） */
  options: SelectOption<T>[]
}>()
/** v-model: 選んだ値（未選択は null） */
const model = defineModel<T | null>()
</script>

<template>
  <v-btn-toggle v-model="model" color="primary" variant="outlined" density="comfortable" mandatory divided class="w-100">
    <v-btn v-for="option in options" :key="String(option.value)" :value="option.value" class="flex-1-1-0">
      {{ option.title }}
    </v-btn>
  </v-btn-toggle>
</template>
