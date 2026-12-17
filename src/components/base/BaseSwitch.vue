<script setup lang="ts">
/**
 * スイッチ（`v-switch` のラッパー。方針書 8.2）。オン／オフの設定に使う。
 *
 * label などは Vuetify の属性をそのまま渡せる。
 */
/** v-model: オンなら true */
const model = defineModel<boolean>()
</script>

<template>
  <v-switch v-model="model" color="primary" density="comfortable" inset hide-details="auto">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-switch に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-switch>
</template>
