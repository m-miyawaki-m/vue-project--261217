<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import { useScanPage } from './ScanPage'

const { footerItems } = useScanPage()
</script>

<template>
  <PageLayout :footer-items="footerItems">
    <v-alert type="info" variant="tonal" text="準備中" />
  </PageLayout>
</template>
