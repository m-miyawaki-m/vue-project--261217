<script setup lang="ts">
/**
 * 1 行の入力欄（`v-text-field` のラッパー。方針書 8.2）。
 *
 * 見た目（outlined・comfortable・下余白）はここで揃える。label・rules・counter・id などは Vuetify の属性をそのまま渡せる。
 *
 * @example
 * <BaseTextField v-model="condition.name" label="氏名" :rules="fieldRules.name" />
 */
/** v-model: 入力値 */
const model = defineModel<string>()
</script>

<template>
  <v-text-field v-model="model" variant="outlined" density="comfortable" hide-details="auto" class="mb-3">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-text-field に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-text-field>
</template>
