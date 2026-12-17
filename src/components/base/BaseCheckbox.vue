<script setup lang="ts">
const model = defineModel<boolean>()
</script>

<template>
  <v-checkbox v-model="model" color="primary" density="comfortable" hide-details="auto">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-checkbox>
</template>
