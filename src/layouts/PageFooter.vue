<script setup lang="ts">
/**
 * 全画面共通のフッター（方針書 4.6）。
 *
 * 画面ごとに定義した項目（FooterItem の配列）を、アイコン＋小ラベルの均等幅ボタンで最大 5 個並べる。
 * `sheet` の項目を押すとボトムシートでメニューを出す。画面から直接置かず、PageLayout の `footerItems` で指定する。
 * ロジックは PageFooter.ts（`usePageFooter`）。
 */
import { usePageFooter, type PageFooterProps } from './PageFooter'

const props = defineProps<PageFooterProps>()
const { visibleItems, sheetOpen, activeSheet, onItemClick, onSheetEntryClick } = usePageFooter(props)
</script>

<template>
  <!-- 共通部品のため Vuetify 部品を直接使う（方針書 8.3） -->
  <v-footer app border class="pa-0" height="64">
    <div class="d-flex w-100 h-100">
      <v-btn
        v-for="item in visibleItems"
        :key="item.label"
        class="flex-1-1-0 h-100"
        variant="text"
        rounded="0"
        stacked
        :color="item.kind === 'action' && item.emphasis ? 'primary' : undefined"
        :disabled="item.disabled"
        :loading="item.kind === 'action' ? item.loading : false"
        @click="onItemClick(item)"
      >
        <v-icon :icon="item.icon" size="24" />
        <span class="text-caption mt-1">{{ item.label }}</span>
      </v-btn>
    </div>
  </v-footer>

  <v-bottom-sheet v-model="sheetOpen" max-width="430">
    <v-list>
      <v-list-subheader v-if="activeSheet?.title">{{ activeSheet.title }}</v-list-subheader>
      <v-list-item
        v-for="entry in activeSheet?.entries ?? []"
        :key="entry.label"
        :prepend-icon="entry.icon"
        :title="entry.label"
        min-height="48"
        @click="onSheetEntryClick(entry)"
      />
    </v-list>
  </v-bottom-sheet>
</template>
