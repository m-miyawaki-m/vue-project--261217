<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import { useHomePage } from './HomePage'

const { menuItems, onSelect } = useHomePage()
</script>

<template>
  <PageLayout :show-back="false">
    <v-list lines="two">
      <v-list-item
        v-for="item in menuItems"
        :key="item.title"
        :prepend-icon="item.icon"
        :title="item.title"
        :subtitle="item.subtitle"
        append-icon="mdi-chevron-right"
        @click="onSelect(item)"
      />
    </v-list>
  </PageLayout>
</template>
