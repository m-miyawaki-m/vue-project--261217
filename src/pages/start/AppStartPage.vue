<script setup lang="ts">
import BaseButton from '@/components/base/BaseButton.vue'
import { useAppStartPage } from './AppStartPage'

const { appName, onStart } = useAppStartPage()
</script>

<template>
  <!-- App 画面は全画面表示のため PageLayout を使わない唯一の例外（方針書 4.4） -->
  <v-main>
    <v-container class="fill-height pa-8">
      <div class="w-100 text-center">
        <v-icon icon="mdi-cellphone-check" size="72" color="primary" class="mb-4" />
        <div class="text-h5 mb-10">{{ appName }}</div>
        <BaseButton block @click="onStart">開始</BaseButton>
      </div>
    </v-container>
  </v-main>
</template>
