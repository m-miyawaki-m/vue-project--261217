<script setup lang="ts">
/** 詳細の 1 項目（上に項目名、下に値）。表示だけの部分部品（方針書 6.5） */
defineProps<{ label: string; value?: string }>()
</script>

<template>
  <v-list-item>
    <div class="text-caption text-medium-emphasis">{{ label }}</div>
    <div class="text-body-1 text-pre-wrap">
      <slot>{{ value }}</slot>
    </div>
  </v-list-item>
</template>
