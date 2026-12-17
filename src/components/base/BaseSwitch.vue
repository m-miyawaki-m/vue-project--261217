<script setup lang="ts">
const model = defineModel<boolean>()
</script>

<template>
  <v-switch v-model="model" color="primary" density="comfortable" inset hide-details="auto">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-switch>
</template>
