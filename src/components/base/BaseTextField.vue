<script setup lang="ts">
const model = defineModel<string>()
</script>

<template>
  <v-text-field v-model="model" variant="outlined" density="comfortable" hide-details="auto" class="mb-3">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-text-field>
</template>
