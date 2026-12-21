<script setup lang="ts">
/**
 * 押すとページの関数を呼ぶフッター項目（検索・保存など。方針書 4.6）。
 *
 * MainLayout の `#footer` に置き、`@click` にページの関数（`useXxxPage()` が返すもの）をつなぐ。
 * 主な操作は `primary`（1 画面 1 つまで）、処理中は `loading`。
 *
 * @example
 * <FooterAction icon="mdi-content-save" label="保存" primary :loading="saving" :disabled="!isDirty" @click="onSave" />
 */
import type { FooterActionProps } from './types'

withDefaults(defineProps<FooterActionProps>(), { disabled: false, primary: false, loading: false })
const emit = defineEmits<{
  /** 項目が押されたとき（disabled・loading のときは知らせない） */
  click: []
}>()
</script>

<template>
  <!-- 共通部品のため Vuetify 部品を直接使う（方針書 8.3） -->
  <v-btn
    class="flex-1-1-0 h-100"
    variant="text"
    rounded="0"
    stacked
    :color="primary ? 'primary' : undefined"
    :disabled="disabled"
    :loading="loading"
    @click="emit('click')"
  >
    <v-icon :icon="icon" size="24" />
    <span class="text-body-small mt-1">{{ label }}</span>
  </v-btn>
</template>
