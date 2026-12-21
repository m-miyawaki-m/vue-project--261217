<script setup lang="ts">
/**
 * 顧客一覧画面（`/customer/list`。方針書 10 章）。
 *
 * 検索結果をカード型の一覧（CardList）で出し、カードを押すとその顧客の詳細へ進む。
 * 検索せずに開いたとき（再読み込みなど）は、0 件ではなく検索を促す表示にする。
 * ロジックは composables/useCustomerListPage.ts（useCustomerListPage）、表示項目は features/customer/listFields.ts。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterNav from '@/layouts/MainLayout/FooterNav.vue'
import CardList from '@/components/ui/CardList.vue'
import { useCustomerListPage } from '../../composables/useCustomerListPage'

const { rows, searched, fields, onSelect } = useCustomerListPage()
</script>

<template>
  <MainLayout>
    <!-- 検索せずに開いたとき（再読み込みなど）は 0 件ではなく検索を促す -->
    <v-alert v-if="!searched" type="info" variant="tonal" text="検索画面で条件を指定して検索してください" />
    <CardList v-else :items="rows" :fields="fields" item-key="id" @select="onSelect" />

    <template #footer>
      <FooterHome />
      <FooterNav icon="mdi-magnify" label="検索" :to="{ name: 'customer-search' }" />
    </template>
  </MainLayout>
</template>
