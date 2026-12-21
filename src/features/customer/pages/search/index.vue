<script setup lang="ts">
/**
 * 顧客検索画面（`/customer/search`。PoC。方針書 9 章）。
 *
 * 検索条件の入力欄（子の CustomerConditionForm）にページのモデルの一部を v-model で渡す。
 * フッターの「検索」で条件を URL のクエリにして一覧へ進む。ロジックは composables/useCustomerSearchPage.ts（useCustomerSearchPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import CustomerConditionForm from '../../components/CustomerConditionForm.vue'
import { useCustomerSearchPage } from '../../composables/useCustomerSearchPage'

const { model, areas, staffs, onClear, onSearch, onScanCode } = useCustomerSearchPage()
</script>

<template>
  <MainLayout>
    <CustomerConditionForm
      v-model="model.condition"
      v-model:open-groups="model.openGroups"
      :areas="areas"
      :staffs="staffs"
      @scan="onScanCode"
    />

    <template #footer>
      <FooterHome />
      <FooterAction icon="mdi-eraser" label="クリア" @click="onClear" />
      <FooterAction icon="mdi-magnify" label="検索" primary @click="onSearch" />
    </template>
  </MainLayout>
</template>
