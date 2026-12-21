<script setup lang="ts">
/**
 * 詳細の 1 項目（上に項目名、下に値）。表示だけの部分部品（方針書 6.5）。
 *
 * 値は改行をそのまま表示する。値の代わりに任意の内容を出したいときはデフォルトスロットを使う。
 */
defineProps<{
  /** 項目名 */
  label: string
  /** 値（整形済みの文字列） */
  value?: string
}>()
</script>

<template>
  <v-list-item>
    <div class="text-body-small text-medium-emphasis">{{ label }}</div>
    <div class="text-body-large text-pre-wrap">
      <!-- @slot 値の代わりに出す内容（省略時は value） -->
      <slot>{{ value }}</slot>
    </div>
  </v-list-item>
</template>
