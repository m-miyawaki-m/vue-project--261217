<script setup lang="ts">
/**
 * 確認ダイアログ（`v-dialog` のラッパー。方針書 8.2）。
 *
 * 開閉は v-model で親が持つ（このプロジェクトでは AppNotifier が `useConfirm()`・`useNotify().alert()` から、MainHeader がヘルプで開く）。
 * 外側をタップしても閉じない（persistent）。どちらかのボタンを押すと ok / cancel を通知する（閉じるのは親）。
 */
withDefaults(
  defineProps<{
    /** 見出し */
    title: string
    /** 本文（改行は表示に反映される） */
    message: string
    /** OK ボタンの文言 */
    okText?: string
    /** null でキャンセルボタンを出さない（重いエラーの通知など） */
    cancelText?: string | null
    /** danger で OK ボタンを危険色にする（削除・破棄など） */
    kind?: 'primary' | 'danger'
  }>(),
  { okText: 'OK', cancelText: 'キャンセル', kind: 'primary' },
)
/** v-model: 開いているか */
const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  /** OK ボタンが押された */
  ok: []
  /** キャンセルボタンが押された */
  cancel: []
}>()
</script>

<template>
  <v-dialog v-model="open" max-width="360" persistent>
    <v-card :title="title">
      <v-card-text class="text-pre-wrap">{{ message }}</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn v-if="cancelText" variant="text" @click="emit('cancel')">{{ cancelText }}</v-btn>
        <v-btn :color="kind === 'danger' ? 'error' : 'primary'" variant="flat" @click="emit('ok')">{{ okText }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
