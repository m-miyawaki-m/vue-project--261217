<script setup lang="ts">
defineProps<{
  icon: string
  /** 読み上げ用のラベル（aria-label） */
  label?: string
}>()
</script>

<template>
  <v-btn :icon="icon" :aria-label="label" variant="text">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-btn>
</template>
