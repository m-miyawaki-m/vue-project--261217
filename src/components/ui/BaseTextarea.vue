<script setup lang="ts">
/**
 * 複数行の入力欄（`v-textarea` のラッパー。方針書 8.2）。最初は 3 行で、入力に合わせて伸びる。
 *
 * 見た目（outlined・comfortable・下余白）はここで揃える。label・rules・counter・id などは Vuetify の属性をそのまま渡せる。
 *
 * @example
 * <BaseTextarea v-model="condition.name" label="氏名" :rules="fieldRules.name" />
 */
/** v-model: 入力値 */
const model = defineModel<string>()
</script>

<template>
  <v-textarea v-model="model" variant="outlined" density="comfortable" hide-details="auto" auto-grow rows="3" class="mb-3">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-textarea に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-textarea>
</template>
