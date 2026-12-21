<script setup lang="ts">
/**
 * アコーディオン（`v-expansion-panels` のラッパー。方針書 8.2・9.1）。
 *
 * 検索条件のグループ化に使う。中に `BaseAccordionPanel` を並べる。
 * 開閉状態は v-model で親（ストアの openGroups）が持つので、一覧から検索に戻っても開閉が残る。
 *
 * @example
 * <BaseAccordion v-model="openGroups" multiple>
 *   <BaseAccordionPanel value="basic" title="基本条件" :filled-count="filledCounts.basic">…</BaseAccordionPanel>
 * </BaseAccordion>
 */
/** v-model: 開いているパネルの value（multiple のときは配列）。開閉状態は親（ストア）が持つ */
const model = defineModel<string[] | string | null>()
</script>

<template>
  <v-expansion-panels v-model="model" variant="accordion" class="mb-3">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-expansion-panels に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-expansion-panels>
</template>
