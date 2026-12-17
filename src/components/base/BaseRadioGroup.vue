<script setup lang="ts" generic="T">
import type { SelectOption } from '@/shared/types'

defineProps<{ options: SelectOption<T>[] }>()
const model = defineModel<T | null>()
</script>

<template>
  <v-radio-group v-model="model" color="primary" density="comfortable" hide-details="auto">
    <v-radio v-for="option in options" :key="String(option.value)" :label="option.title" :value="option.value" />
  </v-radio-group>
</template>
