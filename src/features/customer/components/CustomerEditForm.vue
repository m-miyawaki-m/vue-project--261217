<script setup lang="ts">
/**
 * 顧客詳細の編集欄（子の部品。方針書 6.5・11 章）。
 *
 * ページ（親）のモデルから編集中の値（`input`）を v-model で受け取り、変更できる項目（状態・次回訪問日・対応メモ・通知）を
 * Base〜（孫）へ v-model で渡す。値は持たない。
 *
 * @example
 * <CustomerEditForm v-if="model.input" v-model="model.input" :statuses="statuses" />
 */
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSwitch from '@/components/ui/BaseSwitch.vue'
import BaseTextField from '@/components/ui/BaseTextField.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'
import type { SelectOption } from '@/components/ui/types'
import type { Customer } from '../types'

defineProps<{
  /** 状態の選択肢 */
  statuses: SelectOption[]
}>()
/** v-model: 編集中の値（ページのモデルの input） */
const input = defineModel<Customer>({ required: true })
</script>

<template>
  <div class="pa-4">
    <BaseSelect v-model="input.status" label="状態" :options="statuses" />
    <BaseTextField v-model="input.nextVisit" label="次回訪問日" placeholder="YYYY/MM/DD" />
    <BaseTextarea v-model="input.memo" label="対応メモ" />
    <BaseSwitch v-model="input.notify" label="訪問前に通知" />
  </div>
</template>
