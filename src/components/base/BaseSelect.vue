<script setup lang="ts" generic="T">
/**
 * プルダウン（`v-select` のラッパー。方針書 8.2）。
 *
 * 選択肢が数件〜十数件のときに使う。多いときは BaseAutocomplete。選択肢は `SelectOption` の配列で渡す。
 * 見た目（outlined・comfortable・下余白）はここで揃える。label・rules・clearable などは Vuetify の属性をそのまま渡せる。
 *
 * @example
 * <BaseSelect v-model="condition.area" label="地区" :options="areas" clearable />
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
  <v-select
    v-model="model"
    :items="options"
    item-title="title"
    item-value="value"
    variant="outlined"
    density="comfortable"
    hide-details="auto"
    class="mb-3"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-select に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-select>
</template>
