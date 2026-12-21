<script setup lang="ts">
/**
 * 顧客の検索条件の入力欄（子の部品。方針書 6.5）。
 *
 * ページ（親）のモデルから `condition` と `openGroups` を v-model で受け取り、項目ごとに Base〜（孫）へ v-model で渡す。
 * 値は持たず、顧客コード欄の読み取りアイコンが押されたことだけを emit で知らせる。
 *
 * @example
 * <CustomerConditionForm v-model="model.condition" v-model:open-groups="model.openGroups" :areas="areas" :staffs="staffs" @scan="onScanCode" />
 */
import BaseAccordion from '@/components/ui/BaseAccordion.vue'
import BaseAccordionPanel from '@/components/ui/BaseAccordionPanel.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSwitch from '@/components/ui/BaseSwitch.vue'
import BaseTextField from '@/components/ui/BaseTextField.vue'
import type { SelectOption } from '@/components/ui/types'
import type { CustomerCondition } from '../types'

defineProps<{
  /** 地域の選択肢 */
  areas: SelectOption[]
  /** 担当者の選択肢 */
  staffs: SelectOption[]
}>()
/** v-model: 検索条件（ページのモデルの condition） */
const condition = defineModel<CustomerCondition>({ required: true })
/** v-model:open-groups: 開いているアコーディオンのグループ（ページのモデルの openGroups） */
const openGroups = defineModel<string[]>('openGroups', { required: true })
const emit = defineEmits<{
  /** 顧客コード欄の読み取りアイコンが押された */
  scan: []
}>()
</script>

<template>
  <BaseAccordion v-model="openGroups" multiple>
    <BaseAccordionPanel value="basic" title="基本条件">
      <BaseTextField
        v-model="condition.code"
        label="顧客コード"
        placeholder="入力または読み取り"
        append-inner-icon="mdi-barcode-scan"
        @click:append-inner="emit('scan')"
      />
      <BaseTextField v-model="condition.name" label="氏名" placeholder="例: 山田" />
      <BaseTextField v-model="condition.kana" label="カナ" placeholder="例: ヤマダ" />
      <BaseSelect v-model="condition.area" label="地域" :options="areas" clearable />
    </BaseAccordionPanel>

    <BaseAccordionPanel value="detail" title="詳細条件">
      <BaseSwitch v-model="condition.activeOnly" label="取引中のみ" class="mb-3" />
      <BaseTextField v-model="condition.lastVisitFrom" label="最終来店日（から）" placeholder="YYYY/MM/DD" />
      <BaseTextField v-model="condition.lastVisitTo" label="最終来店日（まで）" placeholder="YYYY/MM/DD" />
      <BaseSelect v-model="condition.staff" label="担当者" :options="staffs" clearable />
    </BaseAccordionPanel>
  </BaseAccordion>
</template>
