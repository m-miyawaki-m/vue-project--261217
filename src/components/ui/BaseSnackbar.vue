<script setup lang="ts">
/**
 * 画面下の通知（`v-snackbar` のラッパー。方針書 8.2）。
 *
 * 開閉は v-model で親が持つ（このプロジェクトでは AppNotifier が `useNotify()` の success / error / info で出す。PoC の画面は自分で置いて v-model で出す）。
 * 一定時間で自動的に閉じ、× ボタンでも閉じられる。
 */
withDefaults(
  defineProps<{
    /** 表示する文言 */
    message: string
    /** 種類（success=緑 / error=赤 / info=既定色） */
    type?: 'success' | 'error' | 'info'
    /** 自動で閉じるまでの時間（ミリ秒） */
    timeout?: number
  }>(),
  { type: 'info', timeout: 3000 },
)
/** v-model: 表示しているか */
const open = defineModel<boolean>({ default: false })
</script>

<template>
  <v-snackbar v-model="open" :color="type" :timeout="timeout" location="bottom">
    {{ message }}
    <template #actions>
      <v-btn variant="text" icon="mdi-close" aria-label="閉じる" @click="open = false" />
    </template>
  </v-snackbar>
</template>
