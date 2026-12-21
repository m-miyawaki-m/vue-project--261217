<script setup lang="ts">
/**
 * 押すとボトムシートでメニューを開くフッター項目（「その他」など。方針書 4.6）。
 *
 * 中に `SheetItem` を並べる。行を押すとシートが閉じ、`to` のある行は画面遷移、ない行は `@click` を知らせる。
 * ロジックは composables/useFooterSheet.ts。
 *
 * @example
 * <FooterSheet icon="mdi-dots-horizontal" label="その他" title="操作を選択">
 *   <SheetItem icon="mdi-format-list-bulleted" label="一覧へ" :to="{ name: 'customer-list' }" />
 *   <SheetItem icon="mdi-map-marker" label="地図で見る" @click="onMap" />
 * </FooterSheet>
 */
import { useFooterSheet } from './composables/useFooterSheet'
import type { FooterSheetProps } from './types'

const props = withDefaults(defineProps<FooterSheetProps>(), { disabled: false })
const { open, onOpen } = useFooterSheet(props)
</script>

<template>
  <!-- 共通部品のため Vuetify 部品を直接使う（方針書 8.3） -->
  <v-btn class="flex-1-1-0 h-100" variant="text" rounded="0" stacked :disabled="disabled" @click="onOpen">
    <v-icon :icon="icon" size="24" />
    <span class="text-body-small mt-1">{{ label }}</span>
  </v-btn>

  <v-bottom-sheet v-model="open" max-width="430">
    <v-list>
      <v-list-subheader v-if="title">{{ title }}</v-list-subheader>
      <!-- @slot シートに並べる行（SheetItem） -->
      <slot />
    </v-list>
  </v-bottom-sheet>
</template>
