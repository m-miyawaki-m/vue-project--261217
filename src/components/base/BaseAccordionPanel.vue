<script setup lang="ts">
defineProps<{
  title: string
  value: string
  /** グループ内で入力済みの項目数。0 より大きいと見出しに「n 件入力中」を出す */
  filledCount?: number
}>()
</script>

<template>
  <!-- eager: 閉じていても入力欄を描画し、入力チェックの対象にする（方針書 9.1） -->
  <v-expansion-panel :value="value" eager>
    <v-expansion-panel-title>
      <span class="text-subtitle-1">{{ title }}</span>
      <v-spacer />
      <v-chip v-if="filledCount" size="small" color="primary" variant="tonal" class="mr-2">
        {{ filledCount }} 件入力中
      </v-chip>
    </v-expansion-panel-title>
    <v-expansion-panel-text>
      <slot />
    </v-expansion-panel-text>
  </v-expansion-panel>
</template>
