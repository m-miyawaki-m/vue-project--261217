<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import { useHomePage } from './HomePage'

const { menuItems, onSelect } = useHomePage()
</script>

<template>
  <!-- Home はメニューの起点なので戻るボタン・フッターなし（方針書 4.4、14 章） -->
  <PageLayout :show-back="false">
    <div class="text-body-2 text-medium-emphasis mt-2 mb-3">業務を選択してください</div>
    <v-card
      v-for="item in menuItems"
      :key="item.title"
      variant="flat"
      border
      class="mb-3"
      @click="onSelect(item)"
    >
      <v-card-item :title="item.title" :subtitle="item.subtitle">
        <template #prepend>
          <v-avatar color="primary" variant="tonal">
            <v-icon :icon="item.icon" />
          </v-avatar>
        </template>
        <template #append>
          <v-icon icon="mdi-chevron-right" class="text-medium-emphasis" />
        </template>
      </v-card-item>
    </v-card>
  </PageLayout>
</template>
