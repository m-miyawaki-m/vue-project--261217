<script setup lang="ts">
/**
 * 押すと画面遷移するフッター項目（アイコン＋小さな文言。方針書 4.6）。
 *
 * MainLayout の `#footer` に置く。遷移先は `to` にルート名で書く（例: `:to="{ name: 'customer-list' }"`）。
 *
 * @example
 * <FooterNav icon="mdi-format-list-bulleted" label="一覧" :to="{ name: 'customer-list' }" />
 */
import type { FooterNavProps } from './types'

withDefaults(defineProps<FooterNavProps>(), { disabled: false })
</script>

<template>
  <!-- 共通部品のため Vuetify 部品を直接使う（方針書 8.3）。遷移は v-btn の to が行う -->
  <v-btn class="flex-1-1-0 h-100" variant="text" rounded="0" stacked :to="to" :disabled="disabled">
    <v-icon :icon="icon" size="24" />
    <span class="text-body-small mt-1">{{ label }}</span>
  </v-btn>
</template>
