<script setup lang="ts">
/**
 * アイコンだけのボタン（`v-btn` の icon 表示のラッパー。方針書 8.2）。
 *
 * ヘッダーの「戻る」や、一覧の行の削除ボタンなどに使う。文字がないので、読み上げ用の `label` を必ず付ける。
 *
 * @example
 * <BaseIconButton icon="mdi-arrow-left" label="戻る" @click="goBack" />
 */
defineProps<{
  /** アイコン（mdi-xxx） */
  icon: string
  /** 読み上げ用のラベル（aria-label） */
  label?: string
}>()
</script>

<template>
  <v-btn :icon="icon" :aria-label="label" variant="text">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-btn に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-btn>
</template>
