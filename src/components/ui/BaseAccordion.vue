<script setup lang="ts">
/**
 * アコーディオン（`v-expansion-panels` のラッパー。方針書 8.2・9.1）。
 *
 * 検索条件のグループ化に使う。中に `BaseAccordionPanel` を並べる。
 * 開閉状態は v-model で親（ストアの openGroups）が持つので、一覧から検索に戻っても開閉が残る。
 *
 * 開閉の動きは止めている（ユーザー要望 2026-12-21。CSS は書かず Vuetify の props と defaults だけで止める）。
 * - 中身がにゅっと伸び縮みする動き（`VExpandTransition`。既定値の名前は `expand-transition`）→ `v-defaults-provider` で `disabled`
 * - 開いた見出しが 48px→64px に広がる動き → `static`
 * - 押したときの波紋（リップル）→ `:ripple="false"`
 *
 * @example
 * <BaseAccordion v-model="openGroups" multiple>
 *   <BaseAccordionPanel value="basic" title="基本条件" :filled-count="filledCounts.basic">…</BaseAccordionPanel>
 * </BaseAccordion>
 */
// v-defaults-provider で包むと multiple などの属性が自動で渡らないので、v-expansion-panels へ明示的に渡す
defineOptions({ inheritAttrs: false })

/** v-model: 開いているパネルの value（multiple のときは配列）。開閉状態は親（ストア）が持つ */
const model = defineModel<string[] | string | null>()

/** アコーディオンの中だけに効かせる Vuetify の既定値（中身が伸び縮みする動きを止める） */
const noMotion = { 'expand-transition': { disabled: true } }
</script>

<template>
  <!-- 開閉の動きを止める: 伸び縮み=defaults の disabled、見出しの広がり=static、波紋=ripple なし -->
  <v-defaults-provider :defaults="noMotion">
    <v-expansion-panels v-model="model" v-bind="$attrs" variant="accordion" static :ripple="false" class="mb-3">
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-expansion-panels に転送する（prepend-inner・append など） -->
        <slot :name="name" v-bind="slotProps ?? {}" />
      </template>
    </v-expansion-panels>
  </v-defaults-provider>
</template>
