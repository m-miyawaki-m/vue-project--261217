<script setup lang="ts">
import { useBaseButton, type BaseButtonProps } from './BaseButton'

const props = withDefaults(defineProps<BaseButtonProps>(), { kind: 'primary', block: false })
const { color, variant } = useBaseButton(props)
</script>

<template>
  <v-btn :color="color" :variant="variant" :block="block" size="large">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-btn>
</template>
