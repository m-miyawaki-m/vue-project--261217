<script setup lang="ts">
/**
 * App（起動）画面（`/`。方針書 3 章）。
 *
 * アプリ名と開始ボタンだけの全画面表示。開始でホーム（メニュー）へ進む。MainLayout を使わない唯一の画面。
 * ロジックは composables/useAppStartPage.ts（useAppStartPage）。
 */
import BaseButton from '@/components/ui/BaseButton.vue'
import { useAppStartPage } from '../composables/useAppStartPage'

const { appName, subtitle, onStart } = useAppStartPage()
</script>

<template>
  <!-- App 画面は全画面表示のため MainLayout を使わない唯一の例外（方針書 4.4） -->
  <v-main>
    <div class="d-flex flex-column fill-height">
      <!-- 中央: ロゴ・アプリ名 -->
      <div class="flex-grow-1 d-flex flex-column align-center justify-center pa-8">
        <v-avatar color="primary" variant="tonal" rounded="xl" size="96" class="mb-4">
          <v-icon icon="mdi-cellphone-check" size="56" />
        </v-avatar>
        <h1 class="text-headline-small font-weight-bold">{{ appName }}</h1>
        <div class="text-body-medium text-medium-emphasis mt-2">{{ subtitle }}</div>
      </div>
      <!-- 下: 開始ボタン -->
      <div class="px-6 pt-6 pb-12">
        <BaseButton block @click="onStart">開始</BaseButton>
      </div>
    </div>
  </v-main>
</template>
