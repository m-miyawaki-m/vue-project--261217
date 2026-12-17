<script setup lang="ts">
/**
 * チェックボックス（`v-checkbox` のラッパー。方針書 8.2）。
 *
 * label などは Vuetify の属性をそのまま渡せる。
 */
/** v-model: オンなら true */
const model = defineModel<boolean>()
</script>

<template>
  <v-checkbox v-model="model" color="primary" density="comfortable" hide-details="auto">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-checkbox に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-checkbox>
</template>
