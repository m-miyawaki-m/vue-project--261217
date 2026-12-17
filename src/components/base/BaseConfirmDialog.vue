<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    message: string
    okText?: string
    /** null でキャンセルボタンを出さない（重いエラーの通知など） */
    cancelText?: string | null
    /** danger で OK ボタンを危険色にする（削除・破棄など） */
    kind?: 'primary' | 'danger'
  }>(),
  { okText: 'OK', cancelText: 'キャンセル', kind: 'primary' },
)
const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{ ok: []; cancel: [] }>()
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
