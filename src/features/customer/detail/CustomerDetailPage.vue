<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import { useCustomerDetailPage } from './CustomerDetailPage'

defineProps<{ id: string }>()
const { footerItems } = useCustomerDetailPage()
</script>

<template>
  <PageLayout :footer-items="footerItems">
    <v-alert type="info" variant="tonal" text="準備中" />
  </PageLayout>
</template>
