<script setup lang="ts">
/**
 * アコーディオンの 1 グループ（`v-expansion-panel` のラッパー。方針書 9.1）。
 *
 * `BaseAccordion` の中に置く。閉じていても中身を描画する（eager）ので、閉じたグループの入力欄も入力チェックの対象になる。
 * 入力済みの項目があれば、見出しの右に「n 件入力中」を出す。
 */
defineProps<{
  /** グループの見出し */
  title: string
  /** グループの識別値（BaseAccordion の v-model に入る値） */
  value: string
  /** グループ内で入力済みの項目数。0 より大きいと見出しに「n 件入力中」を出す */
  filledCount?: number
}>()
</script>

<template>
  <!-- eager: 閉じていても入力欄を描画し、入力チェックの対象にする（方針書 9.1） -->
  <v-expansion-panel :value="value" eager>
    <v-expansion-panel-title>
      <span class="text-title-medium">{{ title }}</span>
      <v-spacer />
      <v-chip v-if="filledCount" size="small" color="primary" variant="tonal" class="mr-2">
        {{ filledCount }} 件入力中
      </v-chip>
    </v-expansion-panel-title>
    <v-expansion-panel-text>
      <!-- @slot グループの中身（入力欄を並べる） -->
      <slot />
    </v-expansion-panel-text>
  </v-expansion-panel>
</template>
