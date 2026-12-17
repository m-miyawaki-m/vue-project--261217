<script setup lang="ts" generic="T">
/**
 * ラジオボタン（`v-radio-group` のラッパー。方針書 8.2）。
 *
 * 選択肢を縦に並べて 1 つ選ぶ。選択肢は `SelectOption` の配列で渡す。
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
  <v-radio-group v-model="model" color="primary" density="comfortable" hide-details="auto">
    <v-radio v-for="option in options" :key="String(option.value)" :label="option.title" :value="option.value" />
  </v-radio-group>
</template>
