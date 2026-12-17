<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import { useCustomerSearchPage } from './CustomerSearchPage'

const { footerItems } = useCustomerSearchPage()
</script>

<template>
  <PageLayout :footer-items="footerItems">
    <v-alert type="info" variant="tonal" text="準備中" />
  </PageLayout>
</template>
