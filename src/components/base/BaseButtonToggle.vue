<script setup lang="ts" generic="T">
import type { SelectOption } from '@/shared/types'

defineProps<{ options: SelectOption<T>[] }>()
const model = defineModel<T | null>()
</script>

<template>
  <v-btn-toggle v-model="model" color="primary" variant="outlined" density="comfortable" mandatory divided class="w-100">
    <v-btn v-for="option in options" :key="String(option.value)" :value="option.value" class="flex-1-1-0">
      {{ option.title }}
    </v-btn>
  </v-btn-toggle>
</template>
