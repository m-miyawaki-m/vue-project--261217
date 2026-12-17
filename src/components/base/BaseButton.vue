<script setup lang="ts">
/**
 * ボタン（`v-btn` のラッパー。方針書 8.2）。
 *
 * 画面の中に置くボタンはこれを使う（フッターの操作は PageFooter の項目で定義する）。
 * `kind` で主ボタン・副ボタン・危険な操作の見た目を切り替える。大きさは large で固定（スマホで押しやすく）。
 *
 * @example
 * <BaseButton kind="secondary" prepend-icon="mdi-barcode-scan" @click="onScanCode">読み取り</BaseButton>
 */
import { useBaseButton, type BaseButtonProps } from './BaseButton'

const props = withDefaults(defineProps<BaseButtonProps>(), { kind: 'primary', block: false })
const { color, variant } = useBaseButton(props)
</script>

<template>
  <v-btn :color="color" :variant="variant" :block="block" size="large">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <!-- @slot 渡されたスロットを、名前とスロットの値をそのまま v-btn に転送する（prepend-inner・append など） -->
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-btn>
</template>
