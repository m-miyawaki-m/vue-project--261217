<script setup lang="ts">
/**
 * 顧客詳細画面（`/customer/:id`。方針書 11 章）。
 *
 * 1 画面で表示モードと編集モードを切り替える。変更しない項目は常に表示、変更できる項目（状態・次回訪問日・対応メモ・通知）は
 * 編集モードのときだけ入力欄になる（並び順は同じ）。ロジックは composables/useCustomerDetailPage.ts（useCustomerDetailPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterNav from '@/layouts/MainLayout/FooterNav.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import FooterSheet from '@/layouts/MainLayout/FooterSheet.vue'
import SheetItem from '@/layouts/MainLayout/SheetItem.vue'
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
const {
  form, view, fixedRows, input, statuses, isEditing, title, fieldRules, isDirty, saving, noPhone,
  onEdit, onCancel, onRevert, onSave, onCall, onNotReady,
} = useCustomerDetailPage(props)
</script>

<template>
  <MainLayout>
    <template #header>
      <MainHeader :title="title" />
    </template>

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

    <!-- フッターは表示モードと編集モードで入れ替える（方針書 11 章） -->
    <template v-if="isEditing" #footer>
      <FooterAction icon="mdi-close" label="キャンセル" @click="onCancel" />
      <FooterAction icon="mdi-undo" label="元に戻す" :disabled="!isDirty" @click="onRevert" />
      <FooterAction icon="mdi-content-save" label="保存" primary :disabled="!isDirty" :loading="saving" @click="onSave" />
    </template>
    <template v-else #footer>
      <FooterHome />
      <FooterNav icon="mdi-format-list-bulleted" label="一覧" :to="{ name: 'customer-list' }" />
      <FooterAction icon="mdi-pencil" label="編集" primary :disabled="!view" @click="onEdit" />
      <FooterAction icon="mdi-phone" label="電話" :disabled="noPhone" @click="onCall" />
      <FooterSheet icon="mdi-dots-horizontal" label="その他" title="操作を選択" :disabled="!view">
        <SheetItem icon="mdi-history" label="来店履歴を見る" @click="onNotReady" />
        <SheetItem icon="mdi-map-marker" label="地図で見る" @click="onNotReady" />
      </FooterSheet>
    </template>
  </MainLayout>
</template>
