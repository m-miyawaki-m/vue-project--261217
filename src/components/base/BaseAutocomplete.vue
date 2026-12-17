<script setup lang="ts" generic="T">
import type { SelectOption } from '@/shared/types'

defineProps<{ options: SelectOption<T>[] }>()
const model = defineModel<T | null>()
</script>

<template>
  <v-autocomplete
    v-model="model"
    :items="options"
    item-title="title"
    item-value="value"
    variant="outlined"
    density="comfortable"
    hide-details="auto"
    no-data-text="該当なし"
    class="mb-3"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-autocomplete>
</template>
