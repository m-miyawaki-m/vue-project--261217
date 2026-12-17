<script setup lang="ts">
/** 開いているパネルの value の配列（multiple のとき）。開閉状態は親（ストア）が持つ */
const model = defineModel<string[] | string | null>()
</script>

<template>
  <v-expansion-panels v-model="model" variant="accordion" class="mb-3">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-expansion-panels>
</template>
