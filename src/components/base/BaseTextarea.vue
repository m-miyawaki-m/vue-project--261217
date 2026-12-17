<script setup lang="ts">
const model = defineModel<string>()
</script>

<template>
  <v-textarea v-model="model" variant="outlined" density="comfortable" hide-details="auto" auto-grow rows="3" class="mb-3">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-textarea>
</template>
