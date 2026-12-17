<script setup lang="ts">
withDefaults(
  defineProps<{
    message: string
    type?: 'success' | 'error' | 'info'
    timeout?: number
  }>(),
  { type: 'info', timeout: 3000 },
)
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
