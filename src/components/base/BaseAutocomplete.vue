<script setup lang="ts" generic="T">
/**
 * 入力して絞り込めるプルダウン（`v-autocomplete` のラッパー。方針書 8.2）。
 *
 * 選択肢が多いとき（担当者など）に使う。選択肢は `SelectOption` の配列で渡す。該当がなければ「該当なし」。
 * 見た目（outlined・comfortable・下余白）はここで揃える。label・rules・clearable などは Vuetify の属性をそのまま渡せる。
 *
 * @example
 * <BaseAutocomplete v-model="condition.area" label="地区" :options="areas" clearable />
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
  <v-autocomplete
    v-model="model"
    :items="options"
    item-title="title"
    item-value="value"
    variant="outlined"
    density="comfortable"
    hide-details="auto"
    no-data-text="該当なし"
    class="mb-3"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-autocomplete に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-autocomplete>
</template>
