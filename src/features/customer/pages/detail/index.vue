<script setup lang="ts">
/**
 * 顧客詳細画面（`/customer/:id`。方針書 11 章）。
 *
 * 1 画面で表示モードと編集モードを切り替える。変更しない項目は常に表示、変更できる項目（状態・次回訪問日・対応メモ・通知）は
 * 編集モードのときだけ入力欄になる（並び順は同じ）。ロジックは composables/useCustomerDetailPage.ts（useCustomerDetailPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSwitch from '@/components/ui/BaseSwitch.vue'
import BaseTextField from '@/components/ui/BaseTextField.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'
import CustomerDetailItem from '../../components/CustomerDetailItem.vue'
import { useCustomerDetailPage } from '../../composables/useCustomerDetailPage'

const props = defineProps<{
  /** 顧客ID（ルートの :id がそのまま渡る） */
  id: string
}>()
const { form, view, fixedRows, input, statuses, isEditing, title, fieldRules, footerItems } =
  useCustomerDetailPage(props)
</script>

<template>
  <MainLayout :title="title" :footer-items="footerItems">
    <v-card v-if="view" variant="outlined">
      <v-card-item>
        <v-card-title>{{ view.name }}</v-card-title>
        <v-card-subtitle>{{ view.kana }}</v-card-subtitle>
      </v-card-item>

      <!-- 変更しない項目 -->
      <v-list density="compact">
        <CustomerDetailItem v-for="row in fixedRows" :key="row.label" :label="row.label" :value="row.value" />
      </v-list>
      <v-divider />

      <!-- 変更できる項目: 表示モードは値、編集モードは入力欄（並び順は同じ。方針書 11.1） -->
      <v-form v-if="isEditing && input" ref="form" class="pa-4" @submit.prevent>
        <BaseSelect v-model="input.status" label="状態" :options="statuses" />
        <BaseTextField
          v-model="input.nextVisitDate"
          label="次回訪問日"
          placeholder="YYYY/MM/DD"
          :rules="fieldRules.nextVisitDate"
        />
        <BaseTextarea v-model="input.memo" label="対応メモ" :rules="fieldRules.memo" counter />
        <BaseSwitch v-model="input.notify" label="訪問前に通知" />
      </v-form>
      <v-list v-else density="compact">
        <CustomerDetailItem label="状態" :value="view.statusLabel" />
        <CustomerDetailItem label="次回訪問日" :value="view.nextVisit" />
        <CustomerDetailItem label="対応メモ" :value="view.memoText" />
        <CustomerDetailItem label="訪問前に通知" :value="view.notifyLabel" />
      </v-list>
    </v-card>
  </MainLayout>
</template>
