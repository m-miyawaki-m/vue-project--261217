<script setup lang="ts">
/**
 * 顧客詳細画面（`/customer/:id`。方針書 11 章）。
 *
 * 1 画面で表示モードと編集モードを切り替える。変更しない項目は常に表示、変更できる項目（状態・次回訪問日・対応メモ・通知）は
 * 編集モードのときだけ入力欄になる（並び順は同じ）。PoC なので値は見本データ（sampleData.ts）をそのまま表示する。ロジックは composables/useCustomerDetailPage.ts（useCustomerDetailPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterNav from '@/layouts/MainLayout/FooterNav.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import FooterSheet from '@/layouts/MainLayout/FooterSheet.vue'
import SheetItem from '@/layouts/MainLayout/SheetItem.vue'
import BaseSnackbar from '@/components/ui/BaseSnackbar.vue'
import CustomerEditForm from '../../components/CustomerEditForm.vue'
import CustomerDetailItem from '../../components/CustomerDetailItem.vue'
import { useCustomerDetailPage } from '../../composables/useCustomerDetailPage'

const props = defineProps<{
  /** 顧客ID（ルートの :id がそのまま渡る） */
  id: string
}>()
const { model, isEditing, title, statuses, message, messageOpen, onEdit, onCancel, onSave, onCall, onNotReady } =
  useCustomerDetailPage(props)
</script>

<template>
  <MainLayout>
    <template #header>
      <MainHeader :title="title" />
    </template>

    <v-card v-if="model.customer" variant="outlined">
      <v-card-item>
        <v-card-title>{{ model.customer.name }}</v-card-title>
        <v-card-subtitle>{{ model.customer.kana }}</v-card-subtitle>
      </v-card-item>

      <!-- 変更しない項目 -->
      <v-list density="compact">
        <CustomerDetailItem label="顧客ID" :value="model.customer.id" />
        <CustomerDetailItem label="地域" :value="model.customer.area" />
        <CustomerDetailItem label="電話番号" :value="model.customer.phone" />
        <CustomerDetailItem label="住所" :value="model.customer.address" />
        <CustomerDetailItem label="最終来店日" :value="model.customer.lastVisit" />
        <CustomerDetailItem label="担当者" :value="model.customer.staff" />
      </v-list>
      <v-divider />

      <!-- 変更できる項目: 表示モードは値、編集モードは入力欄（並び順は同じ。方針書 11.1） -->
      <CustomerEditForm v-if="model.input" v-model="model.input" :statuses="statuses" />
      <v-list v-else density="compact">
        <CustomerDetailItem label="状態" :value="model.customer.status" />
        <CustomerDetailItem label="次回訪問日" :value="model.customer.nextVisit || '未定'" />
        <CustomerDetailItem label="対応メモ" :value="model.customer.memo || 'なし'" />
        <CustomerDetailItem label="訪問前に通知" :value="model.customer.notify ? 'する' : 'しない'" />
      </v-list>
    </v-card>
    <BaseSnackbar v-model="messageOpen" :message="message" />

    <!-- フッターは表示モードと編集モードで入れ替える（方針書 11 章） -->
    <template v-if="isEditing" #footer>
      <FooterAction icon="mdi-close" label="キャンセル" @click="onCancel" />
      <FooterAction icon="mdi-content-save" label="保存" primary @click="onSave" />
    </template>
    <template v-else #footer>
      <FooterHome />
      <FooterNav icon="mdi-format-list-bulleted" label="一覧" :to="{ name: 'customer-list' }" />
      <FooterAction icon="mdi-pencil" label="編集" primary :disabled="!model.customer" @click="onEdit" />
      <FooterAction icon="mdi-phone" label="電話" :disabled="model.customer?.phone === '-'" @click="onCall" />
      <FooterSheet icon="mdi-dots-horizontal" label="その他" title="操作を選択" :disabled="!model.customer">
        <SheetItem icon="mdi-history" label="来店履歴を見る" @click="onNotReady" />
        <SheetItem icon="mdi-map-marker" label="地図で見る" @click="onNotReady" />
      </FooterSheet>
    </template>
  </MainLayout>
</template>
