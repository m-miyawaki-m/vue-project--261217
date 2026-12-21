<script setup lang="ts">
/**
 * ホーム（メニュー）画面（`/home`。方針書 3 章）。
 *
 * 業務の一覧をカードで出し、押された業務の最初の画面へ進む。メニューの起点なので戻るボタン・フッターはない。
 * ロジックは composables/useHomePage.ts（useHomePage）、メニューの定義は menuItems.ts。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import { useHomePage } from '../composables/useHomePage'

const { menuItems, onSelect } = useHomePage()
</script>

<template>
  <!-- Home はメニューの起点なので戻るボタン・フッターなし（方針書 4.4、14 章） -->
  <MainLayout>
    <template #header>
      <MainHeader :show-back="false" />
    </template>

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
  </MainLayout>
</template>
