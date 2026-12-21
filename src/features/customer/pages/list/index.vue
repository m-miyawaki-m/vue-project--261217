<script setup lang="ts">
/**
 * 顧客一覧画面（`/customer/list`。PoC。方針書 10 章）。
 *
 * 検索ページから URL のクエリで受け取った条件で絞り込んだ顧客を、カード型の一覧（CardList）で出し、カードを押すとその顧客の詳細へ進む。
 * ロジックは composables/useCustomerListPage.ts（useCustomerListPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterNav from '@/layouts/MainLayout/FooterNav.vue'
import CardList from '@/components/ui/CardList.vue'
import { useCustomerListPage } from '../../composables/useCustomerListPage'

const { model, onSelect } = useCustomerListPage()
</script>

<template>
  <MainLayout>
    <CardList :items="model.rows" :fields="model.fields" item-key="id" @select="onSelect" />

    <template #footer>
      <FooterHome />
      <FooterNav icon="mdi-magnify" label="検索" :to="{ name: 'customer-search', query: $route.query }" />
    </template>
  </MainLayout>
</template>
